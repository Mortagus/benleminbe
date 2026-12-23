---
id: TASK-19
title: Rediriger tout le site vers https://benlemin.be (HTTP et www)
status: To Do
assignee: []
created_date: '2026-12-23T15:39:34Z'
updated_date: '2026-12-23T15:47:48Z'
field_updated_at:
  content: '2026-12-23T15:47:48.372Z'
labels:
  - security
  - private
dependencies: []
references:
  - public/.htaccess
  - config/services.yaml
  - docs/termines/audits/passkey-local-investigation.md
documentation:
  - docs/private/private-passkeys.md
priority: high
type: bug
ordinal: 37000
workflow_history:
  - at: '2026-12-23T15:39:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le site répond à la fois sur `benlemin.be` et sur `www.benlemin.be`, sans redirection (constaté en production le 2026-12-23 : `https://www.benlemin.be/private/login` renvoie 200).

Or, en production, `config/services.yaml` fixe l’origine WebAuthn à `https://benlemin.be`. Une connexion par passkey lancée depuis `www` devrait donc être refusée par le serveur. C’est une déduction faite à partir de la configuration, pas encore reproduite. Le contrôle JavaScript `isRpIdCompatibleWithHostname()` ne prévient pas l’utilisateur, car il accepte les sous-domaines.

La redirection est à privilégier plutôt que d’autoriser `www` comme origine supplémentaire : le site garde une seule adresse canonique.

L’hébergement utilise Apache et le dépôt contient `public/.htaccess`. Reste à vérifier si la redirection doit se faire là ou dans la configuration de l’hébergeur.

Périmètre élargi le 2026-12-23, avec l’accord de Benj : le site répond aussi en HTTP sans rediriger vers HTTPS (constaté en production : `http://benlemin.be/private/login` renvoie 200). L’en-tête HSTS envoyé en HTTPS ne protège qu’un navigateur déjà passé par la version HTTPS. Lors d’une première visite en HTTP, le mot de passe de la zone privée pourrait donc circuler en clair. Les deux redirections se règlent sans doute au même endroit.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Toute URL en https://www.benlemin.be redirige de façon permanente vers la même URL en https://benlemin.be, chemin et paramètres conservés
- [ ] #2 En production, une connexion par passkey démarrée depuis https://www.benlemin.be/private/login aboutit après redirection
- [ ] #3 L’adresse canonique est documentée dans docs/private/private-passkeys.md
- [ ] #4 Toute URL en http://benlemin.be ou http://www.benlemin.be redirige de façon permanente vers la même URL en https://benlemin.be, chemin et paramètres conservés
- [ ] #5 En production, la page de connexion privée n’est jamais servie en HTTP
- [ ] #6 Les redirections aboutissent en un seul saut, sans boucle, et n’affectent ni les URL déjà en https://benlemin.be ni l’environnement local benleminbe.localhost
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checkpoint du 2026-12-23 (tâche cadrée, rien n’est implémenté).

Relevé en production avec curl le 2026-12-23 :
- `https://www.benlemin.be/` : 302 vers `https://www.benlemin.be/fr` (reste sur www)
- `http://www.benlemin.be/` : 302 vers `http://www.benlemin.be/fr`
- `http://benlemin.be/` : 302 vers `http://benlemin.be/fr`
- `https://www.benlemin.be/private/login` et `http://benlemin.be/private/login` : 200
- en HTTPS : serveur Apache, `Strict-Transport-Security: max-age=16000000` (origine de l’en-tête non recherchée)

`public/.htaccess` ne contient aucune règle de domaine ou de protocole.

Décisions de Benj : traiter HTTP et www dans la même tâche ; commencer par TASK-19 avant TASK-20, sans dépendance bloquante.

Point ouvert : redirection dans l’interface de l’hébergeur ou dans `public/.htaccess`. Si c’est dans `.htaccess`, vérifier que la règle reconnaît HTTPS derrière un éventuel proxy (risque de boucle).

Déploiement : réservé à Benj, les critères de production se vérifient ensuite.

Prochaine action : demander à Benj si son hébergeur propose ces redirections (HTTPS forcé et www vers domaine nu), puis choisir où les mettre.
<!-- SECTION:NOTES:END -->
