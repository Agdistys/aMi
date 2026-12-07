# -*- coding: utf-8 -*-
"""Rétention permanente des fichiers à empreinte (webnode/single-content/<sha256>.<ext>).

Un bloc déjà collé dans Webnode pointe vers les fichiers à empreinte de la publication
où il a été copié. Ils ne doivent JAMAIS disparaître du site (incident du 06/12/2026 :
Complémentarité blanche sur agdistys.fr après le push d6470c4).

- Tous les fichiers déjà publiés sont gardés dans le dépôt :
  fichiers_depot/webnode/single-content-publies/ ; la construction les remet dans le site.
- Une adresse à empreinte qui n'appartient plus à la publication courante n'est pas
  supprimée : elle devient un ALIAS vers la dernière version (décision de Diane,
  06/12/2026 : « mets les derniers ») — feuille de style courante pour un .css,
  relais (single_content.RELAIS) pour un .js : l'ancien bloc collé monte alors la
  dernière Complémentarité par le point d'entrée stable, sans recoller.
- Construction locale (préparation d'un push) : les nouveaux fichiers produits sont
  ajoutés à ce dossier, pour partir avec le push.
- Construction GitHub Actions : un fichier produit mais absent du dossier fait échouer
  la construction (il disparaîtrait au push suivant).
"""
import hashlib, os, re, shutil, sys
from pathlib import Path

NOM = re.compile(r'[0-9a-f]{64}\.[a-z0-9]+')


sys.path.insert(0, str(Path(__file__).parent))
from single_content import RELAIS


def main(source, site):
    garde = Path(source) / 'fichiers_depot/webnode/single-content-publies'
    cible = Path(site) / 'webnode/single-content'
    garde.mkdir(parents=True, exist_ok=True)
    cible.mkdir(parents=True, exist_ok=True)
    courants = {f.name for f in cible.iterdir() if NOM.fullmatch(f.name)}
    css = [cible / n for n in courants if n.endswith('.css')]
    css_courant = css[0].read_bytes() if len(css) == 1 else None
    remis = alias = 0
    for f in sorted(garde.iterdir()):
        if not NOM.fullmatch(f.name):
            continue
        data = f.read_bytes()
        if hashlib.sha256(data).hexdigest() != f.name.split('.')[0]:
            raise SystemExit(f'Fichier à empreinte altéré : {f.name}')
        d = cible / f.name
        if d.exists():
            if d.read_bytes() != data:
                raise SystemExit(f'Collision d’empreinte : {f.name}')
            continue
        if f.suffix == '.js':
            d.write_text(RELAIS, encoding='ascii'); alias += 1
        elif f.suffix == '.css' and css_courant is not None:
            d.write_bytes(css_courant); alias += 1
        else:
            d.write_bytes(data); remis += 1
    nouveaux = [cible / n for n in sorted(courants) if not (garde / n).exists()]
    if nouveaux and os.environ.get('GITHUB_ACTIONS') == 'true':
        raise SystemExit('Fichiers à empreinte non archivés dans fichiers_depot/webnode/single-content-publies/ '
                         '(ils disparaîtraient au push suivant) : ' + ', '.join(f.name for f in nouveaux[:5]))
    for f in nouveaux:
        shutil.copyfile(f, garde / f.name)
    total = sum(1 for f in garde.iterdir() if NOM.fullmatch(f.name))
    print(f'Fichiers à empreinte Webnode : {alias} anciennes adresses en alias vers la dernière version, {remis} remises telles quelles, {len(nouveaux)} nouveaux archivés, '
          f'{total} conservés en tout.')


def anciennes_adresses(source, site):
    """Adresses citées par des blocs déjà collés dans Webnode : copie du fichier courant."""
    table = Path(source) / 'fichiers_depot/webnode/adresses-anciennes.tsv'
    n = 0
    for ligne in table.read_text(encoding='utf-8').splitlines() if table.is_file() else []:
        if not ligne.strip() or ligne.startswith('#'):
            continue
        ancienne, courante = ligne.split('\t')[:2]
        src, dst = Path(site) / courante, Path(site) / ancienne
        if '..' in ancienne or not src.is_file():
            raise SystemExit(f'Alias d’adresse invalide : {ancienne} → {courante}')
        if not dst.exists():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)
            n += 1
    print(f'Anciennes adresses servies : {n}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
    anciennes_adresses(sys.argv[1], sys.argv[2])
