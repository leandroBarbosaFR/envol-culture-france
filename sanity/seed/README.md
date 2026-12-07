# Seed — page « Tarifs & Horaires »

`tarifs-horaires.ndjson` crée le document `tarifsHorairesPage` avec les deux
tableaux pré-remplis (17 lignes de tarifs, 25 créneaux), repris des fiches
activité et de l'ancien site. Import effectué le 2026-08-20 sur `production`. Pour ré-importer (écrase le document) :

```sh
cd sanity
nvm use
npx sanity dataset import seed/tarifs-horaires.ndjson --dataset production --replace
```

Le compte utilisé doit être membre du projet `yrndrbta` (rôle Éditeur ou
Administrateur). Le dossier peut être supprimé après l'import.

## `site-contact.ndjson` — Coordonnées

Crée le document `siteContact` (adresse, téléphone, e-mail) utilisé par le pied
de page, la page Contact et l'accueil. Importé le 2026-08-21. Ré-import :

```sh
npx sanity dataset import seed/site-contact.ndjson --dataset production --replace
```

## `legal-pages.ndjson` — Mentions légales & Politique de confidentialité

Crée les deux documents `legalPage` (`mentionsLegales`, `politiqueConfidentialite`)
avec un texte de départ en français (à faire valider ; RNA/SIRET à compléter).
Importé le 2026-08-21. Ré-import (écrase le texte édité dans le Studio !) :

```sh
npx sanity dataset import seed/legal-pages.ndjson --dataset production --replace
```

## `cookie-banner.ndjson` — Bandeau cookies

Crée le document `cookieBanner` (textes et boutons du bandeau). Importé le 2026-08-21.

## `guides/` — Guides d'utilisation (/guide)

Dossier d'import (`data.ndjson` + `files/`) qui crée :

- `guidePage` : en-tête de l'index /guide et bloc « Une question ? » ;
- `guide-parents` (/guide/parents) et `guide-professeurs` (/guide/professeurs) :
  texte repris des PDF « Guide Utilisateur » et « Guide Professeur », avec le
  PDF joint (bouton « Télécharger le PDF »).

Le guide Administrateur n'est volontairement pas publié sur le site public.

Import (à faire une fois la branche `feat/guide` mergée, ou avant : l'import ne
dépend pas du schéma déployé) :

```sh
cd sanity
nvm use
npx sanity dataset import seed/guides/data.ndjson --dataset production
```

Ajouter `--replace` pour ré-importer (écrase les textes modifiés dans le Studio !).
