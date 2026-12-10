# Timeouts Intermittents Des Tests Vitest

Note de clôture de l'investigation (tâche Backlog.md TASK-4). Statut au 2026-12-10 : cause identifiée et traitée, contournement global retiré.

## Symptôme

Des tests JS sans lien entre eux (DnD, Simon, boids, paysage) échouaient de façon intermittente avec `Test timed out in …ms`, ce qui bloquait le hook pre-commit (`make check`). Plusieurs étaient purement synchrones, et Vitest leur attribuait une durée courte (par exemple 1146 ms) tout en les déclarant expirés à 20 000 ms.

Le 2026-11-07, un contournement avait été posé : `testTimeout: 20000` dans `vitest.config.mjs`. Il a réduit la fréquence des échecs sans les supprimer (deux échecs sur trois `make check` le 2026-12-09).

## Cause

Deux éléments combinés :

1. **Vitest 3.2.6 mesure le timeout d'un test synchrone avec l'horloge murale.** Dans `@vitest/runner`, la durée affichée vient de `performance.now()` (monotone), mais pour un test qui rend la main de façon synchrone, le dépassement est vérifié avec `Date.now() - startTime >= timeout` (voir l'issue vitest #2920). Un saut de l'horloge murale pendant un test le fait échouer, même s'il a duré quelques millisecondes.
2. **L'horloge murale de WSL2 sautait de ±26 s toutes les 5 à 15 s.** Deux sources de temps se la disputaient : `systemd-timesyncd` dans WSL (NTP `ntp.ubuntu.com`, qui calculait un décalage erroné de -26,37 s) et le pilote Hyper-V `hv_utils` (synchronisation sur l'hôte Windows). L'horloge de Windows, elle, était juste (`w32tm /stripchart` : écart d'environ 0,01 s).

Preuves : un script comparant `Date.now()` et `performance.now()` toutes les 50 ms a relevé des sauts de +25,9 s puis -26,4 s, en boucle. Un saut de 26 s dépasse aussi la limite de 20 s, d'où les échecs qui persistaient malgré le contournement. La charge CPU n'était pas la cause : elle allongeait seulement la fenêtre d'exposition.

La raison pour laquelle `systemd-timesyncd` calculait un mauvais décalage n'est pas établie (hypothèse : NTP à travers le NAT de WSL). Elle n'a plus d'importance une fois que seul `hv_utils` règle l'horloge.

## Correction

- **Système** (2026-12-09, `sudo`) : `systemctl disable --now systemd-timesyncd` dans WSL. Vérification : aucun saut de plus de 200 ms en 150 s de mesure, et l'horloge WSL alignée sur Windows à 20 ms près. À refaire en cas de réinstallation de la distribution WSL.
- **Configuration Vitest** : `testTimeout: 20000` retiré de `vitest.config.mjs`. Le timeout par défaut de 5 s s'applique de nouveau à tous les tests.
- **Tests de simulation réellement lents** : un timeout explicite de 30 s, passé en troisième argument de `test` / `test.each`, avec un commentaire qui donne la durée mesurée :
  - `flocking.test.js`, nuée parmi les arbres (environ 9 s à 500 boids au repos) ;
  - `flocking.test.js`, nuée qui suit le dortoir en 3D (jusqu'à 3,6 s) ;
  - `avoidance.test.js`, nuée parmi les obstacles (environ 2,7 s) ;
  - `shape.test.js`, nappe contre boule, quatre cas (2 à 3 s).

Ces tests étaient masqués par le contournement global. Après son retrait, ils passent au repos, mais sous charge (16 boucles CPU sur 12 cœurs) ils montent à 9 s ou plus et dépassent les 5 s de façon déterministe : ce sont de vraies durées, pas des sauts d'horloge.

## Vérification (2026-12-10)

- Au repos : 3 exécutions complètes, 384/384 tests verts (environ 22 s).
- Sous charge (16 boucles CPU sur 12 cœurs) : 4 exécutions complètes, 384/384 tests verts (50 à 60 s).
- Avant l'ajout des timeouts ciblés : 4 exécutions sous charge sur 4 échouaient sur les 6 mêmes tests de simulation.

## Suite Possible

Isoler les simulations lourdes dans un projet Vitest « slow » avec sa propre configuration, et éventuellement les sortir du hook pre-commit. Suivi : tâche Backlog.md TASK-17.
