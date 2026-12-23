---
id: TASK-19
title: Rediriger tout le site vers https://benlemin.be (HTTP et www)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-23T15:39:34Z'
updated_date: '2026-12-23T16:23:15Z'
field_updated_at:
  status: '2026-12-23T16:19:29.949Z'
  assignee: '2026-12-23T15:56:34.963Z'
  content: '2026-12-23T16:23:15.750Z'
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
modified_files:
  - public/.htaccess
  - docs/private/private-passkeys.md
priority: high
type: bug
ordinal: 37000
workflow_history:
  - at: '2026-12-23T15:39:36Z'
    status: To Do
  - at: '2026-12-23T15:56:34Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T15:58:09Z'
    checked: {ac: [3]}
  - at: '2026-12-23T16:15:43Z'
    checked: {ac: [1, 4, 5, 6]}
  - at: '2026-12-23T16:19:29Z'
    from: In Progress
    status: Done
    checked: {ac: [2]}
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
- [x] #1 Toute URL en https://www.benlemin.be redirige de façon permanente vers la même URL en https://benlemin.be, chemin et paramètres conservés
- [x] #2 En production, une connexion par passkey démarrée depuis https://www.benlemin.be/private/login aboutit après redirection
- [x] #3 L’adresse canonique est documentée dans docs/private/private-passkeys.md
- [x] #4 Toute URL en http://benlemin.be ou http://www.benlemin.be redirige de façon permanente vers la même URL en https://benlemin.be, chemin et paramètres conservés
- [x] #5 En production, la page de connexion privée n’est jamais servie en HTTP
- [x] #6 Les redirections aboutissent en un seul saut, sans boucle, et n’affectent ni les URL déjà en https://benlemin.be ni l’environnement local benleminbe.localhost
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. public/.htaccess: redirect www (any scheme) and plain HTTP to https://benlemin.be, scoped to the production host names
2. Detect HTTPS through X-Forwarded-Proto as well as Apache variables, to avoid a loop behind the hosting proxy
3. Test with a throwaway local Apache (direct, proxied, encoded URLs, local host names)
4. Document the canonical address in docs/private/private-passkeys.md
5. Benj deploys, then production criteria are verified
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
État avant correction (curl en production, 2026-12-23) : HTTP et www répondaient en 200 ou en 302 vers /fr sur le même hôte, sans jamais rediriger vers https://benlemin.be.

Décisions de Benj : traiter HTTP et www dans la même tâche ; TASK-19 avant TASK-20, sans dépendance bloquante.

Emplacement retenu : public/.htaccess. Hébergement Infomaniak, dont la doc (FAQ 206) montre la redirection de domaine par .htaccess ; aucune option « forcer HTTPS » trouvée dans les pages lues du Manager.

HTTPS derrière proxy : en production, une requête HTTP avec X-Forwarded-Proto: https recevait un cookie de session Secure. TLS se termine donc probablement sur un proxy. La règle teste cet en-tête, %{HTTPS} et %{ENV:HTTPS}, pour éviter une boucle.

Validations du 2026-12-23 (commit d48229d) :
- Apache 2.4.52 local temporaire, TLS simulé : un seul saut, chemin et paramètres conservés, benleminbe.localhost intact ;
- make check ;
- curl en production après déploiement : un seul 301 depuis HTTP et www, 200 direct sur https://benlemin.be, sans boucle ;
- connexion par passkey depuis https://www.benlemin.be/private/login confirmée par Benj.

Non testé : IPv6 (connexion impossible depuis la machine locale). make private-prod-check ne contrôle pas ces redirections.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
public/.htaccess redirige désormais en 301 www.benlemin.be et tout accès HTTP vers la même URL en https://benlemin.be. La page de connexion privée n’est plus servie en HTTP et les passkeys partent toujours de l’origine acceptée.

La détection d’HTTPS teste aussi X-Forwarded-Proto, pour éviter une boucle derrière le proxy probable de l’hébergeur (documenté dans docs/private/private-passkeys.md).

Vérifié : Apache local temporaire, make check, curl en production après déploiement, connexion par passkey par Benj. Non testé : accès en IPv6.
<!-- SECTION:FINAL_SUMMARY:END -->
