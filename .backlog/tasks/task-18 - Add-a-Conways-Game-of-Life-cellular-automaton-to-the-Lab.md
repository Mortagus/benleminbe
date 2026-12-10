---
id: TASK-18
title: Add a Conway's Game of Life cellular automaton to the Lab
status: To Do
assignee: []
created_date: '2026-12-04 22:35'
updated_date: '2026-12-10 14:15'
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
- [ ] #1 A new card on /lab/simulations leads to /lab/simulations/life; the 'Simulations' menu entry stays active on it; like the rest of the Lab, the page is not in the sitemap
- [ ] #2 The automaton is pure logic (flat grid, wrapping edges, rules in B/S notation) with no rendering library and no DOM, covered by Vitest tests: still lifes, oscillators, the glider crossing the edge, and the variant rules
- [ ] #3 The grid is drawn on a native Canvas 2D (no p5), with colours read from the site's CSS variables in light and dark themes; its size follows the available width, and a resize keeps the cells
- [ ] #4 Controls: play/pause, next generation, speed, random fill, clear, and preset patterns (glider, lightweight spaceship, pulsar, Gosper glider gun, R-pentomino); cells can be drawn and erased with the mouse and by touch without scrolling the page; generation and population counters are shown
- [ ] #5 A rule selector offers Conway (B3/S23), HighLife (B36/S23), Seeds (B2/S) and Day & Night (B3678/S34678), with the notation shown
- [ ] #6 The simulation starts paused when prefers-reduced-motion is set
- [ ] #7 All texts exist in FR and EN; docs/lab/simulations.md and the PHP functional tests cover the new page
- [ ] #8 make check passes, and a browser check against the Symfony server confirms the page works on desktop and mobile widths
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-10: requirements analysis done with Benj (requirements-analyst skill); acceptance criteria replaced and task moved from Draft to To Do. Next: propose a step-by-step implementation plan before coding.
<!-- SECTION:NOTES:END -->
