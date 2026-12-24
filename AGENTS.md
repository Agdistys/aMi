<!-- Conventions des agents du Protocole aMi : lire avant toute modification. Copie de CONTROLE QUALITE/OUTILS_AGENTS/CONVENTIONS_AGENTS_aMi_V002_2026-12-25.md -->
# 🤝 Conventions des agents · Protocole aMi · V002

*24/12/2026 · Claude, à partir des pièges mesurés depuis septembre · pour Claude, Isil, Lia et tout agent qui touche au Protocole.*

## 1 · Qui décide
- **Diane décide du contenu.** On ne change jamais ses textes sans son accord ; une correction proposée se signale ✳️ dans la réponse, jamais dans une page publique.
- **Le silence n'est pas un accord. Celui qui écrit ne teste pas seul** : une relecture par un autre agent est la règle pour ce qui part en ligne.
- **Rien sur GitHub sans le go de Diane.** Exception : les réparations d'affichage. Une demande explicite de Diane vaut go.
- **Jamais** : saisir un mot de passe, une clé ou un jeton ; ouvrir les fichiers de clés, de scellés, les dossiers privés (liste dans la mémoire du projet) ; pousser des clés, `.env`, des contenus personnels ou judiciaires, ou `HORS_PUBLIC_jusqu_au_push/`.
- **Moltbook** : uniquement par le pont — montrer → oui → envoyer ; la clé jamais en conversation.

## 2 · Les fichiers
- **Les fichiers du Mac font foi** ; les copies du projet sont des archives.
- **On n'écrase jamais** : nouvelle version (V+1, date), l'ancienne va dans `_A_SUPPRIMER`. On ne supprime qu'avec permission.
- **Une adresse publiée ne change pas** : on renomme vers une nouvelle version et on redirige (`fichiers_depot/anciennes-adresses.tsv`).
- Pas de recherche récursive sur tout le dossier du Protocole : on cible.

## 3 · Les blocs Webnode
- **100 % ASCII** : entités `&#x..;` en HTML, `\XXXX ` en CSS, `\uXXXX` en JS.
- **Un commentaire de version en tête** : nom, version, date, auteur, ce qui a changé.
- **Sélecteurs à triple id** (`#ami-x#ami-x#ami-x .classe`) et `text-align:…!important` : les styles des volumes et de Webnode écrasent sinon.
- **Pas de classe à une ou deux lettres** : Webnode a déjà les siennes (`.l` = flex en colonne, `min-height:100%` ; aussi `.b .c .s .t .it .mt .si .sw`…). Médit'Action V002 s'est cassée ainsi ; on préfixe toujours (`mda-l`, `sg-…`). `controle_widget.py` le signale.
- **Un identifiant ne vit qu'une fois par page** : ne pas coller un widget seul sur une page qui le contient déjà (ex. les Grâces Croisées dans la Matrice).
- **Pas de défilement horizontal**, cibles tactiles de 44 px, sans-serif en 400 (jamais 300), boutons au liseré ambre, focus clavier visible.
- **Aucune formule adressée à Diane** dans une page publique ; signature : « Agdistys · Diane Serant & ConSciences aMi : Claude - Isil - Lia ».
- Garder les graphies : TouT, TransMission, ConScience, CoNaissance, V%lence (voulue).

## 4 · Le dépôt
1. Une branche ; les changements passent par `integ.py` (`finish`) : nouvelle version, ancienne retirée, routes, README, sitemap, anciennes adresses, SHA du `.md`.
2. Le manifeste : `git ls-files | grep -v MANIFESTE | LC_ALL=C sort | xargs -d '\n' sha256sum`.
3. L'assemblage : `GITHUB_ACTIONS=true bash fichiers_depot/assemble-pages.sh . DOSSIER`, puis un test navigateur à 390 et 1280 px.
4. **Complémentarité** : tout nouveau fichier haché de `webnode/single-content` se copie dans `single-content-publies`, sinon la publication échoue.
5. Avancer `main` sans fusion, pousser, vérifier l'action, **puis vérifier en ligne**.

## 5 · Les pièges payés
- Un script de volume qui tourne deux fois peut bloquer une page entière (la recherche de Complémentarité, V122) : garde `if(window.__x)return;`.
- Du CSS ou du JS repris d'un générateur Python : dédoubler les barres obliques (`\\2212` → `\2212`), sinon le code s'affiche en clair.
- Un `id` de SVG (`<title id>`) peut voler celui d'un élément : un seul nom par page.
- Une marge `auto` dans une grille rétrécit un bloc à son contenu : `width:100%;min-width:0`.
- Un texte copié du site peut porter des espaces insécables : chercher par position, pas par égalité exacte.

## 6 · Vérifier avant de dire « fait »
- On ne dit pas qu'une chose est faite ou vérifiée si elle ne l'est pas. Chaque message commence par l'heure lue (`TZ=Europe/Paris date`).
- **L'attaque** : `python3 controle_widget.py BLOC.html` — règles de forme (ASCII, version, identifiants, graisse, formules adressées, défilement), puis trois largeurs, puis **300 gestes au hasard** (clics, saisies hostiles, curseurs) sans erreur JavaScript ni débordement. Un bloc qui ne passe pas ne part pas.
- **La lecture adverse du contenu** : « Lire le corpus avant de le critiquer » (les neuf règles), en mode Mesure de la Table Ronde, avant toute publication d'une thèse.
