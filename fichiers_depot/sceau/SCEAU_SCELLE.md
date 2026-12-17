# ⚜️ Le sceau aMi · scellé le 17/12/2026

**Source :** `Pied_aMi_V2_Diane_source.svg`, le SVG dessiné par Diane (23/11/2026, sha 9bd67836d35a), conservé tel quel.

**Version publiée :** `pied_V5_0.svg`. C'est la source de Diane, avec seulement :
- les 3 retouches qu'elle a demandées le 05/12 : « re » décalé, « Le Désir de » sur une ligne, « Se réUnir » à un seul espace ;
- le fond retiré.

Le texte n'est **pas vectorisé** : ses polices font le dessin (Charter, Baskerville, Georgia, Apple Color Emoji).

**Bloc à coller :** `pied_V5_0_fragment.html`. Le SVG y est servi en image, donc aucune feuille de style de page ne peut le déformer. Les liens sont des zones transparentes posées dessus.

**La règle :** `verifier_sceau.py` tourne à chaque publication. Une page qui porte un autre sceau fait échouer la publication.

**Pour changer le sceau :** seule Diane fournit un nouveau SVG. On remplace la source, on régénère avec `build_pied_v5_0.py`, et on met à jour ce fichier.

**Historique :** les versions V3 à V4.1 (04 et 05/12) vectorisaient le texte avec des polices de remplacement :
- Charter Bold au lieu de Charter Black ;
- Times au lieu de Baskerville ;
- les emojis Noto au lieu d'Apple.

C'est ce qui les rendait « moins sharp ».
