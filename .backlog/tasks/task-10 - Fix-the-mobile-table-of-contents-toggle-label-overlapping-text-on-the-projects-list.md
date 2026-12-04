---
id: TASK-10
title: >-
  Fix the mobile table of contents toggle label overlapping text on the projects
  list
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 21:55'
updated_date: '2026-12-04 22:46'
labels: []
dependencies: []
references:
  - TASK-8
  - assets/styles/components/content.css
  - templates/projects/index.html.twig
modified_files:
  - assets/styles/components/content.css
  - assets/styles/layout/header.css
  - templates/projects/index.html.twig
  - translations/projects.fr.yaml
  - translations/projects.en.yaml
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
- [x] #1 On the projects list, the table of contents toggle label no longer overlaps any text at mobile and tablet widths (checked at 390px and 768px)
- [x] #2 The toggle still opens and closes the table of contents drawer
- [x] #3 Experience detail and project detail toggles are checked and not regressed
- [x] #4 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Diagnosis (headless Chrome measurements and screenshots in .playwright-mcp/toc/before-*):
1. Projects list: the toggle reuses the drawer title "Aller directement à un contexte" / "Jump to a context" as its vertical label, so the fixed tab is 285px tall (97px on detail pages) and covers the end of the intro lines at 390px.
2. All three pages: the icon's top/bottom bars are pseudo-elements offset by ±5px while the icon box is 2px tall, so the top bar touches the label ("≡Aller", "≡Sommaire").
3. Regression from TASK-9: between 640 and 1099px the header is two rows (~115px) but the toggle and drawer sit at top: 5rem (80px), partly hidden under the sticky header. Section anchors (scroll-margin-top: 6rem) also land under the header in that range.

Steps:
1. header.css: expose `--site-header-height` on :root (4.25rem, 7.25rem in the two-row range).
2. content.css: toggle and drawer top = header height + 0.75rem (unchanged 80px outside the two-row range); section scroll-margin-top = header height + 1.75rem (unchanged 96px outside it); icon gets vertical margin so its bars do not touch the label.
3. Projects list toggle uses a short dedicated label (FR "Contextes", EN "Contexts"); the drawer keeps its full title.
4. Re-measure and screenshot projects list, experience detail and project detail at 390, 640, 768, 1099, 1100 (light/dark), check the drawer opens/closes, make check.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-04: implemented as planned, not committed (waiting for Benj's review). `--site-header-height` on :root in header.css (4.25rem, 7.25rem in the 640-1099px two-row range); toggle and drawer at header + 0.75rem, section scroll-margin at header + 1.75rem (both unchanged outside the two-row range: 80px and 96px); toggle icon gets 5px vertical margin; projects list toggle uses new `index.contexts_intro.toc_toggle` key (FR 'Contextes', EN 'Contexts'), the drawer keeps 'Aller directement à un contexte'. Measured on FR/EN projects list and project detail at 390/639/640/768/1099/1100/1151: icon-label gap 6px, toggle always below the header (128px vs 115px header in the two-row range), projects tab 115px tall instead of 285px. Behavior script on projects list, experience detail and project detail at 390 and 768: toggle opens/closes the drawer (is-open, aria-expanded, visibility), drawer aligned with the toggle, anchor target lands below the header (144px vs 114px at 768). Screenshots .playwright-mcp/toc/after-{light,dark}-*. make check passes. Known limit, not changed: the fixed tab is 35px wide while the content padding is 20px, so while scrolling it covers ~15px at the end of long lines (inherent to the edge-tab design, same on detail pages).

2026-12-04: Benj validated the result and the 'Contextes' / 'Contexts' label. The ~15px overlap of the edge tab on long lines while scrolling is accepted by Benj: readers focus on the middle of the screen, and at the top of the page no text is hidden by the tab. No follow-up task.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
## Summary
The mobile/tablet table of contents toggle (fixed edge tab, below 72rem) had three issues: on the projects list its vertical label reused the long drawer title, making a 285px tab that covered the intro text; on every page the icon's top bar touched the label; and since TASK-9's two-row header (640-1099px, ~115px tall) the toggle, drawer and section anchors sat partly under the sticky header.

## Changes
- header.css: `--site-header-height` custom property on :root (4.25rem, 7.25rem in the two-row range).
- content.css: toggle and drawer placed at header height + 0.75rem, section `scroll-margin-top` at header height + 1.75rem (unchanged 80px / 96px outside the two-row range); toggle icon reserves room for its offset bars (5px vertical margin).
- Projects list: short toggle label via new `index.contexts_intro.toc_toggle` key (FR "Contextes", EN "Contexts"); the drawer keeps its full title. Tab height 285px -> 115px.

## Verification
- Headless Chrome measurements (FR/EN projects list, project detail, 390 to 1151px): 6px icon-label gap, toggle always below the header.
- Behavior script on projects list, experience detail and project detail at 390/768px: drawer opens and closes (is-open, aria-expanded, visibility), anchors land below the header.
- Light/dark screenshots before/after in .playwright-mcp/toc/.
- make check passes.

## Accepted limit
While scrolling, the 35px edge tab covers ~15px at the end of long lines (20px content padding). Accepted by Benj: no text is hidden at the top of the page and reading focuses on the middle of the screen.
<!-- SECTION:FINAL_SUMMARY:END -->
