---
id: TASK-16
title: Appliquer les mises à jour de sécurité des dépendances Composer
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07 14:46'
updated_date: '2026-12-07 15:16'
labels:
  - security
  - dependencies
dependencies: []
references:
  - composer.json
  - composer.lock
  - docs/private/private-security-recommendations.md
modified_files:
  - composer.lock
  - symfony.lock
  - config/reference.php
  - .gitignore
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
- [x] #1 composer audit ne signale plus d'alerte, ou chaque alerte restante est justifiée (pas de version corrigée, faux positif, composant non utilisé en production).
- [x] #2 Les mises à jour qui demandent un changement de contrainte majeure sont identifiées et validées par Benj avant application.
- [x] #3 make check et la suite PHPUnit passent après les mises à jour.
- [x] #4 La connexion à la zone privée (passkey et login classique) est vérifiée après la mise à jour des paquets WebAuthn.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. `composer update` complet dans les contraintes existantes (dry-run : aucune modification de composer.json requise ; Symfony 8.1 -> 8.2 mineure, webauthn 5.3.18, cose-lib 4.9, pki-framework 1.6.4, cbor-php 3.5, twig 3.31.1).
2. Majeures transitives tirées par les dépendances (pas de contrainte directe) : doctrine/collections 2 -> 3, brick/math 0.18 -> 1.0. Le code n'utilise que ArrayCollection/Collection.
3. composer audit, make check, make test_php.
4. Vérification manuelle de la connexion privée (passkey + login classique) par Benj.
5. Majeures disponibles non appliquées (hors périmètre sécurité) : doctrine-migrations-bundle 4, phpunit 13 -> à signaler à Benj.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-07 : `composer update` appliqué dans les contraintes existantes (composer.json inchangé). `composer audit` : aucune alerte. `make check` OK (384 tests Vitest), `make test_php` OK (151 tests, 1361 assertions, PHPUnit 11.5.58).

Effet de bord : Flex a installé la recette symfony/security-csrf 8.2 (`config/packages/csrf_protection.yaml`, entrée dans symfony.lock) qui passe les tokens CSRF `authenticate`/`logout`/`switch_user` en mode stateless (contrôle Origin/Referer au lieu du token en session). Décision à prendre par Benj : garder ou retirer.

En attente : vérification manuelle de la connexion privée (passkey + login classique) par Benj.

Recette security-csrf 8.2 : ajoutée upstream le 2026-10-27 (symfony/recipes #1554, split de la config CSRF stateless de la recette symfony/form 7.2 ; #1553 ajoute switch_user). Nouveau défaut pour les nouveaux projets, sans lien avec les correctifs. Décision Benj : fichier `config/packages/csrf_protection.yaml` retiré ; entrée conservée dans symfony.lock pour que Flex ne la réinstalle pas. CSRF reste en mode session (stateless_token_ids vide).

Après retrait : make check OK, make test_php OK (151 tests), composer audit sans alerte. Benj a vérifié la connexion par passkey en local. Le login classique est couvert par les tests fonctionnels (PrivateSecurityWebTest).

Aucun changement de contrainte dans composer.json : AC #2 sans objet. Symfony 8.2 régénère `config/reference.php` (suivi dans git) et crée `config/schema.json` (664 Ko, auto-généré) : choix commit/ignore à valider par Benj.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
`composer update` dans les contraintes existantes (composer.json inchangé) : Symfony 8.1 -> 8.2, twig 3.31.1, web-auth/webauthn-framework 5.3.18, cose-lib 4.9, pki-framework 1.6.4, cbor-php 3.5 ; majeures transitives doctrine/collections 3 et brick/math 1.0. `composer audit` : 105 alertes -> 0.

La recette Flex symfony/security-csrf 8.2 (CSRF stateless pour authenticate/logout) a été retirée sur décision de Benj : le CSRF reste en mode session ; l'entrée symfony.lock est conservée pour éviter sa réinstallation. `config/reference.php` régénéré et commité ; `config/schema.json` (auto-généré par Symfony 8.2) ajouté au .gitignore.

Vérifié : make check, make test_php (151 tests), connexion passkey et login classique + logout testés manuellement en local par Benj. Une erreur CSRF au logout venait d'une page affichée avant le retrait de la recette ; résolue en rechargeant la page.

Non appliqué (hors périmètre sécurité) : doctrine-migrations-bundle 4, phpunit 13.
<!-- SECTION:FINAL_SUMMARY:END -->
