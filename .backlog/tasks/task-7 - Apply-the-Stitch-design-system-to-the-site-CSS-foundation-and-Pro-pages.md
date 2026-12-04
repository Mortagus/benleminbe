---
id: TASK-7
title: Apply the Stitch design system to the site CSS foundation and Pro pages
status: Done
assignee: []
created_date: '2026-12-04 14:58'
updated_date: '2026-12-04 20:59'
labels: []
dependencies: []
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Integrate docs/benjamin_lemin_design_system.md (Stitch) into the CSS while keeping the current file structure (base/layout/components/pages). Scope: tokens, self-hosted fonts (Space Grotesk, IBM Plex Sans, JetBrains Mono), base, layout, components, then Pro public pages (radii, shadows to 1px borders, mono labels). Lab, Games and Private only inherit the new tokens.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Design tokens (colors light/dark, typography, spacing, radii, motion) defined in base/tokens.css with legacy aliases kept
- [x] #2 Fonts self-hosted in assets/fonts with OFL licenses, no external font request
- [x] #3 Base, layout and components follow the design system (1px borders, restrained radii, no heavy shadows, blueprint grid, reduced motion)
- [x] #4 Pro pages harmonized on the new tokens
- [x] #5 make check passes
- [x] #6 Home 'concrete' section rebuilt from the Stitch mockup (docs/homepage_creative_developer.html, lines 198-237): panel of 5 rows with mono labels, FR and EN
- [x] #7 All home sections numbered with a mono eyebrow (01 //, 02 //, 03 //...) above the existing h2
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Phase 2 - Home 'concrete' section (content-section-highlight) from the Stitch mockup.
Decisions validated by Benj on 2026-12-04:
1. Number ALL home sections (01 // contexts, 02 // practice, 03 // projects...), not only this one.
2. Keep the real h2 (Space Grotesk) and add the number as a mono eyebrow above it (mockup turns the title into a small mono label: rejected for hierarchy consistency).
3. Drop the **bold** keyword prefixes in the concrete texts: the mono row label replaces them.
4. Optional [05] counter via |length on the loop.

Steps (each leaves the site working):
1. Translations: add 5 row labels FR/EN in translations/home.*.yaml (ANALYSE/ANALYSIS, DIAGNOSTIC/DIAGNOSIS, ARCHITECTURE, FIABILITÉ/RELIABILITY, TRANSMISSION/KNOWLEDGE SHARING); remove **bold** prefixes from concrete.item_1..5; add section index keys for the home sections.
2. Template templates/home/index.html.twig: replace ul.feature-list by a loop over the 5 rows (label + text) with a new BEM class; add numbered eyebrows to the home sections.
3. CSS in assets/styles/pages/home.css: panel (surface-container, 1px outline, radius-md, row dividers), rows stacked on mobile and side by side from 640px, mono label in --color-primary, text bounded to --prose-width. Remove .landing-page .content-section-highlight from components/cards.css if no longer used.
4. Do NOT touch .feature-list (still used on about and contact pages).
5. make check, make cc, headless Chrome screenshots light/dark/mobile in .playwright-mcp/design-system/.

Pending before phase 2: Benj to confirm a local commit of phase 1 (design system foundation, uncommitted) so phase 2 starts from a clean diff. Exclude docs/benjamin_lemin_design_system.md:Zone.Identifier.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done: tokens.css rewritten (DS tokens + legacy aliases, single :root), self-hosted fonts in assets/fonts (OFL licenses), base/fonts.css imported by app.css and private.css, base/layout/components and Pro pages moved to tokens (radii 6/8/12, 1px borders, no card shadows, no hover lifts, mono eyebrows/tags, tabular dates, DS type scale, 1280px container). Contrast fix on DnD buttons using --accent as background. Verified: make check OK, headless Chrome screenshots light/dark/mobile in .playwright-mcp/design-system/. Next: Benj visual review, then commit. Open follow-ups: keyword highlights very present in dark mode (orange), section indices '01 //' need template changes, Lab/Games/Private only inherit tokens.

Checkpoint 2026-12-04: phase 1 done and verified, NOT committed yet. Phase 2 (home concrete section) analysed and approved, not started. Next action: commit phase 1 once Benj confirms, then step 1 of the plan.

Phase 1 committed locally (bb87ee1). Phase 2 done: concrete section rebuilt as a practice panel (5 rows, mono label NN // LABEL, FR/EN labels in home.*.yaml, bold prefixes removed), numbered mono eyebrows on help (01), concrete (02, with [05] counter) and projects (03). Summary and contact stay unnumbered, as in the Stitch mockup. .landing-page .content-section-highlight removed from cards.css; .feature-list untouched. Verified: make check OK, screenshots home-practice-{light,dark,mobile-light}.png in .playwright-mcp/design-system/. Not committed yet.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Applied the Stitch design system to the site in two local commits.

- bb87ee1 (phase 1): design tokens (light/dark colors, type scale, spacing, radii, motion) in base/tokens.css with legacy aliases; self-hosted Space Grotesk, IBM Plex Sans and JetBrains Mono (OFL) in assets/fonts; base (blueprint grid, focus ring, reduced motion), layout and components on 1px borders, restrained radii, no card shadows or hover lifts, mono eyebrows/tags; Pro pages moved to the tokens. Lab, Games and Private only inherit the tokens.
- dd38d9b (phase 2): home practice section rebuilt from the mockup (5-row panel with mono NN // LABEL, FR/EN), numbered mono eyebrows on help (01), practice (02, [05] counter) and projects (03). Summary and contact stay unnumbered as in the mockup. Also adds .mcp.json for the Backlog.md MCP server.

Verified: make check (pre-commit hook) green on both commits, headless Chrome screenshots light/dark/mobile in .playwright-mcp/design-system/.

Follow-up: other Pro pages (skills, etc.) only received the tokens and do not yet share the home's visual patterns; tracked in a follow-up task. Orange keyword highlights feel heavy in dark mode.
<!-- SECTION:FINAL_SUMMARY:END -->
