#!/usr/bin/env bash
set -euo pipefail

source_dir=${1:-.}
site_dir=${2:?Indiquer le dossier de sortie du site}
mkdir -p "$site_dir"
# Le sceau est scelle : une seule version permise (fichiers_depot/sceau/).
python3 "$source_dir/fichiers_depot/sceau/verifier_sceau.py" "$source_dir"
cp -R "$source_dir/volumes_protocole" "$source_dir/annexes" "$site_dir/"
cp "$source_dir/index.html" "$source_dir/README.md" "$source_dir/llms.txt" "$site_dir/"
for name in LICENSE.md .nojekyll robots.txt sitemap.xml; do
  cp "$source_dir/fichiers_depot/$name" "$site_dir/$name"
done
for verification in "$source_dir"/fichiers_depot/google*.html; do
  [[ -f "$verification" ]] || continue
  name=${verification##*/}
  if [[ "$name" =~ ^google[0-9a-f]+\.html$ ]] &&
      [[ "$(cat "$verification")" == "google-site-verification: $name" ]]; then
    cp "$verification" "$site_dir/$name"
  else
    printf 'Fichier de validation Search Console inattendu : %s\n' "$name" >&2
    exit 1
  fi
done

# Les pages d’accès survivent aux changements de version.
while IFS=$'\t' read -r slug target; do
  if [[ ! "$slug" =~ ^ami-[a-z0-9]+(-[a-z0-9]+)*$ ||
        ! "$target" =~ ^(volumes_protocole|annexes)/[A-Za-z0-9_.-]+\.html$ ||
        ! -f "$site_dir/$target" ]]; then
    printf 'Route Pages invalide (%s → %s)\n' "$slug" "$target" >&2
    exit 1
  fi
done < "$source_dir/fichiers_depot/routes-webnode.tsv"

python3 "$source_dir/fichiers_depot/prepare_registre.py" "$source_dir" "$site_dir"

# Les montages Webnode suivent la même édition que les routes Pages.
python3 "$source_dir/fichiers_depot/webnode/build_webnode_assets.py" \
  --source "$source_dir" --site "$site_dir" \
  --templates "$source_dir/fichiers_depot/webnode/templates" \
  --annexes "$source_dir/fichiers_depot/webnode/routes-annexes.json" \
  --annex-template "$source_dir/fichiers_depot/webnode/annex.html" \
  --annex-shell "$source_dir/fichiers_depot/webnode/annex-shell.js" \
  --bootstrap "$source_dir/fichiers_depot/webnode/bootstrap.html"

# Liens directs : liste toujours à jour des adresses stables et des versions publiées.
python3 "$source_dir/fichiers_depot/liens_directs.py" "$source_dir" "$site_dir"

# Fichiers à empreinte déjà publiés (blocs Webnode collés) : jamais retirés.
python3 "$source_dir/fichiers_depot/webnode/retention_single_content.py" "$source_dir" "$site_dir"

# Page 404 : les anciennes adresses renvoient vers la version actuelle (aucun talon dans le dépôt).
python3 "$source_dir/fichiers_depot/page_404.py" "$source_dir" "$site_dir"

# Flux RSS et page d’abonnement : seules les sorties publiques sont copiées.
mkdir -p "$site_dir/actualites"
cp "$source_dir/actualites/rss.xml" "$source_dir/actualites/index.html" "$source_dir/actualites/articles.json" "$source_dir/actualites/catalogue.json" "$site_dir/actualites/"

# Mesure d’audience GoatCounter, sans cookie : un seul point d’injection, en dernier.
python3 "$source_dir/fichiers_depot/mesure_audience.py" "$site_dir"
