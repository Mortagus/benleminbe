---
id: TASK-12
title: Fold the column table of contents into the base content-toc component
status: To Do
assignee: []
created_date: '2026-12-04 21:55'
labels: []
dependencies: []
references:
  - TASK-8
  - assets/styles/components/content.css
priority: low
type: chore
ordinal: 30000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found during TASK-8 on 2026-12-04. Every table of contents on the site (projects list, experience detail, project detail) now uses the `.content-toc--column` modifier (sticky side column from 72rem). The base wide-screen style of `.content-toc` in assets/styles/components/content.css (floating, faded panel with hover/focus-within opacity) is no longer used anywhere. Clean up: make the column behaviour the base style and drop the modifier and the dead rules, without changing the rendering. Behaviour-preserving refactoring.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The unused floating wide-screen styles of .content-toc are removed from assets/styles/components/content.css
- [ ] #2 The column layout is the base .content-toc style and the --column modifier is removed from CSS and templates
- [ ] #3 Projects list, experience detail and project detail render identically before and after (wide, tablet and mobile screenshots compared)
- [ ] #4 make check passes
<!-- AC:END -->
