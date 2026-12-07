---
id: TASK-15
title: Corriger les erreurs de MusicWebTest à la connexion
status: To Do
assignee: []
created_date: '2026-12-07 14:46'
labels:
  - tests
  - private
dependencies: []
references:
  - tests/Functional/Private/MusicWebTestCase.php
  - tests/Functional/Private/PrivateSecurityWebTestCase.php
  - templates/private/login.html.twig
priority: low
type: bug
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
9 des 10 tests de `tests/Functional/Private/MusicWebTest.php` échouent avec `LogicException: The selected node does not have a form ancestor` (`MusicWebTestCase::createAuthenticatedClient()`, ligne 40). Constaté le 2026-12-07 pendant TASK-1.1, reproduit à l'identique sur `main` sans les changements de cette tâche : le problème est antérieur.

Cause probable (à confirmer) : `$crawler->selectButton('Se connecter')` sélectionne aussi le bouton « Se connecter avec une passkey » de `templates/private/login.html.twig`, qui n'est pas dans un formulaire. `WorkoutPrototypeWebTest` et `PrivateSecurityWebTestCase` restreignent la recherche avec `filter('form.private-form')` et passent. `NetworkWebTestCase` utilise un helper similaire à vérifier.

Pistes : aligner le helper de connexion sur celui des tests qui passent, voire partager ce helper entre les classes de test de la zone privée si ça reste simple.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Les tests de MusicWebTest passent avec la base de test locale (make test_php).
- [ ] #2 Les helpers de connexion des tests de la zone privée ciblent le formulaire de login classique sans ambiguïté avec le bouton passkey.
- [ ] #3 La suite PHPUnit complète passe sans erreur.
<!-- AC:END -->
