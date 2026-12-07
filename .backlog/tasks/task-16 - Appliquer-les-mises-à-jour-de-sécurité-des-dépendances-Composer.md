---
id: TASK-16
title: Appliquer les mises à jour de sécurité des dépendances Composer
status: To Do
assignee: []
created_date: '2026-12-07 14:46'
labels:
  - security
  - dependencies
dependencies: []
references:
  - composer.json
  - composer.lock
  - docs/private/private-security-recommendations.md
priority: high
type: chore
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`composer audit` (2026-12-07) signale 105 alertes de sécurité sur 18 paquets. `npm audit --omit=dev` ne signale rien.

Répartition :
- WebAuthn/passkeys (zone privée) : `spomky-labs/pki-framework` (38), `web-auth/webauthn-framework` (15), `spomky-labs/cbor-php` (4), `web-auth/cose-lib` (3).
- Symfony : `http-client` (6, dont 1 high), `http-foundation` (6, dont 1 high), `serializer` (5, dont 1 high), `security-http` (3, dont 1 high), `yaml` (2, dont 1 high), `framework-bundle` (4), `routing` (3), `http-kernel` (2), `config`, `doctrine-bridge`, `filesystem`, `security-core`, `validator` (1 chacun).
- `twig/twig` (9).
La plupart des alertes n'ont pas de sévérité renseignée.

Objectif : mettre à jour vers des versions corrigées dans les contraintes existantes (`composer update` ciblé), puis évaluer ce qui demande un changement de contrainte majeure. La zone privée (connexion par passkey) est la partie la plus exposée.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 composer audit ne signale plus d'alerte, ou chaque alerte restante est justifiée (pas de version corrigée, faux positif, composant non utilisé en production).
- [ ] #2 Les mises à jour qui demandent un changement de contrainte majeure sont identifiées et validées par Benj avant application.
- [ ] #3 make check et la suite PHPUnit passent après les mises à jour.
- [ ] #4 La connexion à la zone privée (passkey et login classique) est vérifiée après la mise à jour des paquets WebAuthn.
<!-- AC:END -->
