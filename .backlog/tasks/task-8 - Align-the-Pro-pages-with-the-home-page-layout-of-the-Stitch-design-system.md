---
id: TASK-8
title: Align the Pro pages with the home page layout of the Stitch design system
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 21:02'
updated_date: '2026-12-04 22:02'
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
- [x] #1 No Pro page card uses a primary-colored left accent border
- [x] #2 Pro pages use a single card style matching the home page (surface container, 1px outline, radius-md) with no card nested inside another card
- [x] #3 Pro page sections are open: mono eyebrow and h2 on the page background, as on the home page
- [x] #4 Every Pro page header (eyebrow, h1, intro) is left-aligned with the same structure as the other pages
- [x] #5 Eyebrows and tags look the same on every Pro page
- [x] #6 Skills page validated visually by Benj before the other pages are changed
- [x] #7 Light, dark and mobile screenshots of each Pro page reviewed in .playwright-mcp/design-system/
- [x] #8 make check passes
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

About done and committed (8a7b567): card wrappers removed, prose bounded to --prose-width; Benj chose a two-column layout from 900px (heading left, text right, 1px divider between sections). No eyebrows added (the page never had any). Screenshots about-{light,dark,mobile-light,tablet-light}.png. Found while checking 900px: the header nav overlaps the site name around 900px wide; it already happens before TASK-7 (header-900-before.png), so it is out of scope here; to raise with Benj. Next: experiences + experience detail.

About follow-up committed (eead4c5): the bulleted 'useful links' list became 3 buttons (contact primary, projects and experiences secondary), aligned with the heading in the two-column layout. Benj wants to stop using bullet lists on the site ('ça fait Word'): when doing the next pages, flag remaining <ul> lists (experiences index, experience detail, project detail, contact) and propose a replacement pattern (buttons, mono-labelled rows, tags, cards) before changing content-heavy ones.

Experiences list committed (e5a4ef7). Experience detail: Benj chose (1) left-aligned page with a reading column and the table of contents as a sticky right column from 72rem (new .content-toc--column modifier, so the project detail keeps the floating TOC until its own step; the drawer toggle stays below 72rem), and (2) bullet lists 'responsibilities' and 'takeaways' replaced by numbered mono rows like the home practice panel (shared .numbered-rows component on an <ol>, numbers from a CSS counter, content unchanged). Also: meta block as mono-labelled rows without left border, overview/takeaways as open sections, technologies with the shared tag-list, associated project cards spaced and without left border.

Experience detail committed (a7e4974): shared .content-toc--column (sticky side column >= 72rem) and .numbered-rows (CSS counter, li content wrapped in a span so highlighted keywords do not split the flex row) in components/content.css; meta as mono-labelled rows; associated project title selector scoped to '> strong' because highlight_keywords renders <strong class="text-highlight">. Screenshots experience-detail-{light,dark,mobile-light,tablet-light}.png. The header overlap also shows at 1000px (pre-existing, out of scope). Next: projects list, then project detail (switch its TOC to the column modifier and replace its 5 lists after asking Benj).

Projects list committed (874476e): open intro and context sections, contexts nav moved to the sticky TOC column (template: nav and toggle are now direct children of main), project card rules scoped to .projects-page because projects.css is also imported by assets/pages/home.js (home re-checked, unchanged).

Project detail committed (6c16a35): Benj chose cards with separated rows for groups (technologies, team structure); section/subsection lists and the unstyled 'flow' pipeline use the shared numbered rows; meta as mono-labelled rows; associated experience and highlight section as plain cards. Group row separators use a 1px grid gap on an outline background (avoids a no-descending-specificity loop with .meta-list li + li). Checked on delcampe (groups, subsections) and publifund (flow). Follow-up idea, not done: every TOC now uses .content-toc--column, so the floating/faded wide-screen style of .content-toc is dead code and could be folded into the base component. Meta labels in the data end with ' :' (e.g. 'Période :'), visible in mono uppercase. Next: contact, legal notice.

Contact committed (2abb030): methods section open (card contact-panel wrapper removed), shared .eyebrow in the hero, contact cards plain (surface container, 1px outline, no left border, no gradient on the email card) in an auto-fit grid (3 columns on wide screens), details as two open sections side by side under a 1px divider, request checklist as .numbered-rows; FR/EN items rewritten as standalone labels (capitalised, no trailing ';') since they are no longer a sentence-continuing bullet list. Legal pages committed (91104ea): legal notice and privacy policy share legal.css, so both changed: <div class="card"> became <div class="legal-section">, sections are open with the about-page two-column layout from 900px and 1px dividers, dt labels are mono eyebrows. Screenshots contact-after-{light,dark,mobile}.png, legal-after-{light,dark,mobile}.png, privacy-after.png. Final checks: grep finds no 'border-left: 2px solid var(--color-primary)' in assets/styles/pages or components, no .feature-list left in templates; make check passed on each commit (pre-commit hook). Content oddity noticed, not changed: the hosting 'website' label and the link text are both 'Infomaniak.com'.

2026-12-04: Benj visually validated the contact, legal notice and privacy policy pages (including the rewritten contact request items and the privacy policy change through the shared legal.css).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Aligned every Pro page (skills, about, experiences list and detail, projects list and detail, contact, legal notice + privacy policy) with the home page layout of the Stitch design system.

What changed
- Shared components: muted section eyebrows (`.content-section .eyebrow`), new `components/tags.css` (`.tag-list`, mockup sizing), `.numbered-rows` (mono counter rows replacing bullet lists), `.content-toc--column` (sticky side table of contents from 72rem).
- Pages: sections are open (eyebrow + h2 on the page background), only grouped items are cards, a single plain card style (surface container, 1px outline, radius-md), no nested cards, no primary left borders, left-aligned headers. Bullet lists replaced by buttons (about), numbered rows (experience detail, project detail, contact) or tags. About and legal pages use a two-column heading/content layout from 900px.
- Contact request items (FR/EN) rewritten as standalone labels for the numbered rows.

Commits: 65acbf1 skills, 8a7b567 + eead4c5 about, e5a4ef7 experiences, a7e4974 experience detail, 874476e projects, 6c16a35 project detail, 2abb030 contact, 91104ea legal pages.

Verification: make check passed on every commit (composer, lints, stylelint, eslint, 384 vitest tests); light/dark/mobile screenshots reviewed for each page in .playwright-mcp/design-system/; skills validated by Benj before the rest, other pages validated or delegated by Benj.

Out of scope / follow-ups: header nav overlaps the site name around 900–1000px (pre-existing); mobile TOC toggle label overlap on projects list; project meta labels end with ' :' in data; base floating `.content-toc` wide-screen style is now dead code; duplicated 'Infomaniak.com' label/link in the legal notice.
<!-- SECTION:FINAL_SUMMARY:END -->
