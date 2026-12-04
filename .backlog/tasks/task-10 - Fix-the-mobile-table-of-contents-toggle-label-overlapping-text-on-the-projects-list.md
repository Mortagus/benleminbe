---
id: TASK-10
title: >-
  Fix the mobile table of contents toggle label overlapping text on the projects
  list
status: To Do
assignee: []
created_date: '2026-12-04 21:55'
labels: []
dependencies: []
references:
  - TASK-8
  - assets/styles/components/content.css
  - templates/projects/index.html.twig
priority: low
type: bug
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found during TASK-8 on 2026-12-04. On the projects list page (/fr/projects, /en/projects) on mobile widths (below 72rem, where the drawer toggle `.content-toc-toggle` is shown), the toggle label overlaps the surrounding text. Shared styles live in assets/styles/components/content.css (`.content-toc-toggle`, `.content-toc-toggle__label`); the same toggle is used on the experience and project detail pages, which should be checked too.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 On the projects list, the table of contents toggle label no longer overlaps any text at mobile and tablet widths (checked at 390px and 768px)
- [ ] #2 The toggle still opens and closes the table of contents drawer
- [ ] #3 Experience detail and project detail toggles are checked and not regressed
- [ ] #4 make check passes
<!-- AC:END -->
