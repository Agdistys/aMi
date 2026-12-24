# Actualités · RSS de tout le projet Agdistys — V003

Page : https://ami.agdistys.fr/actualites/
Flux stable : https://ami.agdistys.fr/actualites/rss.xml

## Sources et portée

Le sitemap https://www.agdistys.fr/sitemap.xml contient 310 pages au contrôle initial du 24 décembre 2026. **122 sont des billets de blog** ; les autres sont aussi intégrés au répertoire. Le sitemap ne fournit ni `lastmod` ni date de publication.

Trois mécanismes se complètent :

1. **Articles** : pagination complète des listes publiques, avec titres et dates affichées, contrôle de couverture contre toutes les URL `/l/` du sitemap.
2. **Volumes et applications versionnés** : les déploiements GitHub Pages réussis des dépôts publics `Agdistys/aMi` et `Agdistys/applications` déterminent le commit effectivement publié. La collecte lit les routes, les métadonnées et les empreintes des fichiers de ce commit. Elle n’assimile pas un commit non déployé à une nouvelle version. Au départ : 47 éditions de volumes/annexes et 5 applications (Mon Cycle, eXpression Pocket, La Rencontre Sacrée, Agora, Confluence). Les routes alias d’un même fichier donnent une seule édition.
3. **Autres pages Webnode**, y compris les applications non reliées à ce dépôt : les nouveaux liens du sitemap sont détectés à chaque passage. Le contenu principal est relu par lots de 20 pages, priorité aux pages jamais lues puis aux moins récemment lues. Au départ, 13 passages horaires forment un tour complet. La première lecture établit une référence ; une lecture ultérieure peut détecter une différence. Le texte et les adresses des médias et iframes du contenu principal sont inclus ; menus et pieds de page sont exclus. Pour les pages classées Application, le code et les styles de l’outil intégré dans le contenu principal sont aussi comparés. Pour les autres pages, les scripts et styles sont ignorés. Un contenu distant changé derrière une iframe dont l’adresse reste identique n’est donc détecté que s’il possède son propre raccord GitHub.

Le répertoire initial comporte 314 références : les 310 pages du sitemap et quatre accès de volumes supplémentaires. Le flux contient ces références et les événements de modification accumulés ensuite. La page affiche les filtres Articles, Volumes, Applications et Autres Pages. « Volume » couvre aussi les pages du Protocole et ses annexes, pas seulement les 47 éditions raccordées.

## Dates, événements et conservation

- Les billets existants conservent leur GUID et leur date affichée. Sans heure connue, pas de `pubDate` inventé.
- Les éditions déjà disponibles sont marquées **Version disponible**. Leur date, lorsqu’elle existe, provient du nom de fichier de l’édition, sans être présentée comme une date de mise en ligne.
- Les pages déjà existantes sans date sont marquées **Répertoire** et restent sans date. Elles ne deviennent pas artificiellement des nouveautés du jour.
- Une nouveauté ou différence repérée reçoit sa **date de détection**, annoncée comme telle, et un GUID de révision distinct. Revenir à une ancienne version puis rétablir la nouvelle produit deux événements distincts. La date de déploiement est conservée séparément pour les sources GitHub.
- Aucun résumé de fonctionnalité n’est inventé à partir d’une empreinte modifiée. Une annonce choisie dans `annonces.json` peut apporter une explication éditoriale.
- Les empreintes et événements sont conservés dans `state.json` (uniquement métadonnées des sources publiques). Une page absente du sitemap est marquée inactive dans l’état, sans effacer son historique ni affirmer qu’elle a été supprimée.

## Exécution

Le workflow `.github/workflows/rss.yml` est programmé chaque heure à la minute 17. GitHub peut retarder un passage ; les lecteurs RSS ont aussi leur propre fréquence de relève. Le flux ne se met pas à jour instantanément au clic Publier de Webnode.

Les appels au site public sont espacés de dix secondes. La collecte des articles est bornée à 30 pages, chaque réponse à 4 Mo. Le lot tournant de pages est borné à 20 par passage. Le job dispose de 15 minutes. Un échec du sitemap, des listes d’articles ou du raccord des déploiements arrête la génération ; le flux publié reste en place. Une page isolée non lisible conserve son empreinte précédente et son erreur est enregistrée, sans générer de fausse révision.

Le `GITHUB_TOKEN` fourni automatiquement par GitHub Actions sert à lire les métadonnées publiques et aux opérations Git déjà prévues. Aucun nouveau secret ni service payant n’est ajouté. La collecte ne lit aucun dossier utilisateur des applications.

L’état tournant est enregistré même si aucune nouveauté n’est détectée. Un passage planifié ne redéploie Pages que si les sorties `actualites/` changent ; les seules nouvelles dates internes de contrôle n’entraînent pas de redéploiement. Un lancement manuel redéploie aussi sans changement afin de pouvoir reprendre une publication échouée. Un conflit Git concurrent arrête le push, sans forçage.

Comme tout workflow planifié public, vérifier qu’il reste actif après une longue période d’inactivité. Les échecs sont visibles dans GitHub Actions ; aucun mail supplémentaire n’est configuré.

## Formats et tests

`generate.py` produit `actualites/rss.xml`, `index.html`, `articles.json` (billets) et `catalogue.json` (répertoire et révisions). `project.py` gère les sources et l’état. `presentation.html` est le modèle, avec CSS et JavaScript autonomes ; Jost et Cormorant Garamond sont chargés depuis Google Fonts.

```sh
python3 -m unittest discover -s fichiers_depot/rss -p 'test_*.py'
python3 fichiers_depot/rss/generate.py
```

Mode hors ligne :

```sh
python3 fichiers_depot/rss/generate.py --source page-1.html --source page-2.html --sitemap sitemap.xml --sources sources-publiees.json
```

Le fichier de sources figées contient `sources`, `labels`, `receipts` renvoyés par `published_sources()`. Il permet une vérification reproductible sans réseau. Les tests emploient des fixtures synthétiques : aucune fausse mise à jour n’est injectée dans le flux public.

## Présentation et Webnode

Le pictogramme RSS classique porte une étiquette RSS ; ses tracés et son point ont des styles explicites, sans cercle de fond. Les filtres et recherches fonctionnent ensemble. Sans JavaScript, toutes les références sont lisibles.

L’adresse de la page et du flux reste inchangée. Un cadre Webnode déjà collé recharge donc cette version automatiquement. Pour la hauteur automatique, n’accepter que les messages `ami-rss:height` venant de `https://ami.agdistys.fr` **et** de la fenêtre de cet iframe. Le message ne contient que la hauteur du contenu. `clipboard-write` permet la copie de l’adresse quand le navigateur l’autorise ; sinon la sélection manuelle reste disponible.

Références : https://www.rssboard.org/rss-specification · https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule
