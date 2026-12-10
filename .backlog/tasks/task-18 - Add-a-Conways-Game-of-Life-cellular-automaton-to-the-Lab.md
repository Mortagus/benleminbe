---
id: TASK-18
title: Add a Conway's Game of Life cellular automaton to the Lab
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 22:35'
updated_date: '2026-12-10 14:49'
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

Final adjustments after Benj's review (2026-12-10): gridDimensions(width, maxHeight) with a 4:3 grid under 640 px, height capped at min(520, innerHeight - 240) by dropping rows (minimum 20); grid lines drawn in the gap between cells with --life-grid-line (--color-outline-strong). Executed approach otherwise as planned; deviations are listed in the implementation notes.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-10: requirements analysis done with Benj (requirements-analyst skill); acceptance criteria replaced and task moved from Draft to To Do. Next: propose a step-by-step implementation plan before coding.

2026-12-10: plan approved by Benj, plus the text update of the /lab Simulations card and the simulations index meta description (they only mentioned boids/p5). Implemented as planned. Deviations: RULES is a plain key -> notation map and the rule <option> values are the notations; no resizeGrid (each new grid recomputes its size from the width, a resize only scales cells); cellsOnLine fills gaps in fast pointer strokes; selects use a .life-field class (the .boids-slider ::after default tick would show under them). Lab pages have no locale switch, so FR/EN parity was checked by a key-diff script, not a functional test. Verification: make check OK (Vitest 415 tests incl. 31 new), make test_php OK (152 tests), Playwright against symfony server :8001 (desktop 1280 light/dark, iPhone 13 touch): drawing/erasing, pattern, step, rule, counters, resize keeps cells, reduced motion starts paused, touch draws without scrolling, no console errors. Screenshots in .playwright-mcp/task-18/. Waiting for Benj's visual validation before commit.

2026-12-10: page validated by Benj and committed (7aadfdf). Follow-up asked by Benj: 4:3 grid on narrow screens and a canvas that fits his 15.6" laptop (assumed 1536x730 viewport, 1920x1080 at 125 %). gridDimensions(width, maxHeight) now uses 4:3 under 640 px and caps the height (main.js: min(520, innerHeight - 240)) by dropping rows, minimum 20 rows. Measured: laptop 1228x695 -> 1228x483 (grid, hint and buttons visible under the sticky header), mobile 298x171 -> 298x224, desktop 1280x900 1164x512. make check OK. Screenshots laptop-after.png / mobile-after.png in .playwright-mcp/task-18/. Waiting for Benj's validation before the second commit.

2026-12-10: grid lines added at Benj's request: one device pixel in the gap between cells (only when cells have a gap, >= 5 device px), colour from the CSS variable --life-grid-line set on .life-canvas to --color-outline-strong. Compared with --border in screenshots: --border too pale on white and nearly invisible in dark. make check OK. Screenshots laptop-grid-light/dark.png and mobile-grid.png. Still waiting for Benj's validation before the second commit (4:3, height cap, grid lines).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Adds Conway's Game of Life to the Lab simulations, on /lab/simulations/life, next to the 2D and 3D boids.

What changed
- Pure automaton logic (assets/scripts/lab/simulations/life/automaton.js): flat Uint8Array grid with wrapping edges, rules parsed from B/S notation, stepGrid returning a new grid from a snapshot, pattern placement, random fill, cellsOnLine for gap-free pointer strokes. patterns.js holds the five presets (glider, lightweight spaceship, pulsar, Gosper glider gun, R-pentomino).
- Native Canvas 2D renderer (renderer.js, no p5): devicePixelRatio aware, colours from --card / --accent-text / --life-grid-line, light grid lines in the gap between cells. gridDimensions picks about 10 px cells, at least 40 columns (Gosper gun), 16:9 or 4:3 under 640 px, and caps the height at min(520 px, window height - 240 px) by dropping rows so the grid, hint and buttons fit a laptop screen (1536x730: 695 -> 483 px tall).
- DOM wiring (main.js): requestAnimationFrame loop with at most one generation per frame at 1-30 gen/s, play/pause, next generation, random, clear, pattern and rule selectors (Conway, HighLife, Seeds, Day & Night with their notation), generation/population counters, mouse and touch drawing (first cell decides draw or erase, touch-action none), paused start under prefers-reduced-motion.
- Symfony: route app_lab_simulations_life, template, importmap entrypoint lab_simulations_life, third card on /lab/simulations; FR and EN texts; the /lab Simulations card and the simulations index meta description now mention the Game of Life (approved by Benj).
- Docs: docs/lab/simulations.md (new section with design choices and measurements), lab-index.md, project-architecture.md, site-universes-and-navigation.md.

Tests
- Vitest: automaton (rule parsing, still lifes, oscillators, glider crossing the edges, HighLife, Seeds, Day & Night symmetry, cellsOnLine), patterns (spaceship periods, pulsar, Gosper gun output, R-pentomino), renderer helpers (grid dimensions, pixel to cell). make check passes (all Vitest suites).
- PHPUnit: LabWebTest covers the index card, the page, its entrypoint, controls, rule notations and the active menu; make test_php passes (152 tests).
- Browser (Playwright against the Symfony server): desktop light/dark, laptop 1536x730, iPhone 13 touch: drawing/erasing, patterns, step, rules, counters, resize keeps cells, reduced motion, no page scroll while drawing, no console errors. Benj validated the screenshots.

Limits and follow-ups
- Lab pages have no locale switch, so the EN texts are not reachable on the site; FR/EN key parity was checked by script.
- The 2D boids canvas (max 520 px) probably has the same height issue on a laptop screen; not changed here.
- Out of scope by decision: zoom/cell size, fading trail, free B/S input, infinite grid.
<!-- SECTION:FINAL_SUMMARY:END -->
