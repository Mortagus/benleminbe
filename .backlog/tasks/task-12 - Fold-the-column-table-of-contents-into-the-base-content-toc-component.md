---
id: TASK-12
title: Fold the column table of contents into the base content-toc component
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 21:55'
updated_date: '2026-12-05 09:35'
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
- [x] #1 The unused floating wide-screen styles of .content-toc are removed from assets/styles/components/content.css
- [x] #2 The column layout is the base .content-toc style and the --column modifier is removed from CSS and templates
- [x] #3 Projects list, experience detail and project detail render identically before and after (wide, tablet and mobile screenshots compared)
- [x] #4 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Current cascade: the base .content-toc rules describe a floating faded panel; >=72rem the --column modifier undoes them (sticky column); <72rem the drawer reuses part of the base panel (position fixed, z-index, padding, border, radius, shadow, transition, pill links).
Restructure assets/styles/components/content.css by viewport instead of by override:
1. Base .content-toc: only what both layouts share (h2 eyebrow, ol reset, link flex/font/transition, hover colour, focus ring).
2. @media (width >= 72rem): the column layout (sticky, ol left border, plain links), formerly .content-toc--column.
3. @media (width < 72rem): the drawer gets the panel properties it inherited from the base (fixed, z-index 15, overflow, padding, border, radius, shadow, transition) and the pill link style; drop the :hover/:focus-within opacity overrides that only countered the faded base panel (a hidden drawer cannot be hovered). backdrop-filter dropped too: the drawer background is opaque, so the blur had no visible effect.
4. Replace .content-toc--column by .content-toc in pages/projects.css, project-detail.css, experience-detail.css and remove the modifier from the three templates.
5. Verify: headless Chrome screenshots (full page, scrolled, hover at 1440px, drawer open at 900 and 390px) of /fr/projects, /fr/projects/raidgbs and /fr/experiences/contraste-digital before and after, pixel diff; make check.

Adjustment after the first comparison: the transition (opacity, transform, background-color) stays on the base .content-toc rule and backdrop-filter stays on the drawer. Reason: the global prefers-reduced-motion rule in base/init.css sets transition-duration on every element; without a declared transition-property the TOC fell back to `all` and transitioned visibility, padding, etc. when crossing the 72rem breakpoint (seen as a missing column in full-page captures). Keeping the declaration preserves the old behaviour exactly.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-05: comparison done with a headless Chrome CDP script (not committed), prefers-reduced-motion emulated: 27 screenshots (3 pages x 1440/900/390 px x full page, scrolled, hover or open drawer). Baseline is deterministic (two old-code runs identical). Final version: 27/27 pixel-identical to the baseline. Screenshots of the final state in .playwright-mcp/task-12/. make check passes.

2026-12-05: validated by Benj.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Restructured the table of contents styles in assets/styles/components/content.css by viewport instead of by override. The base .content-toc rule used to describe a floating, faded panel that no page used any more: wide screens undid it with the .content-toc--column modifier, narrow screens reused part of it for the drawer.

Now:
- base .content-toc holds only what both layouts share (eyebrow title, list reset, link typography, hover colour, focus ring, and the transition declaration);
- >= 72rem: the sticky side column (formerly .content-toc--column);
- < 72rem: the drawer, which now declares its own panel properties (fixed position, padding, border, radius, shadow, blur) and pill links.
The modifier is removed from the three templates and the three page stylesheets. The transition stays on the base rule on purpose: the global reduced-motion rule would otherwise make every property of the TOC transition when crossing the breakpoint.

Verified: 27 headless Chrome screenshots of the projects list, a project detail and an experience detail (1440, 900 and 390 px; full page, scrolled, hover, open drawer) are pixel-identical before and after; make check passes. Not checked: dark theme (same tokens, no colour change in the diff).
<!-- SECTION:FINAL_SUMMARY:END -->
