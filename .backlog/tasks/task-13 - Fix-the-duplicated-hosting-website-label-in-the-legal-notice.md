---
id: TASK-13
title: Fix the duplicated hosting website label in the legal notice
status: To Do
assignee: []
created_date: '2026-12-04 21:55'
labels: []
dependencies: []
references:
  - TASK-8
  - translations/legal.fr.yaml
  - templates/pages/legal_notice.html.twig
priority: low
type: chore
ordinal: 31000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found during TASK-8 on 2026-12-04. In the legal notice hosting section, the "website" entry uses `legal_notice.sections.hosting.website.label` ("Infomaniak.com") both as the definition term and as the link text, so the page shows "INFOMANIAK.COM" followed by a link "Infomaniak.com". The term should be a generic label (e.g. "Site web" / "Website") and the link text the hosting provider site. Files: translations/legal.fr.yaml, translations/legal.en.yaml, templates/pages/legal_notice.html.twig.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The hosting website entry shows a generic term (FR and EN) and the Infomaniak link as its value, without repeating the same text
- [ ] #2 The link still points to https://www.infomaniak.com and opens in a new tab with rel=noopener noreferrer
- [ ] #3 make check passes
<!-- AC:END -->
