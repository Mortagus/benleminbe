---
id: TASK-9
title: Fix the header navigation overlapping the site name between 640 and 1099px
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 21:55'
updated_date: '2026-12-04 22:26'
labels: []
dependencies: []
references:
  - TASK-8
  - .playwright-mcp/design-system/header-900-before.png
modified_files:
  - assets/styles/layout/header.css
priority: medium
type: bug
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found during TASK-8 on 2026-12-04. Between roughly 900px and 1000px viewport width, the main navigation links of the site header overlap the site name ("Benjamin Lemin"). The issue predates the Stitch design system work (screenshot .playwright-mcp/design-system/header-900-before.png, taken before TASK-7 changes; header-900.png after). Visible on every public page since it lives in the shared header.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The header site name, navigation, language switch and theme switch never overlap at any width between 320px and 1440px (checked at least at 900, 960 and 1000px)
- [x] #2 Desktop (>= 1100px) header layout is visually unchanged; the burger menu is kept only below 640px (scope change requested by Benj: the two-row layout replaces it from 640px)
- [x] #3 Light and dark screenshots at the affected widths are reviewed in .playwright-mcp/
- [x] #4 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Diagnosis (measured with headless Chrome via CDP): the one-line header needs ~1055px viewport in FR (brand 122 + pro nav 560 + actions 276 + gaps). Between 761px (end of the burger breakpoint) and ~1050px, `.site-header__brand` (min-width: 0, nowrap) shrinks to 0px and its text overflows under the nav; "À propos" wraps and the inner container overflows. EN is affected up to ~1000px. The issue starts at 761px, not 900px.

Decision (validated by Benj): two-row layout for 761px-1099px. Row 1: brand + language/theme switches; row 2: full-width nav, always visible.

Steps:
1. In assets/styles/layout/header.css add a `(760px < width < 1100px)` media query: flex-wrap on the inner container, brand not shrinkable, actions pushed right, nav on its own row (order + flex-basis 100%), link text aligned with the brand.
2. Re-measure 761/800/900/960/1000/1050/1099/1100/1200 on FR/EN pro, lab and games headers (no overflow, no zero-width brand).
3. Light and dark screenshots at 800/900/960/1000 in .playwright-mcp/header/, plus 1200 and 390 to confirm desktop/mobile unchanged.
4. make check.

Follow-up requested by Benj: since the nav now has its own row, lower the burger breakpoint so the nav stays visible below 760px. Measured: the French pro nav fits on one row from ~615px. Burger kept below 640px (margin for font rendering differences, 640px already used elsewhere); two-row layout for 640px-1099px.

Final adjustment requested by Benj: center the nav on its row in the two-row layout (justify-content: center) instead of aligning it left with the brand; the negative left margin is removed. The 600px breakpoint idea was dropped (French nav wraps below ~627px).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-04: Benj reported the issue starts at 761px (just above the burger breakpoint), confirmed by measurement. Added a `(760px < width < 1100px)` media query in header.css: two-row header (brand + switches, then full-width nav). Re-measured FR/EN pro, lab and games headers at 761/800/900/960/1000/1050/1099/1100: brand keeps its full 122px, no inner overflow, nav on row 2 below brand/actions. 1100px+ coordinates identical to before; mobile rules untouched. Light/dark screenshots at 390/761/800/900/960/1000/1099/1200 in .playwright-mcp/header/. make check passes.

2026-12-04: burger breakpoint moved from <=760px to <640px, two-row layout now (640px <= width < 1100px). Re-measured FR/EN pro, lab, games at 639/640/700/701/760/900/1099/1100: nav on a single row (38px high) from 640px, no overflow. Between 640 and 700px the theme switcher stays in its icon mode (its own 700px breakpoint, unchanged). Screenshots regenerated in .playwright-mcp/header/ (390 to 1200, light/dark). make check passes. The universe-nav 760px breakpoint and private contacts-list 760px matchMedia are unrelated and left as is.

2026-12-04: nav centered in the 640-1099px two-row layout. Without the negative margin, the French nav needs ~627px viewport, so ~13px of margin remains at 640px; raise the breakpoint to 660px if a wider fallback font ever wraps "Contact". Screenshots regenerated in .playwright-mcp/header/, make check passes. Validated by Benj.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
## Summary
The shared site header broke between 761px and ~1050px: the one-line layout needs ~1055px in French, so the brand (`min-width: 0`, `nowrap`) collapsed to 0px and its text overflowed under the nav, while "À propos" wrapped and the container overflowed.

## Changes (assets/styles/layout/header.css)
- New `(640px <= width < 1100px)` two-row layout: row 1 brand + language/theme switches, row 2 the nav, full width and centered. The brand can no longer shrink.
- Burger menu breakpoint lowered from `<= 760px` to `< 640px` (the nav now stays visible on tablets).
- Desktop (>= 1100px) unchanged.

## Verification
- Headless Chrome (CDP) measurements on FR/EN pro, lab and games headers from 639 to 1200px: no overflow, brand at full width, nav on a single row from 640px, desktop coordinates identical to before.
- Light/dark screenshots (390 to 1200px) reviewed in .playwright-mcp/header/.
- `make check` passes.

## Risk
At 640px the French nav has ~13px of margin before wrapping; if a fallback font renders wider, raise the breakpoint to 660px. The theme switcher stays in icon mode up to 700px (its own unchanged breakpoint).
<!-- SECTION:FINAL_SUMMARY:END -->
