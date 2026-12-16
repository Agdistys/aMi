# -*- coding: utf-8 -*-
"""Mesure d'audience GoatCounter, sans cookie ni bandeau (décision de Diane, 06/12/2026).

Un seul point d'injection, à la fin de assemble-pages.sh : le compteur est ajouté
dans le <head> de chaque page servie par ami.agdistys.fr.

- Préfixe d'hôte : /ami-trinite/ sur ami.agdistys.fr ne se mélange pas avec
  /ami-trinite/ sur www.agdistys.fr (Webnode, où Diane colle le même script
  dans le pied de page).
- Pas de comptage dans les iframes (comportement par défaut de count.js,
  allow_frame n'est pas activé) : une page GitHub incrustée dans Webnode n'est
  pas comptée deux fois.
- Les fichiers que les montages Webnode vont chercher avec une empreinte
  (catalogue webnode/catalogue-v1.json) ne sont pas modifiés : leur empreinte
  resterait sinon fausse et, montés dans Webnode, ils compteraient une seconde
  fois la page Webnode.
- L'édition datée lecture/V001_2026-11-14/ n'est pas touchée : elle est figée et doit concorder
  avec ses empreintes SHA256SUMS.txt (16/12/2026).
- Les talons de redirection, la page 404 (qui redirige) et le fichier de validation Google ne sont pas comptés.
"""
import json, re, sys
from pathlib import Path

COMPTEUR = ('<script>window.goatcounter={path:function(p){return location.host+p}}</script>\n'
            '<script data-goatcounter="https://agdistys.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n')
MARQUE = 'data-goatcounter="https://agdistys.goatcounter.com/count"'


def chemins_proteges(site):
    cat = site / 'webnode' / 'catalogue-v1.json'
    if not cat.is_file():
        return set()
    texte = json.dumps(json.loads(cat.read_text(encoding='utf-8')))
    return set(re.findall(r'"path": "([^"]+\.html)"', texte))


def talon(texte):
    return len(texte) < 6000 and 'location.replace(' in texte


def main(site):
    site = Path(site)
    proteges = chemins_proteges(site)
    poses = sautes = 0
    for page in sorted(site.rglob('*.html')):
        rel = page.relative_to(site).as_posix()
        # L'edition datee V001 est figee : ses octets doivent rester ceux de SHA256SUMS.txt (16/12/2026).
        if rel.startswith('lecture/V001_2026-11-14/') or rel.startswith('webnode/') or rel in proteges or rel == '404.html' or re.fullmatch(r'google[0-9a-f]+\.html', rel):
            sautes += 1
            continue
        texte = page.read_text(encoding='utf-8', errors='surrogateescape')
        if MARQUE in texte or talon(texte):
            sautes += 1
            continue
        m = re.search(r'</head\s*>', texte, re.I)
        if m:
            texte = texte[:m.start()] + COMPTEUR + texte[m.start():]
        else:
            b = re.search(r'<body[^>]*>', texte, re.I)
            pos = b.end() if b else 0
            texte = texte[:pos] + COMPTEUR + texte[pos:]
        page.write_text(texte, encoding='utf-8', errors='surrogateescape')
        poses += 1
    print(f'Mesure d’audience GoatCounter : {poses} pages, {sautes} laissées telles quelles '
          f'({len(proteges)} sources de montage Webnode protégées).')


if __name__ == '__main__':
    main(sys.argv[1])
