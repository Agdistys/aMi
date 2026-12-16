# -*- coding: utf-8 -*-
"""Page 404 du site ami.agdistys.fr (décision de Diane, 08/12/2026).

Le dépôt ne garde que les versions choisies pour être publiques. Une ancienne
adresse n'a plus de fichier-talon : GitHub Pages sert alors 404.html, qui renvoie
vers la version actuelle.

1. Table explicite : fichiers_depot/anciennes-adresses.tsv (ancien → actuel).
2. Sinon, par famille : même nom une fois retirés le numéro de version (V…, I…)
   et la date ; on prend la version la plus haute publiée dans le site.
3. Sinon : page « introuvable » avec les liens d'entrée.

Le script lit le site assemblé (volumes_protocole/, annexes/) : la page suit
toujours les versions réellement publiées, sans rien à tenir à la main.
"""
import json, re, sys
from pathlib import Path

DOSSIERS = ('volumes_protocole', 'annexes')
VERSION = re.compile(r'_(?:V|I)\d+(?:\.\d+)?(?=[_.])')
DATE = re.compile(r'_\d{4}-\d{2}-\d{2}(?=[_.])')


def famille(nom):
    return DATE.sub('_', VERSION.sub('_', nom))


def cle_version(nom):
    nums = [tuple(int(x) for x in m.split('.')) for m in re.findall(r'_V(\d+(?:\.\d+)?)(?=[_.])', nom)]
    date = DATE.findall(nom)
    return (max(nums) if nums else (0,), date[-1] if date else '')


def main(source, site):
    source, site = Path(source), Path(site)
    actuels = {}
    for d in DOSSIERS:
        for f in sorted((site / d).glob('*')):
            if f.is_file() and f.suffix in ('.html', '.md'):
                actuels.setdefault(d + '/' + famille(f.name), []).append(f.name)
    familles = {k: k.split('/')[0] + '/' + max(v, key=cle_version) for k, v in actuels.items()}
    table = {}
    for ligne in (source / 'fichiers_depot' / 'anciennes-adresses.tsv').read_text(encoding='utf-8').splitlines():
        if not ligne or ligne.startswith('#'):
            continue
        ancien, actuel = ligne.split('\t')
        if not (site / actuel).is_file():
            print(f'Adresse ancienne sans cible publiée : {ancien} → {actuel}', file=sys.stderr)
            sys.exit(1)
        table[ancien] = actuel
    archives = []
    fa = source / 'fichiers_depot' / 'adresses-archivees.tsv'
    if fa.is_file():
        for ligne in fa.read_text(encoding='utf-8').splitlines():
            if ligne and not ligne.startswith('#'):
                chemin, url = ligne.split('	')
                if (site / chemin).exists():
                    print(f'Adresse archivée encore publiée sur le site : {chemin}', file=sys.stderr)
                    sys.exit(1)
                archives.append([chemin, url])
    gabarit = (source / 'fichiers_depot' / '404.html').read_text(encoding='utf-8')
    donnees = json.dumps({'t': table, 'f': familles, 'x': archives}, ensure_ascii=False, separators=(',', ':'))
    donnees = donnees.replace('</', '<\\/')
    if gabarit.count('/*AMI_ADRESSES*/null') != 1:
        print('404.html : marqueur des adresses absent ou double', file=sys.stderr)
        sys.exit(1)
    (site / '404.html').write_text(gabarit.replace('/*AMI_ADRESSES*/null', donnees), encoding='utf-8')
    print(f'404.html : {len(table)} anciennes adresses, {len(familles)} familles, {len(archives)} adresses archivées')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
