---
id: TASK-14
title: Align the Lab and Games pages with the Stitch design system
status: Done
assignee:
  - claude
created_date: '2026-12-04 22:35'
updated_date: '2026-12-05 10:47'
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
- [x] #1 Every Lab and Games page uses the single plain card style of the Pro pages, with no nested cards and no primary-colored left accent border
- [x] #2 Lab and Games page sections are open (mono eyebrow and h2 on the page background) and page headers are left-aligned like the Pro pages
- [x] #3 No bullet list remains on Lab and Games pages, or each remaining one is explicitly kept by Benj
- [x] #4 The DnD tracker, the 2D and 3D boids simulations and Simon still work after the change (checked in the browser)
- [x] #5 The first page changed is validated visually by Benj before the other pages
- [x] #6 Light, dark and mobile screenshots of each Lab and Games page are reviewed in .playwright-mcp/
- [x] #7 make check passes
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

Simon validated by Benj and committed (f8264f3). Benj notes the Simon interface will be redone later (out of scope).

Step 6 (DnD tracker) implemented, not committed, waiting for Benj's visual check: page header with Lab eyebrow + display h1 + lead, page uses the site container (was max 1575px), monster/player rows become divided rows, combat controls and keyboard help become flat soft blocks (no border, shadow or accent), keyboard help list without bullets. Width fixes: .lab-initiative-page and .dnd-layout use minmax(0, 1fr) columns, the two panels stack below 1260px, player row min widths reduced (name 8.5rem -> 5.5rem, HP 8rem -> 7rem). Before the change the whole page already overflowed horizontally (scrollWidth 1337px at every width); now no overflow from 390 to 1440px. Behavior checked via CDP scenario (scratchpad dnd-scenario.js): 2 monsters created, 2 players filled, validation errors shown when fields are missing, turn order generated (2 tiles), next actor works, keyboard help toggles, no console error. Open question for Benj: turn order tiles keep their side-colored left border (party/ally = primary, hostile = red, neutral = green).

DnD tracker validated by Benj and committed (55d38bd). Benj confirmed the side-colored left border of turn order tiles is kept: it carries game information (party/ally, hostile, neutral), it is not decoration.

Final verification: DOM audit via CDP on /lab, /lab/simulations, both boids pages, /lab/dnd-initiative, /fr/games, /fr/games/simon, /en/games (all details opened): no visible bullet list, no left border >= 2px outside the turn order tiles, no box shadow outside the Simon device and modals, h1 at 32px like the Pro pages. Nested-card heuristic only flags the 2D boids canvas frame and the dashed DnD empty-state placeholder, which are not cards. Boids 2D and 3D: Pause -> Resume label, slider updates its output, Reset re-seeds the flock (keeps settings, by design), no console error. make check passed on every commit.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Aligned every Lab and Games page with the Stitch design system and the Pro page layout from TASK-8.

Commits (one per page, after Benj validated the Lab index):
- c461c47 Lab index: Pro-style page header, key facts as plain stat cards, open "tools" section, plain cards with `.tag-list` chips.
- 8915ed9 Simulations index: same pattern.
- 12ef1b4 Games index: same pattern (`games/page.css` rewritten, scoped like the per-page Pro CSS).
- a76d677 2D and 3D boids: canvas and controls in one plain card, rules moved to an open section as `.numbered-rows` (Benj's choice); the whole legacy Lab layout CSS removed.
- f8264f3 Simon: open board section, each `<details>` panel is one plain card, duplicated panel titles removed, keyboard map as divided rows, rules as numbered rows, h1 now uses the display font; dead CSS removed.
- 55d38bd DnD tracker: site container and Lab page header, monster/player rows as divided rows, flat combat and keyboard help blocks, keyboard help without bullets. Also fixes a pre-existing horizontal overflow (page was 1337px wide at every viewport): panels stack below 1260px and player field min widths are slightly reduced.

Decisions validated by Benj: wide grids keep empty columns instead of stretching cards; turn order tiles keep their side-colored left border because it carries game information.

Verification: headless Chrome screenshots (wide light/dark, mobile, plus tablet for DnD) in `.playwright-mcp/task-14/`; CDP-driven DOM audit of all pages (no bullets, accent borders, shadows or nested cards); interactions exercised through CDP: DnD (create monsters, add players, validation errors, generate order, next actor, keyboard help), Simon (start game, key remapping), boids 2D/3D (pause/resume, sliders, reset); no console errors; `make check` passed on every commit.

Not exercised: DnD XML player import, local save restore and rules modal (untouched code), a full Simon game.

Follow-ups noticed (not done): FR Games intro says "Games rassemble…" (English universe name in French text); Simon interface redesign planned later by Benj; one Vitest run failed once and passed unchanged on retry (probably a slow simulation test under load).
<!-- SECTION:FINAL_SUMMARY:END -->
