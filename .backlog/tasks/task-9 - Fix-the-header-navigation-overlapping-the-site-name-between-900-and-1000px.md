---
id: TASK-9
title: Fix the header navigation overlapping the site name between 900 and 1000px
status: To Do
assignee: []
created_date: '2026-12-04 21:55'
labels: []
dependencies: []
references:
  - TASK-8
  - .playwright-mcp/design-system/header-900-before.png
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
- [ ] #1 The header site name, navigation, language switch and theme switch never overlap at any width between 320px and 1440px (checked at least at 900, 960 and 1000px)
- [ ] #2 Desktop (>= 1100px) and mobile header layouts are visually unchanged
- [ ] #3 Light and dark screenshots at the affected widths are reviewed in .playwright-mcp/
- [ ] #4 make check passes
<!-- AC:END -->
