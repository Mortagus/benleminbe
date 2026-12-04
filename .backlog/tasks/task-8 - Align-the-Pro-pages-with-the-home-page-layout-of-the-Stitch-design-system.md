---
id: TASK-8
title: Align the Pro pages with the home page layout of the Stitch design system
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-04 21:02'
updated_date: '2026-12-04 21:07'
labels: []
dependencies: []
references:
  - TASK-7
documentation:
  - docs/benjamin_lemin_design_system.md
  - docs/homepage_creative_developer.html
type: enhancement
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-7 applied the Stitch design system (docs/benjamin_lemin_design_system.md, mockup docs/homepage_creative_developer.html). The home page now matches the mockup, but the other Pro pages (skills, about, experiences and detail, projects and detail, contact, legal notice) only received the new tokens: each page CSS still carries its own card vocabulary from the old design, so they no longer look like the home page. Observed on 2026-12-04: thick primary-colored left border on cards in 9 page stylesheets, cards nested in cards (white panel with beige sub-cards), whole sections wrapped in large panels, centered page header on skills, inconsistent eyebrow colors and tag styles, detail pages mixing left borders, top-bordered subheadings and a faded table of contents.

Decisions validated by Benj on 2026-12-04:
1. Sections are open like on the home page: mono eyebrow and h2 sit on the page background, only grouped items are cards.
2. No section numbering outside the home page: existing eyebrows (EXPERTISE PRINCIPALE, SYNTHÈSE...) stay, as mono muted labels without a number.
3. Work page by page: skills first together with the shared rules, Benj validates the result visually, then the other pages, one commit per page.

Lab, Games and Private are out of scope. FR and EN texts must stay complete.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 No Pro page card uses a primary-colored left accent border
- [ ] #2 Pro pages use a single card style matching the home page (surface container, 1px outline, radius-md) with no card nested inside another card
- [ ] #3 Pro page sections are open: mono eyebrow and h2 on the page background, as on the home page
- [ ] #4 Every Pro page header (eyebrow, h1, intro) is left-aligned with the same structure as the other pages
- [ ] #5 Eyebrows and tags look the same on every Pro page
- [x] #6 Skills page validated visually by Benj before the other pages are changed
- [ ] #7 Light, dark and mobile screenshots of each Pro page reviewed in .playwright-mcp/design-system/
- [ ] #8 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Step 1 - Shared rules + skills page (then stop for Benj's visual validation, AC #6).
- components/content.css: make section eyebrows muted explicitly (`.content-section .eyebrow`), page header eyebrows stay primary. Today the muted color only comes from `.content-section p` winning by specificity.
- New components/tags.css imported by app.css: generic `.tag-list` moved out of skills.css, sized like the mockup stack tags (mono 12px, 4px 10px padding, radius-sm, surface-container-low, 1px outline). Later pages reuse it.
- templates/pages/skills.html.twig: drop the `card skills-panel` wrappers so sections are open (eyebrow + h2 + intro on the page background); inner articles become `.card` (white, one level only); summary stays a single closing card like the home contact block, without `card--accent`.
- assets/styles/pages/skills.css: left-aligned header, no left accent borders, no bg-soft sub-cards, no card--accent, categories aligned to the top.
- Verify: make check, make cc, screenshots light/dark/mobile in .playwright-mcp/design-system/. Commit after Benj's OK.

Step 2 - Remaining pages, one commit each, same rules: about, experiences + experience detail, projects + project detail, contact, legal notice. Re-check the shared header structure when doing about/experiences (possible shared page-header rule if the pages converge).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Step 1 implemented, not committed, waiting for Benj's visual validation (AC #6). Skills: sections open (card skills-panel wrappers removed), inner articles are plain .card, summary is a single .card without accent, header left-aligned, hero facts as plain cards, no left borders, page gap 3.5rem (closer to the home 56px), 'beyond the code' grid fixed to 3/2/1 columns (auto-fit gave 4+2 orphans once the panel padding was gone), summary paragraphs spacing tightened. Shared: components/tags.css (.tag-list, mockup sizing, tag-list--large dropped), .content-section .eyebrow muted in content.css. Verified: make check OK, screenshots skills-{light,dark,mobile-light}.png in .playwright-mcp/design-system/.

2026-12-04: Benj validated the skills page visually. Committing skills + shared rules, then about.
<!-- SECTION:NOTES:END -->
