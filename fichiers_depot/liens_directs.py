#!/usr/bin/env python3
"""Liens directs aMi, régénérés à chaque publication.

Lit routes-webnode.tsv (les adresses stables), metadonnees-pages.csv (titres,
rubriques, Webnode, SEO) et les fichiers réellement publiés dans le site.
Écrit dans le site :
  liens.json        — la liste complète, lisible par le bloc Webnode et les IA
  liens.md          — la même liste en texte
  ami-liens/        — la page lisible (charte, barre commune, bouton ⋮)
et ajoute ami-liens/ au sitemap.

Les adresses stables (route/ et route/texte.md) ne changent jamais : seuls les
fichiers versionnés derrière elles changent, et ce fichier les relit à chaque
construction. Une page sans métadonnée est signalée, jamais bloquante.
"""
import csv
import json
import os
import re
import sys
from datetime import datetime, timezone
from hashlib import sha256
from html import escape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).with_name('webnode')))
from publisher import PUBLISHER  # noqa: E402
sys.path.insert(0, str(Path(__file__).parent))
import incrustations  # noqa: E402

ROUTE_FILE = 'fichiers_depot/routes-webnode.tsv'
META_FILE = 'fichiers_depot/metadonnees-pages.csv'
NAVBAR = Path(__file__).with_name('liens') / 'navbar-commune-V022.html'
BOUTON = Path(__file__).with_name('liens') / 'bouton-points-V010.html'
DATE = re.compile(r'(\d{4}-\d{2}-\d{2})')
VERSION = re.compile(r'_[VI](\d+(?:\.\d+)?)(?=[_.])')


def warn(message):
    print('Liens directs · ' + message, file=sys.stderr)


def index_target(source):
    text = (source / 'index.html').read_text(encoding='utf-8')
    match = re.search(r'\burl=(volumes_protocole/0_Index_aMi_[A-Za-z0-9_.-]+\.html)', text, re.I)
    if not match:
        raise ValueError('Renvoi Index absent')
    return match[1]


def read_routes(source):
    rows = [line.split('\t') for line in (source / ROUTE_FILE).read_text(encoding='utf-8').splitlines() if line.strip()]
    return {'ami': index_target(source), **dict(rows)}


def read_meta(source):
    path = source / META_FILE
    if not path.is_file():
        warn('metadonnees-pages.csv absent : liste construite sans titres ni rubriques')
        return {}
    with path.open(encoding='utf-8-sig', newline='') as handle:
        return {row['slug']: row for row in csv.DictReader(handle, delimiter=';')}


def file_info(site, relative):
    path = site / relative
    data = path.read_bytes()
    name = path.name
    versions = VERSION.findall(name)
    date = DATE.search(name)
    return {
        'chemin': relative,
        'url': PUBLISHER + relative,
        'version': 'V' + versions[-1] if versions else '',
        'date': date[1] if date else '',
        'octets': len(data),
        'sha256': sha256(data).hexdigest(),
    }


def build(source, site):
    routes = read_routes(source)
    meta = read_meta(source)
    pages, without_meta, without_seo, without_md = [], [], [], []
    for slug, relative in routes.items():
        row = meta.get(slug)
        if row is None:
            without_meta.append(slug)
            row = {}
        elif not row.get('alias') and not (row.get('titre_seo') and row.get('description_seo')):
            without_seo.append(slug)
        if not (site / relative).is_file():
            raise ValueError(f'Fichier publié introuvable : {slug} → {relative}')
        markdown = site / slug / 'texte.md'
        if not markdown.is_file():
            without_md.append(slug)
        pages.append({
            'slug': slug,
            'ordre': int(row.get('ordre') or 999),
            'rubrique': row.get('rubrique') or 'Autres pages',
            'groupe': row.get('groupe', ''),
            'emoji': row.get('emoji', ''),
            'titre': row.get('titre') or slug,
            'sous_titre': row.get('sous_titre', ''),
            'webnode': row.get('webnode', ''),
            'github': PUBLISHER + slug + '/',
            'texte_md': PUBLISHER + slug + '/texte.md' if markdown.is_file() else '',
            'fichier': file_info(site, relative),
            'titre_seo': row.get('titre_seo', ''),
            'description_seo': row.get('description_seo', ''),
            'alias_de': row.get('alias', ''),
        })
    for slug in meta:
        if slug not in routes:
            warn(f'métadonnée sans route publiée : {slug}')
    pages.sort(key=lambda page: (page['ordre'], bool(page['alias_de']), page['slug']))
    for label, items in (('sans métadonnée', without_meta), ('sans titre ou description SEO', without_seo),
                         ('sans texte.md', without_md)):
        if items:
            warn(f'{len(items)} page(s) {label} : ' + ', '.join(items))
    return {
        'schema': 1,
        'titre': 'Liens directs · Protocole de ConScience aMi',
        'genere_le': datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        'commit': os.environ.get('GITHUB_SHA', ''),
        'base': PUBLISHER,
        'regle': ('Les adresses github et texte_md sont stables : elles ne changent jamais. '
                  'Le champ fichier donne la version publiée derrière elles à cette date.'),
        'pages': pages,
        'controles': {'sans_metadonnee': without_meta, 'sans_seo': without_seo, 'sans_texte_md': without_md},
    }


def markdown(data):
    lines = [f"# {data['titre']}", '', f"Généré le {data['genere_le']} · {data['regle']}", '']
    current = None
    for page in data['pages']:
        if page['rubrique'] != current:
            current = page['rubrique']
            lines += ['', f'## {current}', '']
        name = ' '.join(filter(None, [page['emoji'], page['titre']]))
        if page['sous_titre']:
            name += ' — ' + page['sous_titre']
        f = page['fichier']
        parts = [f"[GitHub]({page['github']})"]
        if page['webnode']:
            parts.insert(0, f"[Webnode]({page['webnode']})")
        if page['texte_md']:
            parts.append(f"[texte.md]({page['texte_md']})")
        parts.append(f"[{f['version'] or 'fichier'} · {f['date']}]({f['url']}) · sha256 {f['sha256'][:12]}")
        if page['alias_de']:
            parts.append(f"(ancienne adresse de {page['alias_de']})")
        lines.append(f"- **{name}** · " + ' · '.join(parts))
    return '\n'.join(lines) + '\n'


CSS = '''
:root{color-scheme:dark;--fond:#0b0b10;--carte:#14131b;--trait:rgba(200,168,74,.32);--or:#ffd06a;--or-pale:#e6d090;
--nacre:#eee9df;--gris:#b9b5c5;--or-reflet:linear-gradient(100deg,#fff1c6 0%,#ffd06a 48%,#e8aa3c 100%)}
*{box-sizing:border-box}
html{background:var(--fond)}
body{margin:0;background:var(--fond);color:var(--nacre);font:300 1rem/1.6 Jost,system-ui,-apple-system,'Segoe UI',sans-serif}
main{max-width:64rem;margin:0 auto;padding:2.2rem 16px 5rem}
.surtitre{text-align:center;color:var(--gris);font:500 .72rem/1.9 Jost,system-ui,sans-serif;letter-spacing:.28em;text-transform:uppercase;margin:0}
h1{margin:.6rem 0 .2rem;text-align:center;font:400 clamp(2.2rem,7vw,3.6rem)/1.1 'Cormorant Garamond',Georgia,serif;
background:var(--or-reflet);-webkit-background-clip:text;background-clip:text;color:transparent}
.sous-titre{text-align:center;font:400 clamp(1.1rem,3vw,1.45rem)/1.3 'Cormorant Garamond',Georgia,serif;color:var(--nacre);margin:0 0 1.4rem}
.regle{max-width:44rem;margin:0 auto 1.2rem;text-align:center;color:var(--gris)}
.regle strong{color:var(--nacre);font-weight:500}
.outils{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:center;align-items:center;margin:1rem 0 1.8rem}
.outils input{flex:1 1 18rem;max-width:30rem;font:inherit;color:var(--nacre);background:#101017;border:1px solid var(--trait);
border-radius:999px;padding:.6rem 1rem;min-height:44px}
.outils input:focus-visible,a:focus-visible{outline:2px solid var(--or);outline-offset:2px}
.outils a{color:var(--or);font-weight:400}
.compte{color:var(--gris);font-size:.9rem}
h2{font:400 clamp(1.5rem,4vw,2rem)/1.2 'Cormorant Garamond',Georgia,serif;color:var(--or);margin:2.2rem 0 .6rem;
border-bottom:1px solid var(--trait);padding-bottom:.35rem}
h3{font:600 .8rem/1.6 Jost,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--or-pale);margin:1.4rem 0 .4rem}
ul.pages{list-style:none;margin:0;padding:0;display:grid;gap:.55rem}
li.page{background:var(--carte);border:1px solid var(--trait);border-radius:.7rem;padding:.75rem 1rem}
.nom{font:500 1.05rem/1.35 Jost,system-ui,sans-serif;color:var(--nacre)}
.nom .e{margin-right:.35rem}
.nom small{display:block;font-weight:300;font-size:.88rem;color:var(--gris)}
.liens{display:flex;flex-wrap:wrap;gap:.35rem .9rem;margin-top:.4rem;font-size:.92rem}
.liens a{color:var(--or);text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px}
.version{color:var(--gris);font-size:.82rem;margin-top:.25rem;overflow-wrap:anywhere}
.version code{font:400 .8rem/1.4 ui-monospace,Menlo,monospace;color:var(--gris)}
.alias{opacity:.75}
[hidden]{display:none!important}
.pied{margin-top:3rem;text-align:center;color:var(--gris);font-size:.85rem}
.pied a{color:var(--or)}
@media (max-width:640px){main{padding-top:1.4rem}.liens{font-size:.95rem}}
'''

SCRIPT = '''(function(){var champ=document.getElementById('liens-recherche'),compte=document.getElementById('liens-compte');
if(!champ)return;function norme(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');}
function filtre(){var q=norme(champ.value.trim()),n=0;document.querySelectorAll('li.page').forEach(function(li){
var ok=!q||norme(li.textContent+' '+(li.getAttribute('data-cles')||'')).indexOf(q)>=0;li.hidden=!ok;if(ok)n++;});
document.querySelectorAll('section.rubrique').forEach(function(s){s.hidden=!s.querySelector('li.page:not([hidden])');});
document.querySelectorAll('h3.groupe').forEach(function(h){var u=h.nextElementSibling;h.hidden=!(u&&u.querySelector('li.page:not([hidden])'));});
compte.textContent=n+(n>1?' pages':' page');}
champ.addEventListener('input',filtre);filtre();})();'''


def octets(n):
    return f'{n:,}'.replace(',', '\u202f')


def page_html(data):
    sections, current, group = [], None, None
    for page in data['pages']:
        if page['rubrique'] != current:
            if current is not None:
                sections.append('</ul></section>')
            current, group = page['rubrique'], None
            sections.append(f'<section class="rubrique"><h2>{escape(current)}</h2><ul class="pages">')
        if page['groupe'] and page['groupe'] != group:
            group = page['groupe']
            sections.append(f'</ul><h3 class="groupe">{escape(group)}</h3><ul class="pages">')
        f = page['fichier']
        links = []
        if page['webnode']:
            links.append(f'<a href="{escape(page["webnode"], quote=True)}">Page du site</a>')
        links.append(f'<a href="{escape(page["github"], quote=True)}">Adresse stable</a>')
        if page['texte_md']:
            links.append(f'<a href="{escape(page["texte_md"], quote=True)}">📄 Version texte (.md)</a>')
        links.append(f'<a href="{escape(f["url"], quote=True)}">Fichier {escape(f["version"] or "courant")}</a>')
        if page.get('incrustation'):
            links.append(f'<a href="{escape(page["incrustation"], quote=True)}">Code Webnode</a>')
        note = f'<small>{escape(page["sous_titre"])}</small>' if page['sous_titre'] else ''
        if page['alias_de']:
            note = f'<small>Ancienne adresse, menant à la même page que {escape(page["alias_de"])}</small>'
        keys = ' '.join([page['slug'], page['titre_seo'], page['description_seo']])
        sections.append(
            f'<li class="page{" alias" if page["alias_de"] else ""}" data-cles="{escape(keys, quote=True)}">'
            f'<div class="nom"><span class="e" aria-hidden="true">{escape(page["emoji"])}</span>{escape(page["titre"])}{note}</div>'
            f'<div class="liens">{"".join(links)}</div>'
            f'<div class="version">{escape(f["version"])} · {escape(f["date"])} · '
            f'<span title="SHA-256 complet : {f["sha256"]}">sha256 <code>{f["sha256"][:12]}</code></span> · {octets(f["octets"])} octets</div></li>'
        )
    if current is not None:
        sections.append('</ul></section>')
    body = ''.join(sections).replace('<ul class="pages"></ul>', '')
    navbar = NAVBAR.read_text(encoding='utf-8') if NAVBAR.is_file() else ''
    bouton = BOUTON.read_text(encoding='utf-8') if BOUTON.is_file() else ''
    generated = data['genere_le'].replace('T', ' à ').replace('+00:00', ' UTC')
    return f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Liens directs · Protocole de ConScience aMi</title>
<meta name="description" content="Toutes les adresses stables du Protocole de ConScience aMi : page du site, adresse GitHub, version texte pour les IA, version publiée, date et empreinte, mises à jour à chaque publication.">
<link rel="canonical" href="{PUBLISHER}ami-liens/">
<link rel="alternate" type="application/json" href="{PUBLISHER}liens.json" title="Liens directs (JSON)">
<link rel="alternate" type="text/markdown" href="{PUBLISHER}liens.md" title="📄 Version texte pour les IA (.md)">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
{navbar}
<main id="contenu">
<p class="surtitre">Agdistys · Diane Serant<br>Protocole de ConScience aMi · Les Annexes</p>
<h1>🔗 Les Liens Directs</h1>
<p class="sous-titre">Adresses Stables · Versions Publiées · Textes pour les IA</p>
<p class="regle"><strong>Les adresses stables ne changent jamais.</strong> Derrière chacune, la dernière version publiée ; cette liste se refait seule à chaque publication. Mise à jour : {escape(generated)}.</p>
<div class="outils"><input id="liens-recherche" type="search" placeholder="Chercher une page, un volume, un mot…" aria-label="Chercher dans les liens">
<span class="compte" id="liens-compte" role="status"></span>
<a href="{PUBLISHER}liens.json">liens.json</a><a href="{PUBLISHER}liens.md">liens.md</a><a href="{PUBLISHER}ami-liens/fiche/">Fiche à coller dans Webnode</a></div>
{body}
<p class="pied">Agdistys · Diane Serant · Protocole de ConScience aMi · <a href="{PUBLISHER}">ami.agdistys.fr</a></p>
</main>
<script>{SCRIPT}</script>
{bouton}
</body></html>
'''


def add_to_sitemap(site):
    path = site / 'sitemap.xml'
    if not path.is_file():
        return
    text = path.read_text(encoding='utf-8')
    url = PUBLISHER + 'ami-liens/'
    if url in text or '</urlset>' not in text:
        return
    path.write_text(text.replace('</urlset>', f'  <url><loc>{url}</loc></url>\n</urlset>', 1), encoding='utf-8')


def main():
    source, site = Path(sys.argv[1]), Path(sys.argv[2])
    data = build(source, site)
    incrustations.enrich(data, source, site)
    (site / 'liens.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (site / 'liens.md').write_text(markdown(data), encoding='utf-8')
    (site / 'ami-liens').mkdir(exist_ok=True)
    (site / 'ami-liens' / 'index.html').write_text(page_html(data), encoding='utf-8')
    generated = data['genere_le'].replace('T', ' à ').replace('+00:00', ' UTC')
    incrustations.write_fiche(data, site, generated)
    add_to_sitemap(site)
    if data['controles'].get('webnode_hors_catalogue'):
        warn('pages Webnode hors catalogue (pas de code d’incrustation) : ' + ', '.join(data['controles']['webnode_hors_catalogue']))
    print(f"Liens directs : {len(data['pages'])} pages, {len(data['groupes'])} groupes → liens.json, liens.md, ami-liens/, ami-liens/fiche/")


if __name__ == '__main__':
    main()
