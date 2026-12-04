---
id: TASK-14
title: Align the Lab and Games pages with the Stitch design system
status: To Do
assignee: []
created_date: '2026-12-04 22:35'
labels: []
dependencies: []
references:
  - TASK-7
  - TASK-8
documentation:
  - docs/benjamin_lemin_design_system.md
  - docs/homepage_creative_developer.html
  - docs/site-universes-and-navigation.md
priority: medium
type: enhancement
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-7 applied the Stitch design system (docs/benjamin_lemin_design_system.md, mockup docs/homepage_creative_developer.html) and TASK-8 aligned every Pro page with the home page layout. Lab and Games were explicitly out of scope of TASK-8, so their pages (Lab index, DnD Initiative Tracker, simulations index, 2D and 3D boids, Games index, Simon) still carry the older page vocabulary and no longer look like the rest of the site. This must be done before new Lab content is added (cellular automaton task), so the new page starts from the aligned look.

Rules established by TASK-8 and validated by Benj, to reuse here:
- Sections are open: mono eyebrow and h2 on the page background, only grouped items are cards.
- A single plain card style (surface container, 1px outline, radius-md), no card nested in a card, no primary-colored left accent border.
- Page headers (eyebrow, h1, intro) left-aligned with the same structure as the Pro pages.
- Shared components from TASK-8: `.tag-list`, `.numbered-rows`, `.content-toc--column`, muted section eyebrows.
- No bullet lists on the site (Benj finds them "Word-like"): propose a replacement pattern (numbered rows, mono-labelled rows, tags, cards, buttons) before changing content-heavy lists.
- Work page by page, Benj validates the first page visually before the others, one commit per page.

Interactive areas (DnD tracker panels, simulation canvases and controls, Simon board) must keep working; their behavior is not part of this task. FR and EN texts must stay complete. Private is out of scope.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every Lab and Games page uses the single plain card style of the Pro pages, with no nested cards and no primary-colored left accent border
- [ ] #2 Lab and Games page sections are open (mono eyebrow and h2 on the page background) and page headers are left-aligned like the Pro pages
- [ ] #3 No bullet list remains on Lab and Games pages, or each remaining one is explicitly kept by Benj
- [ ] #4 The DnD tracker, the 2D and 3D boids simulations and Simon still work after the change (checked in the browser)
- [ ] #5 The first page changed is validated visually by Benj before the other pages
- [ ] #6 Light, dark and mobile screenshots of each Lab and Games page are reviewed in .playwright-mcp/
- [ ] #7 make check passes
<!-- AC:END -->
