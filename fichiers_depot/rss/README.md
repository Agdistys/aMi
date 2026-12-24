# Flux RSS Agdistys

Source publique : https://www.agdistys.fr/articles/

Flux : https://ami.agdistys.fr/actualites/rss.xml

Page d’abonnement : https://ami.agdistys.fr/actualites/

Le générateur lit une seule page publique, sans connexion ni cookie. Il reprend les titres, liens et dates affichées, sans les articles intégraux. Les GUID sont les URL des articles ; corriger un titre ne crée pas une nouvelle entrée. Un changement d’adresse, en revanche, demande de traiter la continuité éditoriale.

Les articles sont classés par date décroissante. La source ne donnant pas l’heure, `pubDate` reste absent : la date affichée figure dans la description et dans la page d’abonnement. Certains lecteurs afficheront donc leur date de découverte. La liste reflète les articles présents dans la page source, ce n’est pas une archive exhaustive du site.

## Actualisation

`.github/workflows/rss.yml` s’exécute chaque jour à 07:17 UTC (08:17 à Paris en hiver, 09:17 en été ; GitHub peut retarder un lancement). Il peut aussi être lancé depuis Actions → Actualiser le flux RSS → Run workflow.

Les tests précèdent la lecture de Webnode. Une panne, une extraction vide, une date invalide ou une baisse de plus de 20 % du nombre d’articles arrête le travail avant écriture. Le flux déjà publié reste accessible. Les changements de structure doivent être examinés, pas contournés en supprimant le contrôle.

Les sorties sont enregistrées dans Git uniquement si elles changent. Le workflow demande ensuite un déploiement Pages, y compris sans changement pour pouvoir reprendre un précédent déploiement échoué. Les droits `contents: write` servent à cette sauvegarde et `actions: write` au lancement du workflow Pages. Aucun nouveau secret n’est nécessaire. La publication utilise le workflow Pages existant ; aucune boucle automatique, car ce dernier ne lance pas RSS.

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
python3 fichiers_depot/rss/generate.py --source chemin/vers/articles-publics.html
```

Sans `--source`, la commande demande la page publique. Bibliothèque standard Python uniquement. Les sorties publiques sont `actualites/rss.xml`, `actualites/index.html` et `actualites/articles.json`. L’assemblage Pages copie uniquement ces trois fichiers.

Spécification : https://www.rssboard.org/rss-specification

Déclenchement Pages depuis GITHUB_TOKEN : https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow
