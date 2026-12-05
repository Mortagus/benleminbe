---
id: TASK-11
title: Remove the trailing colon from project meta labels
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 21:55'
updated_date: '2026-12-05 08:57'
labels: []
dependencies: []
references:
  - TASK-8
  - translations/projects.fr.yaml
  - translations/projects.en.yaml
priority: low
type: chore
ordinal: 29000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found during TASK-8 on 2026-12-04. On the project detail pages, the meta block now shows labels as mono uppercase eyebrows, but the labels in the translation data end with " :" (e.g. `label: "Période :"` in translations/projects.fr.yaml), so they render as "PÉRIODE :". The colon was useful for the old inline "label: value" layout; in the new stacked layout it is noise. Content-only change in translations/projects.fr.yaml and projects.en.yaml.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 No project meta label in translations/projects.fr.yaml or projects.en.yaml ends with a colon
- [x] #2 Project detail meta blocks render the labels without a trailing colon in FR and EN
- [x] #3 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. In translations/projects.fr.yaml, strip the trailing " :" from every meta `label:` value (Période, Rôle, Organisation, Client, Stack principale, Plateformes, Volume d’activité).
2. In translations/projects.en.yaml, strip the trailing ":" from the same labels.
3. No template or test references the colon (grep checked). Verify with grep, make check and a render of one project page in FR and EN.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-05: 60 labels stripped per locale with a sed on `label: "...:"` lines. grep finds no label ending with a colon. Rendered /fr/projects/raidgbs and /en/projects/raidgbs (HTTP 200): labels show without colon. make check passes (384 JS tests), ProfessionalProfileWebTest passes (17 tests). Waiting for Benj's visual check before commit.

2026-12-05: visually validated by Benj.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Removed the trailing colon from all project meta labels (Période/Period, Rôle/Role, Organisation/Organization, Client, Stack principale/Main stack, Plateformes/Platforms, Volume d’activité/Activity volume) in translations/projects.fr.yaml and projects.en.yaml. The colon came from the old inline layout and showed as noise in the stacked mono eyebrows introduced by TASK-8. Content-only change, no template touched. Verified: grep, FR/EN render of a project page, make check, ProfessionalProfileWebTest.
<!-- SECTION:FINAL_SUMMARY:END -->
