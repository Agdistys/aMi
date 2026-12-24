#!/usr/bin/env python3
"""RSS public Agdistys, standard library only. Fail closed before any write."""
import argparse
import hashlib
import html
import json
import re
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

SOURCE = 'https://www.agdistys.fr/articles/'
BASE = 'https://ami.agdistys.fr/actualites/'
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


def render(rows):
    rows = sorted(rows, key=lambda x: (x['date'], x['id']), reverse=True)
    rss = ET.Element('rss', version='2.0')
    channel = ET.SubElement(rss, 'channel')
    for k, v in [('title', 'Agdistys · Articles et nouveautés'), ('link', BASE), ('description', 'Les articles d’Agdistys et les annonces choisies de ses applications et du Protocole.'), ('language', 'fr'), ('ttl', '1440')]:
        ET.SubElement(channel, k).text = v
    ET.SubElement(channel, '{' + ATOM + '}link', href=BASE + 'rss.xml', rel='self', type='application/rss+xml')
    for row in rows:
        item = ET.SubElement(channel, 'item')
        for k in ['title', 'link', 'category']:
            ET.SubElement(item, k).text = row['url'] if k == 'link' else row[k]
        ET.SubElement(item, 'guid', isPermaLink='true' if row['category'] == 'Article' else 'false').text = row['id']
        date = datetime.strptime(row['date'], '%Y-%m-%d').strftime('%d/%m/%Y')
        ET.SubElement(item, 'description').text = html.escape('Date affichée : ' + date + '. ' + row['description'])
    # Source dates have day precision only. Do not invent a publication hour.
    ET.indent(rss)
    xml = ET.tostring(rss, encoding='utf-8', xml_declaration=True) + b'\n'
    ET.fromstring(xml)
    links = ''.join('<li><time datetime="' + x['date'] + '">' + datetime.strptime(x['date'], '%Y-%m-%d').strftime('%d/%m/%Y') + '</time> · <a href="' + html.escape(x['url'], quote=True) + '">' + html.escape(x['title']) + '</a></li>' for x in rows)
    page = '''<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Agdistys · Articles et nouveautés</title><link rel="alternate" type="application/rss+xml" title="Agdistys · Articles et nouveautés" href="rss.xml"><style>body{margin:0;background:#09090e;color:#f5eee3;font:1.1rem/1.7 system-ui,sans-serif}main{max-width:780px;margin:auto;padding:2rem 1.2rem}h1{text-align:center;color:#ffd06a;font-family:Georgia,serif}a{color:#ffd06a;overflow-wrap:anywhere}a:focus-visible{outline:3px solid #fff;outline-offset:4px}li{margin:1rem 0}time{color:#ddd}code{overflow-wrap:anywhere}.subscribe{display:inline-block;padding:.7rem 1.2rem;border:1px solid #ffd06a;border-radius:2rem;text-decoration:none;box-shadow:0 0 16px #ffd06a22}</style><main><h1>✧ Articles et nouveautés</h1><p>Retrouve les articles d’Agdistys dans ton lecteur RSS, sans compte sur le site ni inscription par courriel.</p><p><a class="subscribe" href="rss.xml">S’abonner au flux RSS</a></p><p>Copie cette adresse dans ton lecteur :<br><code>''' + BASE + '''rss.xml</code></p><p>Les nouveaux articles sont recherchés chaque jour. Les grandes mises à jour des applications et du Protocole peuvent faire l’objet d’annonces choisies.</p><p><a href="https://www.agdistys.fr/articles/">Lire les articles sur Agdistys</a></p><h2>À lire</h2><ul>''' + links + '</ul></main></html>\n'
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
    parser.add_argument('--source', type=Path, help='Use a saved public HTML page without network')
    args = parser.parse_args()
    if args.source:
        source = args.source.read_text()
    else:
        request = Request(SOURCE, headers={'User-Agent': 'Agdistys-RSS/1.0 (+https://ami.agdistys.fr/actualites/)'})
        with urlopen(request, timeout=40) as response:
            if urlsplit(response.geturl()).hostname not in {'agdistys.fr', 'www.agdistys.fr'}:
                raise ValueError('Redirection de source inattendue')
            data = response.read(4_000_001)
            if len(data) > 4_000_000:
                raise ValueError('Source trop volumineuse')
            source = data.decode('utf-8')
    target = args.root / 'actualites'
    previous = target / 'articles.json'
    old = json.loads(previous.read_text()) if previous.exists() else []
    editorial = json.loads((args.root / 'fichiers_depot/rss/annonces.json').read_text())
    posts, (xml, page) = prepare(source, old, editorial)
    target.mkdir(parents=True, exist_ok=True)
    outputs = {'rss.xml': xml, 'index.html': page.encode(), 'articles.json': (json.dumps(posts, ensure_ascii=False, indent=2) + '\n').encode()}
    for name, data in outputs.items():
        tmp = target / (name + '.tmp')
        tmp.write_bytes(data)
        tmp.replace(target / name)
    update_manifest(args.root)
    print(f'{len(posts)} articles, {len(editorial)} annonces ; RSS et page générés.')


if __name__ == '__main__':
    main()
