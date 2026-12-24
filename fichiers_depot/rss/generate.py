#!/usr/bin/env python3
"""RSS public Agdistys, standard library only. Fail closed before any write."""
import argparse
import hashlib
import html
import json
import re
import time
import os
from email.utils import format_datetime
from project import sitemap_urls, published_sources, merge_project, scan_pages, utc_now, Links
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

SOURCE = 'https://www.agdistys.fr/articles/'
BASE = 'https://ami.agdistys.fr/actualites/'
SITEMAP = 'https://www.agdistys.fr/sitemap.xml'
ATOM = 'http://www.w3.org/2005/Atom'
ET.register_namespace('atom', ATOM)


class Plain(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)


def plain(text):
    parser = Plain()
    parser.feed(text)
    return ' '.join(' '.join(parser.parts).split())


def safe_url(url, article=False):
    u = urlsplit(urljoin(SOURCE, html.unescape(url)))
    hosts = {'www.agdistys.fr', 'agdistys.fr', 'ami.agdistys.fr', 'agdistys.github.io'}
    if u.scheme != 'https' or u.netloc not in hosts:
        raise ValueError('Destination non publique ou extérieure au site')
    if article and (u.hostname not in {'agdistys.fr', 'www.agdistys.fr'} or not u.path.startswith('/l/')):
        raise ValueError('Destination hors articles')
    return urlunsplit(('https', 'www.agdistys.fr' if u.hostname == 'agdistys.fr' else u.netloc, u.path, '', ''))


def extract(source):
    posts = {}
    blocks = re.findall(r'<article\b[^>]*>(.*?)</article>', source, re.I | re.S)
    for block in blocks:
        h = re.search(r'<h2\b[^>]*>(.*?)</h2>', block, re.I | re.S)
        if not h:
            continue
        a = re.search(r'href\s*=\s*([\'"])(.*?)\1', h[1], re.I | re.S)
        if not a:
            continue
        url = safe_url(a[2], article=True)
        title = plain(h[1])
        date = re.search(r'class=[\'"][^\'"]*\bitem-date\b[^\'"]*[\'"].*?(\d{2}/\d{2}/\d{4})', block, re.S)
        if not title or not date:
            raise ValueError('Titre ou date manquant : examiner la structure Webnode')
        day = datetime.strptime(date[1], '%d/%m/%Y').date().isoformat()
        item = dict(id=url, url=url, title=title, date=day, category='Article', description='Lire cet article sur Agdistys.')
        if url in posts and posts[url] != item:
            raise ValueError('Deux versions contradictoires pour un article')
        posts[url] = item
    if not posts:
        raise ValueError('Aucun article : conserver le flux publié')
    return list(posts.values())


class Pagers(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = a.get('class', '').split()
        if tag == 'a' and 'pager-next' in classes and not {'disabled', 'wnd-disabled'}.intersection(classes) and a.get('aria-disabled') != 'true' and a.get('href'):
            u = safe_url(a['href'])
            parts = urlsplit(u)
            if parts.hostname != 'www.agdistys.fr' or not parts.path.startswith('/articles/'):
                raise ValueError('Pagination hors de la liste des articles')
            self.links.append(u)


def next_pages(source):
    parser = Pagers()
    parser.feed(source)
    return list(dict.fromkeys(parser.links))


def sitemap_articles(source):
    root = ET.fromstring(source)
    if root.tag.split('}')[-1] != 'urlset':
        raise ValueError('Structure du plan du site modifiée : vérifier avant publication')
    urls = set()
    for item in root.iter():
        if item.tag.split('}')[-1] == 'loc' and item.text and urlsplit(item.text.strip()).path.startswith('/l/'):
            urls.add(safe_url(item.text.strip(), article=True))
    if not urls:
        raise ValueError('Plan du site sans article : conserver le flux publié')
    return urls


def require_coverage(source, expected):
    found = {row['url'] for row in extract(source)}
    missing = expected - found
    if missing:
        raise ValueError('Articles du plan du site absents de la collecte : ' + ', '.join(sorted(missing)))


def collect(fetch):
    expected = sitemap_articles(fetch(SITEMAP))
    pending, visited, pages = [SOURCE], set(), []
    while pending:
        url = pending.pop(0)
        if url in visited:
            raise ValueError('Boucle de pagination : conserver le flux publié')
        if len(visited) >= 30:
            raise ValueError('Limite de pagination atteinte : étendre après contrôle')
        visited.add(url)
        source = fetch(url)
        extract(source)  # Reject a failed intermediate listing.
        pages.append(source)
        for nxt in next_pages(source):
            if nxt not in pending:
                pending.append(nxt)
    source = '\n'.join(pages)
    require_coverage(source, expected)
    return source


def live_fetch():
    last = [None]
    def fetch(url):
        # Public robots.txt requests ten seconds between crawls.
        if last[0] is not None:
            time.sleep(max(0, 10 - (time.monotonic() - last[0])))
        last[0] = time.monotonic()
        request = Request(url, headers={'User-Agent': 'Agdistys-RSS/2.0 (+https://ami.agdistys.fr/actualites/)'})
        with urlopen(request, timeout=40) as response:
            if urlsplit(response.geturl()).hostname not in {'agdistys.fr', 'www.agdistys.fr'}:
                raise ValueError('Redirection de source inattendue')
            data = response.read(4_000_001)
            if len(data) > 4_000_000:
                raise ValueError('Source trop volumineuse')
            return data.decode('utf-8')
    return fetch


def announcements(rows):
    result = []
    for row in rows:
        slug = row['id']
        if not re.fullmatch(r'[a-z0-9][a-z0-9-]{2,100}', slug):
            raise ValueError('Identifiant éditorial invalide')
        datetime.strptime(row['date'], '%Y-%m-%d')
        if not row['title'].strip() or not row['description'].strip():
            raise ValueError('Annonce incomplète')
        result.append(dict(id=BASE + '#' + slug, url=safe_url(row['url']), title=row['title'], date=row['date'], category='Annonce', description=row['description']))
    if len({x['id'] for x in result}) != len(result):
        raise ValueError('Identifiant éditorial répété')
    return result


def render(rows, summary=None):
    summary = summary or {'site_pages':len(rows),'volumes':0,'apps':0,'rotation_hours':0}
    rows = sorted(rows, key=lambda x: (x.get('observed_at',x.get('date','')), x['id']), reverse=True)
    rss = ET.Element('rss', version='2.0')
    channel = ET.SubElement(rss, 'channel')
    for k, v in [('title', 'Agdistys · Tout le Projet'), ('link', BASE), ('description', 'Les articles, applications, volumes et pages publiques du projet Agdistys ; leurs nouveautés et révisions repérées.'), ('language', 'fr'), ('ttl', '60')]:
        ET.SubElement(channel, k).text = v
    ET.SubElement(channel, '{' + ATOM + '}link', href=BASE + 'rss.xml', rel='self', type='application/rss+xml')
    for row in rows:
        item = ET.SubElement(channel, 'item')
        for k in ['title', 'link', 'category']:
            ET.SubElement(item, k).text = (row.get('source_url') or row['url']) if k == 'link' else row[k]
        ET.SubElement(item, 'guid', isPermaLink='true' if row['category'] == 'Article' and not row.get('observed_at') else 'false').text = row['id']
        date = datetime.strptime(row['date'], '%Y-%m-%d').strftime('%d/%m/%Y') if row.get('date') else ''
        if row.get('observed_at'):
            observed = datetime.fromisoformat(row['observed_at'].replace('Z','+00:00'))
            ET.SubElement(item, 'pubDate').text = format_datetime(observed)
        context = ('Date du relevé : ' if row.get('observed_at') else 'Date de l’édition : ' if row.get('kind') == 'edition' else 'Date affichée : ') + date + '. ' if date else 'Date d’origine non fournie. '
        ET.SubElement(item, 'description').text = html.escape(context + row['description'])
    # Source dates have day precision only. Do not invent a publication hour.
    ET.indent(rss)
    xml = ET.tostring(rss, encoding='utf-8', xml_declaration=True) + b'\n'
    ET.fromstring(xml)
    cards = []
    kinds = {'reference':'Répertoire', 'edition':'Version disponible', 'article':'Article', 'update':'Mise à jour détectée', 'new-page':'Nouvelle page repérée', 'page-update':'Page modifiée'}
    for x in rows:
        date = datetime.strptime(x['date'], '%Y-%m-%d').strftime('%d / %m / %Y') if x.get('date') else 'Sans date fournie'
        kind = kinds.get(x.get('kind'), x['category'])
        stamp = '<time datetime="' + x['date'] + '">' + date + '</time>' if x.get('date') else '<span>' + date + '</span>'
        note = '<p class="post-note">' + html.escape(x['description']) + '</p>' if x.get('observed_at') else ''
        cards.append('<article class="post" data-category="' + html.escape(x['category'], quote=True) + '"><div class="post-meta"><span>' + html.escape(x['category']) + '</span>' + stamp + '</div><h3><a target="_blank" rel="noopener" href="' + html.escape(x.get('source_url') or x['url'], quote=True) + '">' + html.escape(x['title']) + '</a></h3><span class="post-kind">' + html.escape(kind) + '</span>' + note + '<span class="read" aria-hidden="true">Ouvrir la Publication ↗</span></article>')
    template = Path(__file__).with_name('presentation.html').read_text()
    page = template.replace('__COUNT__', str(len(rows))).replace('__CARDS__', '\n'.join(cards))
    for key, value in summary.items():
        page = page.replace('__' + key.upper() + '__', str(value))

    return xml, page


def prepare(source, old, editorial):
    posts = extract(source)
    # A sudden truncation must not silently erase the published feed.
    if len(posts) < 10 or (old and len(posts) < len(old) * .8):
        raise ValueError('Baisse anormale du nombre d’articles : publication arrêtée')
    news = announcements(editorial)
    return posts, render(posts + news)


def update_manifest(root):
    path = root / 'fichiers_depot/MANIFESTE_SHA256.txt'
    if not path.exists():
        return
    lines = path.read_text().splitlines()
    kept = [line for line in lines if not re.match(r'^[0-9a-f]{64}  (actualites/|fichiers_depot/rss/|\.github/workflows/rss\.yml$)', line)]
    files = [p for d in ['actualites', 'fichiers_depot/rss'] for p in (root / d).rglob('*') if p.is_file() and '__pycache__' not in p.parts]
    files.append(root / '.github/workflows/rss.yml')
    for p in files:
        kept.append(hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + p.relative_to(root).as_posix())
    path.write_text('\n'.join(sorted(kept, key=lambda line: line.split('  ', 1)[-1])) + '\n')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', type=Path, default=Path('.'))
    parser.add_argument('--sources', type=Path, help='Saved published GitHub source metadata for offline mode')
    parser.add_argument('--scan-limit', type=int, default=20, help='Number of rotating Webnode page checks per run')
    parser.add_argument('--source', type=Path, action='append', help='Saved listing page; repeat for each page (offline mode)')
    parser.add_argument('--sitemap', type=Path, help='Saved public sitemap, required for offline mode')
    args = parser.parse_args()
    if args.source:
        if not args.sitemap:
            parser.error('--source requires --sitemap for coverage validation')
        source = '\n'.join(p.read_text() for p in args.source)
        require_coverage(source, sitemap_articles(args.sitemap.read_text()))
    else:
        fetch = live_fetch()
        snapshots = {}
        def cached_fetch(url):
            value = fetch(url); snapshots[url] = value; return value
        source = collect(cached_fetch)
    target = args.root / 'actualites'
    previous = target / 'articles.json'
    old = json.loads(previous.read_text()) if previous.exists() else []
    editorial = json.loads((args.root / 'fichiers_depot/rss/annonces.json').read_text())
    posts, _ = prepare(source, old, editorial)
    sitemap = args.sitemap.read_text() if args.source else snapshots[SITEMAP]
    urls = sitemap_urls(sitemap)
    if args.source:
        if not args.sources: parser.error('--source requires --sources for the complete project')
        saved = json.loads(args.sources.read_text()); sources, labels, receipts = saved['sources'], saved['labels'], saved['receipts']
    else:
        sources, labels, receipts = published_sources()
    links = Links(); links.feed(source)
    labels = {**links.links, **labels}
    state_path = args.root / 'fichiers_depot/rss/state.json'
    prior = json.loads(state_path.read_text()) if state_path.exists() else {}
    previous_pages = sum(bool(v.get('active', True)) for v in prior.get('pages', {}).values())
    if previous_pages and len(urls) < previous_pages * .8:
        raise ValueError('Baisse anormale du sitemap complet : conserver le flux publié')
    now = utc_now()
    inventory, state = merge_project(urls, posts, sources, labels, prior, now)
    if args.source:
        scan = {'scanned':0,'errors':[]}
    else:
        scan = scan_pages(inventory, state, fetch, now, max(0, args.scan_limit))
    direct = {s['url'] for s in sources}
    monitored = sum(1 for u in urls if u not in direct and u not in {'https://www.agdistys.fr/', SOURCE})
    summary = {'site_pages':len(urls), 'volumes':sum(s['category']=='Volume' for s in sources), 'apps':sum(s['category']=='Application' for s in sources), 'rotation_hours':(monitored+19)//20}
    state['last_scan'] = scan
    rows = inventory + state['events'] + announcements(editorial)
    xml, page = render(rows, summary)
    target.mkdir(parents=True, exist_ok=True)
    outputs = {'rss.xml': xml, 'index.html': page.encode(), 'articles.json': (json.dumps(posts, ensure_ascii=False, indent=2) + '\n').encode(), 'catalogue.json': (json.dumps({'summary':summary,'pages':inventory,'events':state['events']}, ensure_ascii=False, indent=2)+'\n').encode()}
    for name, data in outputs.items():
        tmp = target / (name + '.tmp')
        tmp.write_bytes(data)
        tmp.replace(target / name)
    tmp = state_path.with_suffix('.tmp')
    tmp.write_text(json.dumps(state, ensure_ascii=False, indent=2) + '\n'); tmp.replace(state_path)
    update_manifest(args.root)
    print(json.dumps({'articles':len(posts),'summary':summary,'events':len(state['events']),'scan':scan},ensure_ascii=False))


if __name__ == '__main__':
    main()
