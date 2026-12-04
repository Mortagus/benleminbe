---
id: TASK-11
title: Remove the trailing colon from project meta labels
status: To Do
assignee: []
created_date: '2026-12-04 21:55'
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
- [ ] #1 No project meta label in translations/projects.fr.yaml or projects.en.yaml ends with a colon
- [ ] #2 Project detail meta blocks render the labels without a trailing colon in FR and EN
- [ ] #3 make check passes
<!-- AC:END -->
