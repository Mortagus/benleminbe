---
id: TASK-13
title: Fix the duplicated hosting website label in the legal notice
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04 21:55'
updated_date: '2026-12-05 08:57'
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
- [x] #1 The hosting website entry shows a generic term (FR and EN) and the Infomaniak link as its value, without repeating the same text
- [x] #2 The link still points to https://www.infomaniak.com and opens in a new tab with rel=noopener noreferrer
- [x] #3 make check passes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Follow the existing label/value pattern of the hosting section (company.label + company.value).
1. translations/legal.fr.yaml and legal.en.yaml: `hosting.website.label` becomes "Site web" / "Website"; add `hosting.website.value: "Infomaniak.com"`.
2. templates/pages/legal_notice.html.twig: link text uses `hosting.website.value`; href, target and rel unchanged.
3. Verify with make check and a render of /mentions-legales in FR and EN.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-05: implemented as planned. Rendered /fr/legal-notice and /en/legal-notice: `<dt>Site web</dt>` / `<dt>Website</dt>` followed by the link "Infomaniak.com" to https://www.infomaniak.com with target=_blank and rel="noopener noreferrer". make check passes, ProfessionalProfileWebTest passes. Waiting for Benj's visual check before commit.

2026-12-05: visually validated by Benj.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The hosting website entry of the legal notice repeated "Infomaniak.com" as term and link text. Following the label/value pattern of the hosting company entry, `hosting.website.label` is now "Site web" / "Website" and a new `hosting.website.value` ("Infomaniak.com") is used as link text in templates/pages/legal_notice.html.twig. href, target and rel unchanged. Verified: FR/EN render of the legal notice, make check, ProfessionalProfileWebTest.
<!-- SECTION:FINAL_SUMMARY:END -->
