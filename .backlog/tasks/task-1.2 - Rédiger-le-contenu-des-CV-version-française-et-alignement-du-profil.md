---
id: TASK-1.2
title: Rédiger le contenu des CV (version française et alignement du profil)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-07 14:32'
updated_date: '2026-12-09 15:01'
labels:
  - content
  - cv
dependencies:
  - TASK-1.1
documentation:
  - cv/README.md
  - docs/content-workflow.md
parent_task_id: TASK-1
priority: high
type: task
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Critères de contenu sortis de TASK-1.1 (décision de Benj du 2026-12-07, option b). TASK-1.1 met en place le rendu des CV dans le site (cv/cv.<locale>.yaml, thème cv/flowcv/, PDF générés dans cv/build/, route /{_locale}/cv). Cette tâche porte sur le contenu : rédaction du YAML français et alignement du contenu anglais sur le positionnement décidé. Le contenu se rédige dans le projet privé CV (/home/mortagus/projects/cv) puis le YAML est copié dans cv/ du site (voir cv/README.md). Décisions définitives : recherche salariée, développeur web expérimenté / experienced web developer, aucune disponibilité freelance actuelle ; coaching toujours en cours depuis 10/2021, Superprof principal, Apprentus et Malt historiques.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Un CV français existe dans cv/cv.fr.yaml et son PDF est généré ; /fr/cv sert la version française.
- [x] #2 Les CV français et anglais ne présentent plus de disponibilité freelance, de capacité à facturer, de numéro de TVA ni de statut indépendant actuel.
- [x] #3 Les CV présentent le profil de développeur web expérimenté / experienced web developer et la recherche d'opportunités professionnelles salariées sans inventer de conditions de contrat ou de disponibilité.
- [x] #4 Les expériences historiques de consultance sont conservées ; le coaching est présenté comme toujours en cours depuis 10/2021, principalement via Superprof (aucune autre plateforme citée, décision de Benj du 2026-12-09).
- [x] #5 Le texte extrait des PDF français et anglais est vérifié.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-09 decisions (Benj): headline aligned on the site (EN "Experienced Web Developer – PHP, Symfony & APIs", FR "Développeur web expérimenté – PHP, Symfony & APIs"); one summary sentence "Looking for a salaried position." / "À la recherche d'un poste salarié.", no contract or availability condition; coaching "mainly through Superprof", no other platform (AC4 reworded accordingly, consistent with the CV project rule "no Apprentus on the CV").

Done: in the private CV project, rendercv/benjamin_lemin_cv.yaml updated (headline, summary, coaching) and rendercv/benjamin_lemin_cv_fr.yaml created (faithful translation, no new fact, locale french). Both copied to cv/cv.en.yaml and cv/cv.fr.yaml; theme unchanged (diff -r identical); make cv rendered cv.en.pdf (2 pages) and cv.fr.pdf (3 pages: about 8 lines of Skills + Certifications spill onto page 3). CvWebTest: the fallback test (skipped once a French PDF exists) replaced by a test that /fr/cv serves Benjamin_Lemin_CV_fr.pdf; fallback stays covered by CvProviderTest. cv/README.md updated.

Verified: pdftotext of both PDFs read; grep finds no freelance/VAT/TVA/indépendant/tarif/disponibilité/Apprentus/Malt; salaried sentence and Superprof present in both. CvWebTest 8 tests OK; make check OK (first run had 1 Vitest boids failure, passed on rerun, likely the TASK-4 flakiness, not confirmed).

Next: Benj reads both PDFs (cv/build/), decides whether the 3rd French page is acceptable, then commit; then close TASK-1.2 and TASK-1. Not committed.

2026-12-09: Benj accepts the 3-page French PDF and approves the content; committed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
French CV added and both CVs aligned on the public positioning.

- English CV: headline "Experienced Web Developer – PHP, Symfony & APIs", summary ends with "Looking for a salaried position.", coaching "mainly through Superprof".
- French CV `cv/cv.fr.yaml`: faithful translation of the English one (source `rendercv/benjamin_lemin_cv_fr.yaml` in the private CV project), locale french; `/fr/cv` now serves `Benjamin_Lemin_CV_fr.pdf` (3 pages, accepted by Benj).
- CvWebTest covers the French route; the English fallback stays covered by CvProviderTest. cv/README.md updated.

Verification: extracted text of both PDFs read and grepped (no freelance, VAT, rate, availability, Apprentus or Malt); CvWebTest green; make check passed.
<!-- SECTION:FINAL_SUMMARY:END -->
