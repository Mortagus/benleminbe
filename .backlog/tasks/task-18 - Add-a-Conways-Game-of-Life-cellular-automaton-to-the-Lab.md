---
id: TASK-18
title: Add a Conway's Game of Life cellular automaton to the Lab
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-04 22:35'
updated_date: '2026-12-10 14:36'
labels: []
dependencies:
  - TASK-10
  - TASK-11
  - TASK-12
  - TASK-13
  - TASK-14
references:
  - TASK-14
documentation:
  - docs/site-universes-and-navigation.md
modified_files:
  - assets/scripts/lab/simulations/life/automaton.js
  - assets/scripts/lab/simulations/life/patterns.js
  - assets/scripts/lab/simulations/life/renderer.js
  - assets/scripts/lab/simulations/life/main.js
  - assets/styles/lab/simulations.css
  - templates/lab/simulations/life.html.twig
  - templates/lab/simulations/index.html.twig
  - src/Public/Controller/LabController.php
  - importmap.php
  - translations/lab.fr.yaml
  - translations/lab.en.yaml
  - tests/js/lab/simulations/automaton.test.js
  - tests/js/lab/simulations/patterns.test.js
  - tests/js/lab/simulations/life-renderer.test.js
  - tests/Functional/Public/LabWebTest.php
  - docs/lab/simulations.md
  - docs/lab/lab-index.md
  - docs/project-architecture.md
  - docs/site-universes-and-navigation.md
type: feature
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Add a Conway's Game of Life cellular automaton to the Lab simulations, next to the 2D and 3D boids (/lab/simulations). Same idea as the boids: simple rules producing collective behaviour, with the visitor able to play with it.

Requirements analysed and validated with Benj on 2026-12-10 (see acceptance criteria). Decisions:
- Placement: new simulation under /lab/simulations, route /lab/simulations/life (not a separate Lab entry). Lab routes have no locale prefix and are not in the sitemap (docs/lab/simulations.md): the earlier 'listed in the sitemap' criterion was dropped to stay consistent.
- Edges wrap (toroidal grid); no infinite grid.
- Rendering: native Canvas 2D, not p5 (the grid is drawn with fillRect, p5 would add ~1 MB for nothing). Same split as the boids: pure logic module, thin rendering module, DOM wiring module.
- First version scope: draw/erase cells (mouse and touch, touch-action none on the canvas), play/pause, next generation, speed slider, random fill, clear, preset patterns (glider, lightweight spaceship, pulsar, Gosper glider gun, R-pentomino; placed centred on a cleared grid), generation and population counters, rule selector with named rules and their B/S notation (no free B/S input).
- Grid size: cell count computed from the available width at load and reset; on window resize the grid keeps its content and the cell size scales.
- Not in this version: cell size / zoom slider, fading trail of dead cells, free B/S input, infinite grid.

Page layout follows the 2D boids page and the Stitch design system (TASK-14). Benj validates visually (screenshot) before commit.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A new card on /lab/simulations leads to /lab/simulations/life; the 'Simulations' menu entry stays active on it; like the rest of the Lab, the page is not in the sitemap
- [x] #2 The automaton is pure logic (flat grid, wrapping edges, rules in B/S notation) with no rendering library and no DOM, covered by Vitest tests: still lifes, oscillators, the glider crossing the edge, and the variant rules
- [x] #3 The grid is drawn on a native Canvas 2D (no p5), with colours read from the site's CSS variables in light and dark themes; its size follows the available width, and a resize keeps the cells
- [x] #4 Controls: play/pause, next generation, speed, random fill, clear, and preset patterns (glider, lightweight spaceship, pulsar, Gosper glider gun, R-pentomino); cells can be drawn and erased with the mouse and by touch without scrolling the page; generation and population counters are shown
- [x] #5 A rule selector offers Conway (B3/S23), HighLife (B36/S23), Seeds (B2/S) and Day & Night (B3678/S34678), with the notation shown
- [x] #6 The simulation starts paused when prefers-reduced-motion is set
- [x] #7 All texts exist in FR and EN; docs/lab/simulations.md and the PHP functional tests cover the new page
- [x] #8 make check passes, and a browser check against the Symfony server confirms the page works on desktop and mobile widths
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Same three-module split as the 2D boids (pure logic / rendering / DOM wiring), native Canvas 2D instead of p5.

1. Pure logic, test-first (Vitest) - assets/scripts/lab/simulations/life/automaton.js
   - Grid = { columns, rows, cells: Uint8Array } (flat, index = row * columns + column).
   - parseRule('B36/S23') -> { birth: Set-like bitmask, survival: bitmask }; RULES constant (conway, highlife, seeds, day_and_night) with their notation.
   - step(grid, rule) -> new grid (double buffer, old grid untouched), toroidal neighbour count.
   - population(grid), clear, randomFill(grid, random, density), setCell/toggle, resizeGrid(grid, columns, rows) keeping the content (anchored top-left / centred).
   - patterns.js: glider, LWSS, pulsar, Gosper gun, R-pentomino as coordinate lists + placeCentred(grid, pattern).
   - tests/js/lab/simulations/automaton.test.js: block/beehive still, blinker/toad/pulsar periods, glider crossing the edge returns to its shape after 4*N generations, HighLife replicator or B6 birth, Seeds (every live cell dies), Day & Night symmetry, rule parsing.
2. Rendering - life/renderer.js: canvas sized from container width (cell count fixed at load/reset, cell size scales on resize, devicePixelRatio aware), fillRect per live cell, colours from --card / --accent-text (refreshed on theme change), pixel -> cell conversion.
3. Wiring - life/main.js: requestAnimationFrame loop throttled by the speed slider (generations per second), play/pause, step, random, clear, preset select, rule select, counters (generation, population), pointer events for draw/erase (the first touched cell decides draw or erase for the whole stroke), touch-action: none, paused start on prefers-reduced-motion.
4. Symfony: route app_lab_simulations_life -> /lab/simulations/life in LabController, template templates/lab/simulations/life.html.twig modelled on boids.html.twig (hero, canvas card, controls, then a 'Rules' section), importmap entrypoint lab_simulations_life, third card on the index, CSS in assets/styles/lab/simulations.css.
5. Texts FR + EN in translations/lab.*.yaml (simulations.life.*, simulations.index.life.*).
6. Tests and docs: LabWebTest (page OK, entrypoint loaded, menu active, card on index), docs/lab/simulations.md section.
7. Verification: make check, test_php, Playwright screenshots desktop + mobile in .playwright-mcp/, Benj validates visually before commit.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-10: requirements analysis done with Benj (requirements-analyst skill); acceptance criteria replaced and task moved from Draft to To Do. Next: propose a step-by-step implementation plan before coding.

2026-12-10: plan approved by Benj, plus the text update of the /lab Simulations card and the simulations index meta description (they only mentioned boids/p5). Implemented as planned. Deviations: RULES is a plain key -> notation map and the rule <option> values are the notations; no resizeGrid (each new grid recomputes its size from the width, a resize only scales cells); cellsOnLine fills gaps in fast pointer strokes; selects use a .life-field class (the .boids-slider ::after default tick would show under them). Lab pages have no locale switch, so FR/EN parity was checked by a key-diff script, not a functional test. Verification: make check OK (Vitest 415 tests incl. 31 new), make test_php OK (152 tests), Playwright against symfony server :8001 (desktop 1280 light/dark, iPhone 13 touch): drawing/erasing, pattern, step, rule, counters, resize keeps cells, reduced motion starts paused, touch draws without scrolling, no console errors. Screenshots in .playwright-mcp/task-18/. Waiting for Benj's visual validation before commit.
<!-- SECTION:NOTES:END -->
