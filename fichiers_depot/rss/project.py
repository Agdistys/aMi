"""Public project inventory and change tracking. Never infer a release from a local file."""
import csv
import hashlib
import html
import io
import json
import os
import re
from datetime import datetime, timezone
from email.utils import format_datetime
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from xml.etree import ElementTree as ET

SITE = 'https://www.agdistys.fr/'
APP_NAMES = {'moncycle': '🌕 Mon Cycle', 'expression-pocket': '🪬 eXpression Pocket', 'rencontre-sacree': '🃏 La Rencontre Sacrée', 'agora': '🔥 Agora', 'confluence': '🌱 Confluence'}
APP_PAGES = {'moncycle': 'mon-cycle', 'expression-pocket': 'expression-pocket', 'rencontre-sacree': 'la-rencontre-sacree', 'agora': 'agora', 'confluence': 'confluence'}
EXTRA_APP_PAGES = {'la-table-ronde','ouroboros','ouquandqui','ronroncontre','semaison'}


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def utc_now():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def sitemap_urls(source):
    root = ET.fromstring(source)
    if root.tag.split('}')[-1] != 'urlset':
        raise ValueError('Le sitemap a changé de format')
    urls = set()
    for node in root.iter():
        if node.tag.split('}')[-1] != 'loc' or not node.text:
            continue
        u = urlsplit(node.text.strip())
        if u.scheme != 'https' or u.netloc not in {'agdistys.fr','www.agdistys.fr'} or u.query or u.fragment:
            raise ValueError('URL inattendue dans le sitemap')
        urls.add(SITE.rstrip('/') + u.path)
    if len(urls) < 10:
        raise ValueError('Sitemap vide ou tronqué')
    return sorted(urls)


class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.href = None; self.parts = []; self.links = {}
    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.href = dict(attrs).get('href'); self.parts = []
    def handle_data(self, data):
        if self.href: self.parts.append(data)
    def handle_endtag(self, tag):
        if tag == 'a' and self.href:
            text = ' '.join(' '.join(self.parts).split())
            url = urljoin(SITE, self.href)
            if 2 <= len(text) <= 140 and not re.search(r'en savoir|lire la suite|lire l.article|clique', text, re.I):
                self.links.setdefault(url, text)
            self.href = None


class MainContent(HTMLParser):
    def __init__(self, include_tools=False):
        super().__init__(); self.in_main = False; self.found = False; self.skip = 0; self.parts = []; self.title = []; self.in_title = False
        self.include_tools = include_tools; self.tool_depth = 0; self.tools = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'title': self.in_title = True
        if tag == 'main': self.in_main = self.found = True
        if self.in_main and self.include_tools and tag in {'script','style'}:
            self.tool_depth += 1
            self.tools.append(tag + ':' + a.get('src',''))
        if tag in {'script','style','nav','footer','noscript'}: self.skip += 1
        if self.in_main and not self.skip and tag in {'img','iframe','video','audio','source'}:
            for k in ('src','alt','title','poster'):
                if a.get(k): self.parts.append(k + ':' + a[k])
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
        if tag in {'script','style'}: self.tool_depth = max(0, self.tool_depth - 1)
        if tag == 'main': self.in_main = False
        if tag in {'script','style','nav','footer','noscript'}: self.skip = max(0, self.skip - 1)
    def handle_data(self, data):
        if self.in_title: self.title.append(data)
        if self.in_main and self.tool_depth: self.tools.append(data)
        if self.in_main and not self.skip: self.parts.append(data)
    def result(self):
        text = ' '.join(' '.join(self.parts).split())
        if not self.found or len(text) < 20:
            raise ValueError('Contenu principal non reconnu')
        return digest([text,self.tools]) if self.include_tools else digest(text), ' '.join(' '.join(self.title).split())


def github(path):
    headers = {'User-Agent':'Agdistys-RSS/3.0', 'Accept':'application/vnd.github+json'}
    token = os.environ.get('GITHUB_TOKEN')
    if token: headers['Authorization'] = 'Bearer ' + token
    url = 'https://api.github.com/repos/Agdistys/' + path
    try:
        with urlopen(Request(url, headers=headers), timeout=40) as response:
            return json.load(response)
    except HTTPError as exc:
        if not token or exc.code not in {401,403}:
            raise
        # A repository token may not cover another public repository. Read the
        # same public endpoint anonymously; a private resource still fails.
        public_headers = {k:v for k,v in headers.items() if k != 'Authorization'}
        with urlopen(Request(url, headers=public_headers), timeout=40) as response:
            return json.load(response)


def deployed(repo, api=github):
    for item in api(repo + '/deployments?environment=github-pages&per_page=10'):
        statuses = api(repo + '/deployments/' + str(item['id']) + '/statuses?per_page=10')
        # A previous successful deployment may later be marked inactive.
        success = next((s for s in statuses if s['state'] == 'success'), None)
        if success:
            return {'sha':item['sha'], 'published_at':success['created_at']}
    raise ValueError('Aucune publication Pages réussie trouvée pour ' + repo)


def raw(repo, sha, path):
    with urlopen(Request(f'https://raw.githubusercontent.com/Agdistys/{repo}/{sha}/{path}', headers={'User-Agent':'Agdistys-RSS/3.0'}), timeout=40) as response:
        data = response.read(8_000_001)
        if len(data) > 8_000_000: raise ValueError('Métadonnées trop volumineuses')
        return data.decode('utf-8-sig')


def published_sources(api=github, read=raw):
    sources = []; labels = {}; receipts = {}
    for repo in ('aMi', 'applications'):
        dep = deployed(repo, api); receipts[repo] = dep
        tree = api(repo + '/git/trees/' + dep['sha'] + '?recursive=1')
        if tree.get('truncated'): raise ValueError('Arbre GitHub incomplet')
        blobs = {x['path']:x['sha'] for x in tree['tree'] if x['type'] == 'blob'}
        if repo == 'aMi':
            meta = {r['slug']:r for r in csv.DictReader(io.StringIO(read(repo, dep['sha'], 'fichiers_depot/metadonnees-pages.csv')), delimiter=';')}
            seen = set()
            for line in read(repo, dep['sha'], 'fichiers_depot/routes-webnode.tsv').splitlines():
                slug, path = line.split('\t')
                if not re.fullmatch(r'ami-[a-z0-9-]+', slug) or path not in blobs:
                    raise ValueError('Route de volume invalide')
                row = meta.get(slug, {}); url = row.get('webnode') or SITE + slug + '/'
                parsed = urlsplit(url)
                if parsed.scheme != 'https' or parsed.netloc not in {'www.agdistys.fr','agdistys.fr'} or parsed.query or parsed.fragment:
                    raise ValueError('Adresse éditoriale hors du site public')
                url = SITE.rstrip('/') + parsed.path
                title = (row.get('emoji','') + ' ' + row.get('titre', slug)).strip()
                labels[url] = title
                if path in seen: continue  # Aliases share one edition and one event.
                seen.add(path)
                title = title if row else slug.replace('ami-', '').replace('-', ' ').title()
                md = path[:-5] + '.md'
                fingerprint = digest({p:blobs[p] for p in (path,md) if p in blobs})
                version = re.search(r'_(V\d+(?:\.\d+)?)', path)
                day = re.search(r'(20\d\d-\d\d-\d\d)', path)
                sources.append(dict(key='volume:' + slug, url=url, title=title, category='Volume', fingerprint=fingerprint, version=version[1] if version else '', edition_date=day[1] if day else '', published_at=dep['published_at'], source_url='https://ami.agdistys.fr/' + slug + '/', repo=repo))
        else:
            for path in sorted(blobs):
                if not re.fullmatch(r'[a-z0-9-]+/index.html', path): continue
                slug = path.split('/')[0]
                files = {p:s for p,s in blobs.items() if p.startswith(slug + '/') and not re.search(r'/(essais|video)/|/essai-',p) and (p.endswith(('.html','.js','.css','.json','.svg','.png','.webp','.jpg','.webmanifest')))}
                sources.append(dict(key='app:' + slug, url=SITE+APP_PAGES.get(slug,slug)+'/', title=APP_NAMES.get(slug,slug.replace('-',' ').title()), category='Application', fingerprint=digest(files), version='', edition_date='', published_at=dep['published_at'], source_url='https://agdistys.github.io/applications/'+slug+'/', repo=repo))
    return sources, labels, receipts


def category(url):
    path = urlsplit(url).path.strip('/')
    if path.startswith('l/'): return 'Article'
    if path in set(APP_PAGES.values()) | EXTRA_APP_PAGES: return 'Application'
    if path.startswith('ami-') or path == 'ami': return 'Volume'
    return 'Page'


def changed_event(row, revision, now, kind, description):
    return dict(id=row['url'] + '#rss-revision-' + str(revision), url=row['url'], title=row['title'], date=now[:10], observed_at=now, category=row['category'], description=description, kind=kind)


def merge_project(urls, articles, sources, labels, old, now):
    old = old or {}; initialized = bool(old.get('initialized'))
    state = json.loads(json.dumps(old))
    state.setdefault('pages', {}); state.setdefault('sources', {}); state.setdefault('events', [])
    events = state['events']; old_pages = old.get('pages', {})
    article_map = {r['url']:r for r in articles}
    inventory = []
    for url in urls:
        prior = old_pages.get(url, {})
        row = dict(id=url, url=url, title=labels.get(url) or prior.get('title') or (urlsplit(url).path.strip('/') or 'Accueil'), date='', category=category(url), description='Page du répertoire. Date de publication non fournie par le sitemap.', kind='reference')
        if url in article_map:
            row.update(article_map[url]); row['kind']='article'
        state['pages'].setdefault(url, {'revision':0})
        state['pages'][url]['title'] = row['title']
        state['pages'][url]['active'] = True
        if initialized and url not in old_pages and url not in article_map:
            state['pages'][url]['revision'] = 1
            events.append(changed_event(row, 1, now, 'new-page', 'Nouvelle page repérée dans le sitemap public. Date de première observation ; la date de publication n’est pas fournie.'))
        inventory.append(row)
    for url, page in state['pages'].items():
        if url not in urls: page['active']=False  # Keep the history, no false deletion announcement.
    by_url = {r['url']:r for r in inventory}
    for src in sources:
        key = src['key']; prior = state['sources'].get(key); revision = prior.get('revision',0) if prior else 0
        row = by_url.get(src['url'])
        if row is None:
            row = dict(id=src['url'], url=src['url'], title=src['title'], date='', category=src['category'], kind='reference', description='Source publique suivie.'); inventory.append(row); by_url[row['url']] = row
        row.update(title=src['title'], category=src['category'], source_url=src['source_url'])
        row['date'] = src['edition_date']
        row['kind'] = 'edition'
        row['description'] = ('Édition ' + src['version'] + '. ' if src['version'] else '') + 'Version publique disponible, application ou volume. Ce repère initial ne reconstitue pas son historique de publication.'
        if initialized and (prior is None or prior['fingerprint'] != src['fingerprint']):
            revision += 1
            label = 'Nouvelle source publiée repérée.' if prior is None else 'Une nouvelle version des fichiers publiés a été détectée.'
            event = changed_event(row, revision, now, 'update', label + (' Édition ' + src['version'] + '.' if src['version'] else '') + ' Ouvrir la version disponible pour consulter les changements. Aucun détail fonctionnel n’est déduit automatiquement.')
            # Separate namespaces from Webnode-only observations.
            event['id'] = src['url'] + '#rss-' + key.replace(':','-') + '-' + str(revision)
            event['source_url'] = src['source_url']; event['deployment_at'] = src['published_at']
            events.append(event)
        state['sources'][key] = {**src, 'revision':revision}
    state['initialized'] = True
    state.setdefault('started_at', now)
    # Guard accidental event duplication without deleting earlier evidence.
    if len({x['id'] for x in events}) != len(events): raise ValueError('Identifiants de nouveautés répétés')
    return inventory, state


def scan_pages(inventory, state, fetch, now, limit=20):
    direct = {v['url'] for v in state['sources'].values()}
    candidates = [r for r in inventory if r['url'] not in direct and r['url'] in state['pages'] and r['url'] not in {SITE, SITE+'articles/'}]
    candidates.sort(key=lambda r:(state['pages'][r['url']].get('checked_at',''), r['url']))
    errors = []
    for row in candidates[:limit]:
        prior = state['pages'][row['url']]
        try:
            with_tools = row['category'] == 'Application'
            mode = 'application-v1' if with_tools else 'text-v1'
            parser = MainContent(include_tools=with_tools); parser.feed(fetch(row['url'])); fingerprint, title = parser.result()
            if prior.get('fingerprint') and prior.get('fingerprint_mode','text-v1') == mode and prior['fingerprint'] != fingerprint:
                prior['revision'] = prior.get('revision',0)+1
                state['events'].append(changed_event(row, prior['revision'], now, 'page-update', 'Le contenu principal de cette page (texte, médias ou outil intégré) a changé depuis le précédent relevé. Date de détection ; le site ne fournit pas la date de modification.'))
            prior['fingerprint'] = fingerprint
            prior['fingerprint_mode'] = mode
            # Only replace a URL-derived fallback with a real title.
            if row['title'] == (urlsplit(row['url']).path.strip('/') or 'Accueil') and title:
                row['title'] = prior['title'] = title
            prior.pop('scan_error', None)
        except Exception as exc:
            prior['scan_error'] = type(exc).__name__
            errors.append({'url':row['url'],'error':type(exc).__name__})
        prior['checked_at'] = now
    return {'scanned': min(limit,len(candidates)), 'baseline_ready':sum(bool(state['pages'][r['url']].get('fingerprint')) for r in candidates), 'monitored':len(candidates), 'errors':errors}
