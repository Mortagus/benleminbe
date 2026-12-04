---
id: DRAFT-1
title: Add a Conway's Game of Life cellular automaton to the Lab
status: Draft
assignee: []
created_date: '2026-12-04 22:35'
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
Benj wants a cellular automaton (Conway's Game of Life) in the Lab universe, next to the existing simulations (2D and 3D boids on /lab/simulations).

Requirements analysis not done yet (Benj, 2026-12-04): scope, interactions (drawing cells, presets, speed, grid size, wrapping edges...), placement (new simulation under /lab/simulations or its own Lab entry), and acceptance criteria must be defined with Benj before this task leaves Draft. The criteria below are only the project-wide constraints known today.

Sequencing decided by Benj: start only after the design system follow-ups (TASK-10 to TASK-13) and the Lab/Games design alignment (TASK-14) are done, so the new page is built on the aligned Lab look. The older To Do tasks (CV PDFs, Vitest timeouts, boids) are not prerequisites.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Scope, interactions and placement are analysed and validated by Benj, and this task's acceptance criteria are completed before implementation starts
- [ ] #2 The automaton rules are pure logic (no rendering library) covered by Vitest tests
- [ ] #3 All page texts exist in FR and EN
- [ ] #4 The new page is reachable from the Lab navigation and listed in the generated sitemap
- [ ] #5 make check passes
<!-- AC:END -->
