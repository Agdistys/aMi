# Flux RSS Agdistys

Source publique : https://www.agdistys.fr/articles/

Flux : https://ami.agdistys.fr/actualites/rss.xml

Page d’abonnement : https://ami.agdistys.fr/actualites/

Le générateur lit le plan public du site puis toutes les pages de la liste des articles, en suivant les liens « Anciens articles », sans connexion ni cookie. Les doublons sont réunis par URL ; chaque article du plan du site doit être retrouvé. Un intervalle de dix secondes entre requêtes respecte le délai annoncé par robots.txt. La collecte est bornée à 30 pages ; au-delà, elle échoue avant écriture pour demander une vérification. Il reprend les titres, liens et dates affichées, sans les articles intégraux. Les GUID sont les URL des articles ; corriger un titre ne crée pas une nouvelle entrée. Un changement d’adresse, en revanche, demande de traiter la continuité éditoriale.

Les articles sont classés par date décroissante. La source ne donnant pas l’heure, `pubDate` reste absent : la date affichée figure dans la description et dans la page d’abonnement. Certains lecteurs afficheront donc leur date de découverte. La liste couvre les billets publics trouvés dans les archives et recoupés avec les URL /l/ du plan du site. Les pages de volumes et d’applications ne sont pas assimilées à des billets. Les brouillons et pages non publiques ne sont pas accessibles à ce relevé.

## Actualisation

`.github/workflows/rss.yml` est programmé chaque heure à la minute 17 (GitHub peut retarder un lancement ; ce n’est pas une synchronisation instantanée). Il peut aussi être lancé depuis Actions → Actualiser le flux RSS → Run workflow.

Les tests précèdent la lecture de Webnode. Une panne, une extraction vide, une date invalide, une boucle de pagination, un article du plan du site manquant ou une baisse de plus de 20 % du nombre d’articles arrête le travail avant écriture. Le flux déjà publié reste accessible. Les changements de structure doivent être examinés, pas contournés en supprimant le contrôle.

Les sorties sont enregistrées dans Git uniquement si elles changent. Une exécution planifiée ne demande un déploiement Pages que si les sorties ont changé. Une exécution manuelle le demande même sans changement, pour pouvoir reprendre un précédent déploiement échoué. Les droits `contents: write` servent à cette sauvegarde et `actions: write` au lancement du workflow Pages. Aucun nouveau secret n’est nécessaire. La publication utilise le workflow Pages existant ; aucune boucle automatique, car ce dernier ne lance pas RSS.

Un conflit concurrent arrête le push, sans écrasement forcé. Les erreurs sont visibles dans GitHub Actions. Aucun mail ni alerte externe supplémentaire n’a été configuré. Comme tout workflow planifié public, il faut vérifier qu’il reste actif si le dépôt demeure longtemps sans activité.

## Annonces choisies

`annonces.json` est initialement vide. Pour annoncer une mise à jour importante d’application ou de volume, ajouter une entrée puis lancer le workflow RSS :

```json
[
  {
    "id": "nom-unique-de-cette-annonce",
    "date": "2026-12-24",
    "title": "Titre choisi par Diane",
    "url": "https://www.agdistys.fr/",
    "description": "Présentation courte et factuelle de la nouveauté."
  }
]
```

Cet exemple n’est pas une annonce publiée. Conserver l’identifiant d’une annonce lors d’une correction. Une nouvelle annonce prend un nouvel identifiant. Seules les destinations publiques Agdistys sont acceptées ; les URL privées et paramètres sont exclus.

## Contrôle local

```sh
python3 -m unittest discover -s fichiers_depot/rss -p 'test_*.py'
python3 fichiers_depot/rss/generate.py --source page-1.html --source page-2.html --sitemap sitemap.xml
```

Sans `--source`, la commande collecte les sources publiques. En mode hors ligne, répéter `--source` pour les pages sauvegardées ; `--sitemap` est obligatoire pour contrôler la couverture. Bibliothèque standard Python uniquement. Les sorties publiques sont `actualites/rss.xml`, `actualites/index.html` et `actualites/articles.json`. L’assemblage Pages copie uniquement ces trois fichiers.

Spécification : https://www.rssboard.org/rss-specification

Déclenchement Pages depuis GITHUB_TOKEN : https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow

## Présentation et incrustation

`presentation.html` est le modèle de la page : couleurs sombres, ambre, Cormorant Garamond et Jost, chapitres repliables, recherche par titre et affichage progressif. Les deux polices sont chargées depuis Google Fonts ; aucun compte ni suivi supplémentaire n’est ajouté par ce modèle. Les articles restent lisibles sans JavaScript. Le champ d’adresse permet une copie manuelle si le presse-papiers est indisponible.

Pour une incrustation Webnode, écouter uniquement les messages `ami-rss:height` venant de `https://ami.agdistys.fr` et de la fenêtre de cet iframe. Le message ne contient que la hauteur du contenu. L’iframe peut autoriser `clipboard-write` et doit posséder un titre accessible. Les liens d’articles ouvrent une nouvelle page.
