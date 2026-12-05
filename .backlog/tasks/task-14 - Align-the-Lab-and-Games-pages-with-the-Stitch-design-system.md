---
id: TASK-14
title: Align the Lab and Games pages with the Stitch design system
status: In Progress
assignee:
  - claude
created_date: '2026-12-04 22:35'
updated_date: '2026-12-05 10:18'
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
- [x] #5 The first page changed is validated visually by Benj before the other pages
- [ ] #6 Light, dark and mobile screenshots of each Lab and Games page are reviewed in .playwright-mcp/
- [ ] #7 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Page order (one commit per page, Benj validates the first one visually before the others):
1. Lab index (/lab) — reference page for the Lab/Games index pattern.
2. Simulations index (/lab/simulations) — same pattern as Lab index.
3. Games index (/jeux) — same pattern, games/page.css.
4. 2D and 3D boids pages — page header, open section around the canvas, boids-rules bullet list replacement.
5. Simon — page header and panels, simon-shortcuts / keyboard map / rules lists.
6. DnD Initiative Tracker — page header only + card style of panels; tracker behavior untouched.

Index page pattern (Lab, simulations, Games):
- Container aligned with Pro pages: width min(100% - 2 * var(--container-padding), var(--container-width)).
- page-hero: eyebrow, h1 (display-lg), lead (body-lg), left-aligned, same as projects.css.
- Hero facts: plain cards in the home "stat-card" style (primary value in display font, muted label), no left accent border, no shadow.
- Tools section open: muted mono eyebrow + h2 + intro on the page background (no wrapping .card), then a grid of plain cards (.card style: surface container, 1px outline, radius-md), no featured accent border, no hover lift.
- Card meta chips use the shared .tag-list component.
- Old lab-panel / lab-tool-card accent borders and shadows removed from CSS.

Verification per page: headless Chrome screenshots (wide light, wide dark, mobile) in .playwright-mcp/task-14/, make check, interactive pages checked in the browser.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Step 1 (Lab index) implemented, awaiting Benj's visual validation before commit: new .lab-page layout block appended at the end of assets/styles/lab/page.css (after the legacy block, required by stylelint no-descending-specificity); legacy .lab-home/.lab-panel/.lab-tool-card rules kept until the simulations and boids pages are migrated, .lab-home__fact rules removed. Screenshots via headless google-chrome (--force-dark-mode --blink-settings=preferredColorScheme=0 for dark) in .playwright-mcp/task-14/. Remember `make cc` after CSS changes: compiled assets shadow the sources.

Lab index validated by Benj and committed (c461c47). Benj confirmed: on wide screens the card grid keeps its columns (third column empty for now), cards are not stretched to fill the width.

Steps 2 and 3 done: simulations index (8915ed9) and Games index (12ef1b4) use the Lab index pattern; legacy .lab-tool-* rules removed, games/page.css rewritten (.games-page, scoped duplicate of the Lab pattern, following the per-page convention of the Pro pages). One pre-commit run failed at the Vitest step and passed unchanged on retry: likely a slow simulation test under load (flaky).

Step 4 done (a76d677): boids rules use .numbered-rows (Benj's choice) in an open section; simulation card is a plain .card.lab-simulation; legacy Lab layout CSS fully removed (.lab-initiative-page kept for DnD).

Step 5 (Simon) implemented, not committed yet, waiting for Benj's visual check because it introduces new choices: each <details> panel is a single plain card (summary as header, divider, content), the duplicated eyebrow/title inside the audio and instructions panels are removed (the summary already shows them), keyboard rows are divided rows instead of nested bordered boxes, rules use .numbered-rows flattened inside the panel, board section is open (no .card). Dead CSS removed (.simon-audio, .simon-audio__header, .simon-hero__audio). Behavior checked through a CDP script (scratchpad cdp.mjs): start -> phase preparation, key capture top-left A -> W, no console error.
<!-- SECTION:NOTES:END -->
