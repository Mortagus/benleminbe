---
id: TASK-4
title: >-
  Identifier la cause des timeouts intermittents de Vitest et retirer le
  contournement
status: To Do
assignee: []
created_date: '2026-11-07 08:04'
updated_date: '2026-12-09 15:08'
labels:
  - testing
  - tech-debt
dependencies: []
references:
  - vitest.config.mjs
documentation:
  - docs/en-cours/vitest-timeouts-notes.md
priority: low
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Des tests JS sans lien entre eux (DnD, Simon, boids, y compris des tests synchrones) expirent de façon intermittente à 5 s quand la machine est chargée, ce qui peut bloquer le hook pre-commit. Un contournement a été appliqué le 2026-11-07 (`testTimeout: 20000` dans `vitest.config.mjs`) pour débloquer le travail ; il masque le symptôme sans traiter la cause, qui n’est pas identifiée. Cette tâche évite que ce contournement soit oublié.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La cause du gel du processus de test sous charge est identifiée ou écartée avec des preuves
- [ ] #2 Le contournement `testTimeout` de `vitest.config.mjs` est retiré ou réduit, ou son maintien est justifié dans la note
- [ ] #3 `docs/en-cours/vitest-timeouts-notes.md` est à jour, ou déplacé vers `docs/termines/` une fois la tâche close
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-09 observation (during TASK-1.2): one `make check` run failed on 1 Vitest test in tests/js/lab/simulations/flocking.test.js, the parametrized case around line 927 "a flock of %d boids (seed %d) comes close to the trees, goes round them and never needs the ground" (the [500, 1] row was shown in the excerpt). The exact error message was not captured (timeout assumed, not confirmed). Immediate rerun passed. On the next run that case took 8975 ms (500 boids, seed 1), flocking.test.js 23.5 s in total, shape.test.js 11.9 s: these long simulation tests are the first suspects. Next action: capture the actual error (e.g. loop `npx vitest run tests/js/lab/simulations/flocking.test.js` and keep the failing output).

2026-12-09, second occurrence, error captured (pre-commit hook): tests/js/lab/simulations/landscape.test.js:88 "landscape silhouettes > never rise above the tallest allowed element nor sink below the ground" failed with "Test timed out in 20000ms" while Vitest reported its duration as 1146 ms (whole file 2615 ms, whole run 24.9 s). A synchronous test cannot be interrupted by its own timer, and the reported duration is far below 20 s: this points to the timer or clock rather than to slow tests (hypotheses to check: wall-clock jumps under WSL2, worker event loop starvation between tests, fake timers leaking from another test). Not the same test as the first occurrence (flocking.test.js), consistent with the task description (unrelated tests).

2026-12-09, third occurrence (next pre-commit run, a few minutes later): tests/js/games/simon.test.js "Simon game logic > accepts a correct sequence and prepares the next round on round complete" timed out at 20000 ms; a trivial logic test, unrelated to the simulations. 2 failures out of the last 3 make check runs: the problem now reproduces often enough to investigate, and it blocks commits through the pre-commit hook.
<!-- SECTION:NOTES:END -->
