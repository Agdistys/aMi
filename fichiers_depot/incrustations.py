#!/usr/bin/env python3
"""Codes à coller dans Webnode, régénérés à chaque publication.

Pour chaque page : le bloc d'incrustation (100 % ASCII) qui monte la page
publiée depuis l'adresse stable — il ne change jamais, le contenu suit la
publication —, la balise d'en-tête et les métadonnées SEO. Pour chaque page
de groupe (tomes, Synthèses, Spirale d'Or…) : un bloc qui liste les pages du
groupe depuis liens.json, donc toujours à jour.
Utilisé par liens_directs.py ; écrit aussi la fiche complète (ami-liens/fiche/).
"""
import csv
import json
import re
from html import escape
from pathlib import Path
import sys as _sys
_sys.path.insert(0, str(Path(__file__).parent / 'webnode'))
from single_content import stable_code

GROUPS_FILE = 'fichiers_depot/metadonnees-groupes.csv'
LIENS_JSON = 'https://ami.agdistys.fr/liens.json'
STATIC_STYLE = """<style>
.ami-lecture-directe{box-sizing:border-box;max-width:68rem;margin:1.25rem auto;padding:1rem clamp(.75rem,3vw,1.5rem);color:#f2e5cd;background:#101018;border:1px solid #745923;border-radius:.55rem;text-align:left;hyphens:none}
.ami-lecture-directe :is(h2,h3,a,summary){color:#ffd06a}.ami-lecture-directe summary{cursor:pointer}
.ami-lecture-directe h2{margin:.1rem 0 .65rem;font-size:clamp(1.25rem,4vw,1.85rem);line-height:1.2}
.ami-lecture-directe p{margin:.4rem 0}.ami-lecture-directe a{text-decoration:underline}
[data-ami-public-block]:has([data-ami-mounted=true],[data-index-mounted=true],#ami-astroglobe-webnode[data-ready],[data-ami-annex-mounted=true])>.ami-lecture-directe{display:none}
</style>"""


# ---------------------------------------------------------------- ASCII
def _js(text):
    out = []
    for ch in text:
        code = ord(ch)
        if code < 128:
            out.append(ch)
        elif code > 0xFFFF:
            code -= 0x10000
            out.append('\\u%04x\\u%04x' % (0xD800 + (code >> 10), 0xDC00 + (code & 0x3FF)))
        else:
            out.append('\\u%04x' % code)
    return ''.join(out)


def _css(text):
    return ''.join(ch if ord(ch) < 128 else '\\%x ' % ord(ch) for ch in text)


def _html(text):
    return ''.join(ch if ord(ch) < 128 else '&#x%X;' % ord(ch) for ch in text)


def ascii_html(markup):
    """Webnode abîme l'UTF-8 dans certains aperçus : tout passe en ASCII pur."""
    parts, last = [], 0
    for match in re.finditer(r'(<(script|style)\b[^>]*>)(.*?)(</\2\s*>)', markup, re.S | re.I):
        parts.append(_html(markup[last:match.start()]))
        body = match[3]
        parts.append(_html(match[1]) + (_js(body) if match[2].lower() == 'script' else _css(body)) + match[4])
        last = match.end()
    parts.append(_html(markup[last:]))
    result = ''.join(parts)
    if any(ord(ch) > 127 for ch in result):
        raise ValueError('Bloc non ASCII')
    return result


# ---------------------------------------------------------------- extrait
def clean_excerpt(markdown_text, limit=1400):
    """Premiers vrais paragraphes du texte (sans en-tête, barre ni listes)."""
    lines = markdown_text.splitlines()[8:]
    keep, size = [], 0
    for line in lines:
        text = line.strip()
        if (len(text) < 90 or text.startswith(('-', '#', '|', '>', '«', '*'))
                or text.count(' · ') > 2 or 'http' in text):
            continue
        keep.append(text)
        size += len(text)
        if size >= limit or len(keep) >= 3:
            break
    return keep


def webnode_path(url):
    match = re.match(r'https://www\.agdistys\.fr(/[^?#]*)', url or '')
    if not match:
        return ''
    path = match[1]
    return path if path.endswith('/') else path + '/'


def page_bloc(page, site, bootstrap, catalogue):
    """Bloc d'incrustation d'une page, ou '' si la page Webnode n'est pas au catalogue."""
    path = webnode_path(page['webnode'])
    if page['slug'] == 'ami-complementarite' and path:
        # Page « contenu unique » : le bloc vise un point d'entrée STABLE, qui charge les fichiers
        # à empreinte de la publication courante (incident du 06/12/2026).
        pages = page['github'].split('ami-complementarite/')[0]
        return ascii_html(f'<!-- aMi · Incrustation · ami-complementarite · point d\'entree stable '
                          f'{pages}webnode/single-content/complementarite.js · '
                          f'le contenu suit chaque publication, ce code ne change pas -->\n'
                          + stable_code(pages) + '\n')
    if not path or path not in catalogue:
        return ''
    title = ' '.join(filter(None, [page['emoji'], page['titre']]))
    md = site / page['slug'] / 'texte.md'
    paragraphs = clean_excerpt(md.read_text(encoding='utf-8')) if md.is_file() else []
    description = f'<p>{escape(page["description_seo"])}</p>' if page['description_seo'] else ''
    reading = (f'<p><a href="{escape(page["github"], quote=True)}">Lire la page</a>'
               + (f' &#xB7; <a href="{escape(page["texte_md"], quote=True)}">Version texte pour les IA (.md)</a>'
                  if page['texte_md'] else '') + '</p>')
    opening = ''.join(f'<p>{escape(p)}</p>' for p in paragraphs)
    opening = f'<details><summary>Extrait</summary>{opening}</details>' if opening else ''
    block = (f'<!-- aMi · Incrustation · {page["slug"]} · adresse stable {page["github"]} · '
             f'le contenu suit chaque publication, ce code ne change pas -->\n'
             f'<div data-ami-public-block>{STATIC_STYLE}\n<article class="ami-lecture-directe">'
             f'<h2>{escape(title)}</h2>{description}{reading}{opening}</article>\n{bootstrap}\n</div>\n')
    return ascii_html(block)


def head_tag(page):
    if not page['texte_md']:
        return ''
    return ascii_html(f'<link rel="alternate" type="text/markdown" title="Version Texte pour les IA" '
                      f'href="{escape(page["texte_md"], quote=True)}">')


# ---------------------------------------------------------------- groupes
def read_groups(source):
    path = source / GROUPS_FILE
    if not path.is_file():
        return []
    with path.open(encoding='utf-8-sig', newline='') as handle:
        return list(csv.DictReader(handle, delimiter=';'))


GROUP_SCRIPT = r'''(function(){
 var R=document.currentScript&&document.currentScript.parentNode;if(!R||R.getAttribute('data-ag-pret'))return;R.setAttribute('data-ag-pret','1');
 var T=R.getAttribute('data-type'),V=R.getAttribute('data-valeur'),L=R.querySelector('[data-ag-liste]');
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
 fetch('__SRC__',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
  var ps=(d.pages||[]).filter(function(p){return !p.alias_de&&(T==='groupe'?p.groupe===V:p.rubrique===V);});
  if(!ps.length)return;var ul=el('ul');var g=null;
  ps.forEach(function(p){
   if(T==='rubrique'&&p.groupe&&p.groupe!==g){g=p.groupe;var h=el('li','ag-grp',g);ul.appendChild(h);}
   var li=el('li');var a=el('a',null,(p.emoji?p.emoji+' ':'')+p.titre);a.href=p.webnode||p.github;li.appendChild(a);
   if(p.sous_titre)li.appendChild(el('small',null,p.sous_titre));ul.appendChild(li);});
  L.textContent='';L.appendChild(ul);
 }).catch(function(){});
})();'''

GROUP_STYLE = (
    '#{id}{{box-sizing:border-box;max-width:64rem;margin:1rem auto;padding:1rem 16px;background:#0b0b10;color:#eee9df;'
    "font:300 16px/1.6 Jost,system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left;border-radius:12px}}"
    "#{id} .ag-titre{{margin:.2rem 0 .8rem;text-align:center;font:400 clamp(1.6rem,5vw,2.4rem)/1.15 'Cormorant Garamond',Georgia,serif;"
    'background:linear-gradient(100deg,#fff1c6 0%,#ffd06a 48%,#e8aa3c 100%);-webkit-background-clip:text;background-clip:text;color:transparent}}'
    '#{id} ul{{list-style:none;margin:0;padding:0;display:grid;gap:.45rem}}'
    '#{id} li{{margin:0;background:#14131b;border:1px solid rgba(200,168,74,.32);border-radius:.7rem;padding:.6rem 1rem}}'
    '#{id} li.ag-grp{{background:none;border:0;padding:.8rem 0 0;font:600 .78rem/1.6 Jost,system-ui,sans-serif;'
    'letter-spacing:.16em;text-transform:uppercase;color:#e6d090}}'
    '#{id} a{{color:#ffd06a;text-decoration:underline;text-underline-offset:.18em;font-weight:500}}'
    '#{id} small{{display:block;color:#b9b5c5;font-size:.88rem}}'
    '#{id} a:focus-visible{{outline:2px solid #ffd06a;outline-offset:2px}}'
)


def group_pages(group, pages):
    key = 'groupe' if group['type'] == 'groupe' else 'rubrique'
    return [p for p in pages if not p['alias_de'] and p[key] == group['valeur']]


def group_bloc(group, pages):
    ident = 'ami-groupe-' + group['cle']
    items, current = [], None
    for page in group_pages(group, pages):
        if group['type'] == 'rubrique' and page['groupe'] and page['groupe'] != current:
            current = page['groupe']
            items.append(f'<li class="ag-grp">{escape(current)}</li>')
        sub = f'<small>{escape(page["sous_titre"])}</small>' if page['sous_titre'] else ''
        items.append(f'<li><a href="{escape(page["webnode"] or page["github"], quote=True)}">'
                     f'{escape(" ".join(filter(None, [page["emoji"], page["titre"]])))}</a>{sub}</li>')
    script = GROUP_SCRIPT.replace('__SRC__', LIENS_JSON)
    block = (f'<!-- aMi · Page de groupe · {group["titre"]} · la liste se met à jour depuis {LIENS_JSON} -->\n'
             f'<div id="{ident}" data-type="{escape(group["type"], quote=True)}" data-valeur="{escape(group["valeur"], quote=True)}">'
             f'<style>{GROUP_STYLE.format(id=ident)}</style>'
             f'<p class="ag-titre">{escape(group["emoji"] + " " + group["titre"])}</p>'
             f'<div data-ag-liste><ul>{"".join(items)}</ul></div>'
             f'<script>{script}</script></div>\n')
    return ascii_html(block)


# ---------------------------------------------------------------- assemblage
def enrich(data, source, site):
    bootstrap = (site / 'webnode' / 'bloc-webnode-v1.txt').read_text(encoding='utf-8')
    catalogue = json.loads((site / 'webnode' / 'catalogue-v1.json').read_text(encoding='utf-8'))['routes']
    codes = site / 'webnode' / 'incrustations'
    codes.mkdir(parents=True, exist_ok=True)
    missing = []
    for page in data['pages']:
        bloc = page_bloc(page, site, bootstrap, catalogue)
        page['incrustation'] = ''
        page['en_tete'] = head_tag(page)
        page['image_partage'] = ''
        if bloc:
            (codes / (page['slug'] + '.txt')).write_text(bloc, encoding='ascii')
            page['incrustation'] = data['base'] + 'webnode/incrustations/' + page['slug'] + '.txt'
        elif page['webnode'] and not page['alias_de']:
            missing.append(page['slug'])
    groups = []
    for group in read_groups(source):
        bloc = group_bloc(group, data['pages'])
        (codes / ('groupe-' + group['cle'] + '.txt')).write_text(bloc, encoding='ascii')
        groups.append({
            'cle': group['cle'], 'emoji': group['emoji'], 'titre': group['titre'], 'webnode': group['webnode'],
            'type': group['type'], 'valeur': group['valeur'], 'etat': group['etat'],
            'titre_seo': group['titre_seo'], 'description_seo': group['description_seo'],
            'pages': [p['slug'] for p in group_pages(group, data['pages'])],
            'incrustation': data['base'] + 'webnode/incrustations/groupe-' + group['cle'] + '.txt',
        })
    data['groupes'] = groups
    data['controles']['webnode_hors_catalogue'] = missing
    return data


def _copy_field(label, value, kind='text'):
    if not value:
        return ''
    return (f'<div class="champ"><div class="lab">{escape(label)} <button type="button" data-copie>Copier</button></div>'
            f'<textarea readonly rows="{8 if kind == "code" else 2}" class="{kind}">{escape(value)}</textarea></div>')


FICHE_CSS = '''
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#0b0b10;color:#eee9df;font:300 1rem/1.6 Jost,system-ui,-apple-system,'Segoe UI',sans-serif}
main{max-width:66rem;margin:0 auto;padding:2rem 16px 5rem}
h1{margin:.4rem 0 .2rem;text-align:center;font:400 clamp(2rem,6vw,3.2rem)/1.1 'Cormorant Garamond',Georgia,serif;
background:linear-gradient(100deg,#fff1c6 0%,#ffd06a 48%,#e8aa3c 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.intro{max-width:46rem;margin:.5rem auto 1.2rem;color:#b9b5c5;text-align:center}.intro strong{color:#eee9df;font-weight:500}
.mode{max-width:46rem;margin:0 auto 1.4rem;background:#14131b;border:1px solid rgba(200,168,74,.32);border-radius:.7rem;padding:.8rem 1rem;color:#b9b5c5}
.mode b{color:#ffd06a;font-weight:500}
.outils{display:flex;gap:.6rem;justify-content:center;align-items:center;flex-wrap:wrap;margin:1rem 0 1.6rem}
input[type=search]{flex:1 1 18rem;max-width:30rem;font:inherit;color:#eee9df;background:#101017;border:1px solid rgba(200,168,74,.32);border-radius:999px;padding:.6rem 1rem;min-height:44px}
h2{font:400 clamp(1.5rem,4vw,2rem)/1.2 'Cormorant Garamond',Georgia,serif;color:#ffd06a;margin:2rem 0 .6rem;border-bottom:1px solid rgba(200,168,74,.32);padding-bottom:.3rem}
details.fiche{background:#14131b;border:1px solid rgba(200,168,74,.32);border-radius:.7rem;margin:.55rem 0}
details.fiche>summary{cursor:pointer;padding:.7rem 1rem;font:500 1.02rem/1.35 Jost,system-ui,sans-serif;list-style:none}
details.fiche>summary::-webkit-details-marker{display:none}
details.fiche>summary small{display:block;font-weight:300;color:#b9b5c5;font-size:.86rem;overflow-wrap:anywhere}
.corps{padding:0 1rem 1rem}
.champ{margin:.6rem 0}.lab{display:flex;justify-content:space-between;align-items:center;gap:.6rem;color:#e6d090;font:600 .78rem/1.6 Jost,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}
textarea{width:100%;font:400 .82rem/1.45 ui-monospace,Menlo,monospace;color:#eee9df;background:#0f0f15;border:1px solid rgba(200,168,74,.25);border-radius:.45rem;padding:.5rem}
textarea.text{font:300 .95rem/1.5 Jost,system-ui,sans-serif}
button{font:inherit;font-size:.85rem;text-transform:none;letter-spacing:0;color:#ffd06a;background:#261f14;border:1px solid #8d6a31;border-radius:.4rem;padding:.2rem .7rem;cursor:pointer;min-height:32px}
a{color:#ffd06a}.note{color:#b9b5c5;font-size:.9rem;margin:.3rem 0}
.etat{display:inline-block;font-size:.75rem;border:1px solid #8d6a31;border-radius:999px;padding:0 .5rem;margin-left:.4rem;color:#e6d090}
[hidden]{display:none!important}
#copie{position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);background:#261f14;border:1px solid #8d6a31;border-radius:.5rem;padding:.4rem .9rem}
#copie:empty{display:none}
'''

FICHE_JS = r'''(function(){
function norme(t){return(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae');}
var q=document.getElementById('q'),n=document.getElementById('n'),s=document.getElementById('copie'),tm;
function filtre(){var v=norme(q.value.trim()),c=0;document.querySelectorAll('details.fiche').forEach(function(d){var ok=!v||norme(d.textContent).indexOf(v)>=0;d.hidden=!ok;if(ok)c++;});
document.querySelectorAll('section.rub').forEach(function(x){x.hidden=!x.querySelector('details.fiche:not([hidden])');});n.textContent=c+(c>1?' fiches':' fiche');}
q.addEventListener('input',filtre);filtre();
document.querySelectorAll('[data-copie]').forEach(function(b){b.addEventListener('click',function(){var t=b.closest('.champ').querySelector('textarea');
function ok(){s.textContent='Copié';clearTimeout(tm);tm=setTimeout(function(){s.textContent='';},2500);}
if(navigator.clipboard){navigator.clipboard.writeText(t.value).then(ok,function(){t.select();document.execCommand('copy');ok();});}else{t.select();document.execCommand('copy');ok();}});});
})();'''


def fiche_html(data, generated):
    def card(name, sub, fields, state=''):
        state_html = f'<span class="etat">{escape(state)}</span>' if state else ''
        return (f'<details class="fiche"><summary>{escape(name)}{state_html}<small>{escape(sub)}</small></summary>'
                f'<div class="corps">{"".join(fields)}</div></details>')

    out, current = [], None
    compteur = ('<script>window.goatcounter={path:function(p){return location.host+p}}</script>\n'
                '<script data-goatcounter="https://agdistys.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>')
    out.append('<section class="rub"><h2>Tout le site</h2>')
    out.append(card('📊 Mesure d’audience GoatCounter, sans cookie', 'à coller une seule fois', [
        _copy_field('Pied de page Webnode (Paramètres du site → Code HTML du pied de page)', compteur, 'code'),
        '<p class="note">Mesure d’audience GoatCounter, sans cookie ni bandeau. Le même compteur est déjà posé sur toutes les pages '
        'd’ami.agdistys.fr (à la publication) ; le préfixe d’hôte sépare les deux sites dans les statistiques, et les pages incrustées '
        'en cadre ne sont pas comptées deux fois.</p>',
    ]))
    barre = Path(__file__).with_name('liens') / 'navbar-commune-V049.html'
    if barre.is_file():
        out.append(card('🧭 Barre commune V049 (le Renversement (DARVO) ouvre l’article Profilage, /profiling ; V048 : la Triangulation ouvre La Trinité · La Triangulation, tiers exclu / tiers inclus ; en mode 👹 Armes, chaque arme ouvre la page du site qui l’explique ; Clés sans numéros, 🫀 Le Ressenti au MI, 🔍 Evidence Engine avec WikiLeaks au Seuil, 🌟 La Règle d’Or en tête de La Spirale d’Or ; V042 : ⚖️ La Mesure de ConScience dans Les Recherches, bascule ☀️ Outils / 👹 Armes de Désintégration dans les Instruments, emoji au-dessus des noms sur grand écran, 🧭 Plan 2, 🎯 Manuel Anti-Biais, sous-titres des onglets, Catalogue des 130 outils, tomes et Synthèses en couleurs, 🃏 Instruments en table croisée Plan × Réel · Soi · Social, sous-titres des onglets)', 'page d’Accueil Webnode, une seule fois', [
            _copy_field('Page d’Accueil agdistys.fr → le bloc Code HTML qui porte la barre (toutes les pages la recopient)', barre.read_text(encoding='utf-8'), 'code'),
            '<p class="note">Même barre que sur ami.agdistys.fr/ami-liens/. Remplace la version précédente dans le bloc de la barre de l’Accueil.</p>',
        ]))
    out.append('</section>')
    out.append('<section class="rub"><h2>Pages de groupe</h2>')
    for g in data['groupes']:
        code = g.get('_code', '')
        state = 'page à créer dans Webnode' if g['etat'] == 'a_creer' else ''
        out.append(card(g['emoji'] + ' ' + g['titre'], g['webnode'], [
            _copy_field('Adresse Webnode', g['webnode']),
            _copy_field('Code d’incrustation (bloc Code HTML)', code, 'code'),
            _copy_field('Titre SEO', g['titre_seo']),
            _copy_field('Description SEO', g['description_seo']),
            f'<p class="note">Liste des pages du groupe, refaite à chaque publication depuis liens.json. Image de partage : aucune.</p>',
        ], state))
    out.append('</section>')
    for page in data['pages']:
        if page['alias_de']:
            continue
        if page['rubrique'] != current:
            if current is not None:
                out.append('</section>')
            current = page['rubrique']
            out.append(f'<section class="rub"><h2>{escape(current)}</h2>')
        fields = [_copy_field('Adresse Webnode', page['webnode'] or ''),
                  _copy_field('Code d’incrustation (bloc Code HTML)', page.get('_code', ''), 'code'),
                  _copy_field('Balise pour l’en-tête de la page (SEO → Code HTML de l’en-tête)', page['en_tete'], 'code'),
                  _copy_field('Titre SEO', page['titre_seo']),
                  _copy_field('Description SEO', page['description_seo'])]
        if not page.get('_code'):
            fields.append('<p class="note">Pas de code d’incrustation : '
                          + ('cette page n’a pas de page Webnode dédiée.' if not page['webnode']
                             else 'son adresse Webnode n’est pas encore au catalogue.') + '</p>')
        fields.append(f'<p class="note">Adresse stable : <a href="{escape(page["github"], quote=True)}">{escape(page["github"])}</a>'
                      + (f' · <a href="{escape(page["texte_md"], quote=True)}">texte.md</a>' if page['texte_md'] else '')
                      + f' · publiée : {escape(page["fichier"]["version"])} du {escape(page["fichier"]["date"])} · image de partage : aucune</p>')
        name = ' '.join(filter(None, [page['emoji'], page['titre']]))
        out.append(card(name, page['webnode'] or page['sous_titre'] or page['github'], fields))
    if current is not None:
        out.append('</section>')
    return f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fiche à coller dans Webnode · aMi</title><meta name="robots" content="noindex">
<style>{FICHE_CSS}</style></head><body><main>
<h1>Fiche à coller dans Webnode</h1>
<p class="intro"><strong>Un code par page, qui ne change jamais.</strong> Il monte la page depuis son adresse stable : à chaque publication, la page affichée suit toute seule. Mise à jour de cette fiche : {escape(generated)}.</p>
<div class="mode"><b>Comment faire</b> — dans Webnode, ouvre la page, ajoute (ou remplace) un bloc <b>Code HTML</b> et colle le <b>code d’incrustation</b>. Dans les <b>paramètres SEO</b> de la page : colle le titre, la description et, dans « Code HTML de l’en-tête », la balise d’en-tête. L’adresse Webnode doit rester celle indiquée : c’est elle qui dit au code quelle page monter. Pour les pages de groupe, le code affiche la liste des pages du groupe, à jour à chaque publication.</div>
<div class="outils"><input id="q" type="search" placeholder="Chercher une page…" aria-label="Chercher une fiche"><span id="n" role="status"></span></div>
{"".join(out)}
<p id="copie" role="status"></p>
</main><script>{FICHE_JS}</script></body></html>
'''


def write_fiche(data, site, generated):
    codes = site / 'webnode' / 'incrustations'
    for page in data['pages']:
        path = codes / (page['slug'] + '.txt')
        page['_code'] = path.read_text(encoding='ascii') if page['incrustation'] and path.is_file() else ''
    for group in data['groupes']:
        group['_code'] = (codes / ('groupe-' + group['cle'] + '.txt')).read_text(encoding='ascii')
    html = fiche_html(data, generated)
    for page in data['pages']:
        page.pop('_code', None)
    for group in data['groupes']:
        group.pop('_code', None)
    (site / 'ami-liens' / 'fiche').mkdir(parents=True, exist_ok=True)
    (site / 'ami-liens' / 'fiche' / 'index.html').write_text(html, encoding='utf-8')
    (site / 'ami-liens' / 'fiche' / 'bloc-webnode.html').write_text(fiche_webnode_html(html), encoding='ascii')
    return html


# --- Fiche collable dans un bloc Code HTML de Webnode (07/12/2026) ---------
# La fiche complète est une page autonome : ses règles « body », « main », « h1 »,
# « * » débordent sur la mise en page Webnode quand on la colle dans un bloc
# (constaté sur agdistys.fr/ami-liens/ : la colonne principale bridée à 66rem).
# Cette version enferme tout sous #ami-fiche, renomme les identifiants et sort
# en ASCII pur (entités HTML, échappements \u dans le script).
import re as _re


def _scope_css(css, root='#ami-fiche'):
    out = []
    for m in _re.finditer(r'(@media[^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}|([^{}@]+)\{([^{}]*)\}', css):
        if m.group(1):
            out.append(m.group(1) + '{' + _scope_css(m.group(2), root) + '}')
            continue
        sels, body = m.group(3).strip(), m.group(4)
        scoped = []
        for s in sels.split(','):
            s = s.strip()
            if s in (':root', 'body'):
                scoped.append(root)
            elif s == 'main':
                scoped.append(root + ' .af-main')
            elif s.startswith('#copie'):
                scoped.append(root + ' #af-copie' + s[len('#copie'):])
            else:
                scoped.append(root + ' ' + s)
        out.append(','.join(scoped) + '{' + body + '}')
    return '\n'.join(out)


def _ascii_html(text):
    return ''.join(c if ord(c) < 128 else '&#x%X;' % ord(c) for c in text)


def _ascii_js(text):
    return ''.join(c if ord(c) < 128 else ('\\u%04X' % ord(c) if ord(c) < 0x10000 else
                   '\\u%04X\\u%04X' % (0xD800 + ((ord(c) - 0x10000) >> 10), 0xDC00 + ((ord(c) - 0x10000) & 0x3FF)))
                   for c in text)


def fiche_webnode_html(full_html):
    css = _re.search(r'<style>(.*?)</style>', full_html, _re.S).group(1)
    inner = _re.search(r'<main>(.*?)</main>', full_html, _re.S).group(1)
    # V003 (07/12/2026, Diane) : sur la page publique /ami-liens/, ni titre, ni intro,
    # ni « Comment faire » : la recherche et les fiches seulement.
    inner = _re.sub(r'<h1>.*?</h1>\s*', '', inner, count=1, flags=_re.S)
    inner = _re.sub(r'<p class="intro">.*?</p>\s*', '', inner, count=1, flags=_re.S)
    inner = _re.sub(r'<div class="mode">.*?</div>\s*', '', inner, count=1, flags=_re.S)
    inner = (inner.replace('id="q"', 'id="af-q"').replace('id="n"', 'id="af-n"')
                  .replace('id="copie"', 'id="af-copie"'))
    js = (FICHE_JS.replace("getElementById('q')", "getElementById('af-q')")
                  .replace("getElementById('n')", "getElementById('af-n')")
                  .replace("getElementById('copie')", "getElementById('af-copie')")
                  .replace('document.querySelectorAll(', 'R.querySelectorAll(')
                  .replace('(function(){', "(function(){var R=document.getElementById('ami-fiche');if(!R)return;", 1))
    scoped = _scope_css(css) + '\n#ami-fiche{background:#0b0b10;color:#eee9df;font:300 1rem/1.6 Jost,system-ui,-apple-system,"Segoe UI",sans-serif;border-radius:.8rem}\n'
    return ('<!-- aMi : liens et codes des pages, version bloc Code HTML V003 (styles enfermes sous #ami-fiche) -->\n'
            '<style>' + _ascii_js(scoped) + '</style>\n'
            '<div id="ami-fiche"><div class="af-main">' + _ascii_html(inner) + '</div></div>\n'
            '<script>' + _ascii_js(js) + '</script>\n')
