---
id: TASK-17
title: Isoler les tests de simulation lents dans un projet Vitest dédié
status: To Do
assignee: []
created_date: '2026-12-10 13:35'
labels:
  - testing
  - tech-debt
dependencies: []
references:
  - vitest.config.mjs
  - tests/js/lab/simulations/flocking.test.js
  - tests/js/lab/simulations/avoidance.test.js
  - tests/js/lab/simulations/shape.test.js
documentation:
  - docs/termines/audits/vitest-timeouts-notes.md
priority: low
type: chore
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Contexte (issu de TASK-4) : quelques tests de simulation des boids sont lents par nature (2 à 9 s au repos, jusqu'à 20 s et plus sur une machine chargée). Ils ont aujourd'hui un timeout explicite de 30 s, passé test par test (`flocking.test.js` : nuée parmi les arbres et nuée qui suit le dortoir 3D ; `avoidance.test.js` : nuée parmi les obstacles ; `shape.test.js` : nappe contre boule). Ils représentent l'essentiel des ~22 s de la suite Vitest, qui tourne à chaque commit via le hook pre-commit (`make check`).

Piste : déclarer un projet Vitest « slow » (par exemple `projects` dans `vitest.config.mjs`, ou un tag / un motif de fichiers) avec sa propre configuration (timeout, éventuellement isolation), et décider si ces tests restent dans le hook pre-commit ou passent dans une cible séparée (`make test_js_slow` ou équivalent). Il faut alors trouver où ils sont exécutés pour ne pas perdre la couverture (par exemple dans `make check` hors hook, ou avant `make deploy`).

Les cas lents se mélangent à des tests rapides dans les mêmes fichiers et blocs `describe` : un découpage par fichier peut demander de déplacer des tests.

Voir docs/termines/audits/vitest-timeouts-notes.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Les tests de simulation lents sont regroupés dans un projet ou une cible Vitest dédiés, avec leur timeout configuré à un seul endroit au lieu d'être répété test par test
- [ ] #2 La décision sur leur présence dans le hook pre-commit est prise et documentée, et ces tests restent exécutés au moins une fois avant un déploiement
- [ ] #3 La suite rapide garde le timeout par défaut de 5 s
<!-- AC:END -->
