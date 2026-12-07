---
id: TASK-15
title: Corriger les erreurs de MusicWebTest à la connexion
status: Done
assignee: []
created_date: '2026-12-07 14:46'
updated_date: '2026-12-07 14:56'
labels:
  - tests
  - private
dependencies: []
references:
  - tests/Functional/Private/MusicWebTestCase.php
  - tests/Functional/Private/PrivateSecurityWebTestCase.php
  - templates/private/login.html.twig
modified_files:
  - tests/Functional/Private/MusicWebTestCase.php
  - tests/Functional/Private/MusicWebTest.php
  - templates/private/music/import.html.twig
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
- [x] #1 Les tests de MusicWebTest passent avec la base de test locale (make test_php).
- [x] #2 Les helpers de connexion des tests de la zone privée ciblent le formulaire de login classique sans ambiguïté avec le bouton passkey.
- [x] #3 La suite PHPUnit complète passe sans erreur.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Local environment (2026-12-07): `make db-check` says "db service is not running" and `docker compose up -d db` fails with a container name conflict, yet the `benleminbe-db` container is up and healthy. Cause: Docker Compose loads the project through a symlink and names it `benlem`, so it does not find the existing container. Do not remove the container: PHPUnit reaches the database anyway (`docker ps --filter name=benleminbe-db` to check). Reproduce with `./vendor/bin/phpunit --configuration phpunit.xml.dist tests/Functional/Private/MusicWebTest.php`.

Cause confirmed: `selectButton('Se connecter')` matches by text and also picks the passkey button, which sits outside any form. `MusicWebTestCase` now filters on `form.private-form` like `PrivateSecurityWebTestCase` and `WorkoutPrototypeWebTest`. `NetworkWebTestCase` targets `form[action="/private/login"]`, which is already unambiguous, so the helpers were not merged (kept the fix minimal).

The login error hid three wrong assertions that already failed at a549a5c (checked in a temporary worktree, before the passkey commit cd51caf). The code follows the spec, so the test expectations were fixed:
- Alpha Artist has 3 listens in the fixture (`msPlayed = 0` is a valid listen per the spec, plus one in `StreamingHistory_music_1.json`), so 4 after the second import, not 3; First Light: 3, not 2.
- `'1 fichier'` meant the ignored podcast file, but the template renders "Podcasts ignorés 1": assert that and the podcast file name.
- The dashboard never renders album names; "Sunrise Sessions" is already covered by the tracks listing test, so the dashboard assertion was removed.

Also fixed the plural typo "fichiers musicalaux" on the import summary (now "fichier musical" / "fichiers musicaux"). The import tests assert both full labels: "2 fichiers musicaux" (first import) and "1 fichier musical" (second import). The plural assertion failed before the template fix.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Fixed the MusicWebTest login helper: it now targets the classic login form (`form.private-form`) instead of matching the passkey button by text. This revealed three assertions that had been wrong since a549a5c (listening counts ignoring `StreamingHistory_music_1.json` and 0 ms listens, a '1 fichier' text the template never renders, an album name the dashboard never shows); the expectations were aligned with the spec and the existing UI. Also fixed the "fichiers musicalaux" plural typo on the Spotify import summary, covered by the import tests.

Verified: MusicWebTest 10/10, `make test_php` 151 tests OK, `make check` OK.
<!-- SECTION:FINAL_SUMMARY:END -->
