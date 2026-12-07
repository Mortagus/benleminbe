---
id: TASK-1.1
title: Générer les CV PDF publics depuis le site et rationaliser leurs URL
status: Done
assignee:
  - claude
created_date: '2026-09-22 07:45'
updated_date: '2026-12-07 14:45'
labels:
  - content
  - cv
  - public-site
dependencies: []
documentation:
  - docs/content-workflow.md
  - src/Public/Service/CvProvider.php
modified_files:
  - cv/README.md
  - cv/cv.en.yaml
  - cv/flowcv/
  - cv/build/cv.en.pdf
  - cv/build/cv.en.fingerprint
  - src/Public/Service/CvProvider.php
  - src/Command/GenerateCvCommand.php
  - src/Public/Controller/CvController.php
  - src/Public/Controller/HomeController.php
  - templates/home/index.html.twig
  - tests/Unit/Public/Service/CvProviderTest.php
  - tests/Functional/Public/CvWebTest.php
  - makefile
  - composer.json
  - composer.lock
  - docs/content-workflow.md
  - docs/deployment-and-verification.md
  - README.md
parent_task_id: TASK-1
priority: high
type: task
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Actualiser les quatre CV PDF publics et choisir une source éditable durable, sans mélanger leur refonte avec les pages professionnelles. Décisions définitives : recherche salariée, développeur web expérimenté / experienced web developer, aucune disponibilité freelance actuelle ; coaching toujours en cours depuis 10/2021, Superprof principal, Apprentus et Malt historiques. L’actualisation et la rationalisation des PDF restent un chantier séparé.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le rendu du CV vit dans le site : YAML RenderCV et thème copiés dans cv/, destination du futur YAML français définie, workflow de copie et de régénération documenté.
- [x] #2 app:cv:generate ne régénère un PDF que si son YAML ou le thème a changé (--force pour tout régénérer), et make check échoue si un PDF versionné ne correspond plus à ses sources.
- [x] #3 /{_locale}/cv sert le PDF de la langue demandée, avec repli sur l'anglais tant que la version française n'existe pas ; les liens du site pointent vers cette route.
- [x] #4 Les anciens PDF de public/files/cv/ sont retirés et leurs URL redirigent en 301 vers la nouvelle route.
- [x] #5 Le texte extrait du PDF anglais généré est vérifié et la route est couverte par des tests fonctionnels.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Decisions (Benj, 2026-12-07):
- CV source material stays in the private CV project (/home/mortagus/projects/cv, super-cv/ + YAML authoring). The site becomes the source of the RENDER: Benj copies the RenderCV YAML and the flowcv theme into the site after a relevant change.
- Production has Python 3.9.2 but RenderCV 2.8 requires Python >= 3.12: PDFs are generated locally and committed, together with a fingerprint of their inputs. No CV tooling in production.
- French CV out of scope for this task: only a clear destination is defined now. Until it exists, /fr/cv serves the English PDF.
- Old PDFs in public/files/cv/ are removed and their URLs redirected (301) to the new route.

Layout (theme must sit next to the YAML, RenderCV requirement verified):
- cv/cv.en.yaml (copied from the CV project rendercv/benjamin_lemin_cv.yaml), cv/cv.fr.yaml later
- cv/flowcv/ (copied theme)
- cv/build/cv.<locale>.pdf + cv/build/cv.<locale>.fingerprint (committed)
- cv/README.md (FR): where to drop files, how to regenerate

Steps:
1. Copy YAML + theme, only publishable files (never super-cv/ or docs/ from the private repo).
2. Fingerprint service: sha256 over the YAML and every theme file (sorted relative paths + content). Unit tested.
3. Command app:cv:generate [locales] [--force] [--check]: renders only stale or missing locales through RenderCV (symfony/process, pending approval), Typst/intermediate files in a temp dir; --check exits non-zero when a committed PDF no longer matches its inputs (no RenderCV needed). make cv target; --check added to make check so the pre-commit hook blocks a stale PDF.
4. Route /{_locale}/cv (cv_download): BinaryFileResponse inline, filename Benjamin_Lemin_CV_<locale>.pdf, ETag = fingerprint, fallback fr -> en. CvProvider and home template use the route; tracking unchanged.
5. Delete the 4 PDFs from public/files/cv/; route /files/cv/{filename} redirects 301 to cv_download (locale from the _fr/_en suffix).
6. Functional tests for the route and the redirects; docs (cv/README.md, docs/content-workflow.md, deployment doc); make check.

Risks: committed PDF drifts from sources if regenerated without RenderCV -> covered by --check in make check. RenderCV upgrade does not change the fingerprint -> use --force.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-07: Benj approved symfony/process and moved the content criteria (FR CV, positioning, coaching wording) to TASK-1.2 (option b). AC rewritten to cover the rendering pipeline only.

2026-12-07 implementation done, not committed yet (waiting for Benj's review):
- cv/cv.en.yaml + cv/flowcv/ copied verbatim from the CV project (no super-cv/ or docs/ content). cv/README.md documents the copy/regenerate workflow; cv/cv.fr.yaml is the destination for the French CV (TASK-1.2).
- CvProvider now owns the cv/ directory: source locales, fingerprint (sha256 of cv.<locale>.yaml + every file in cv/ subdirectories except build/), stored fingerprint, getCv() with English fallback.
- app:cv:generate [locales] [--force] [--check] [--rendercv=...]: renders through symfony/process in a temp dir, copies only the PDF + fingerprint into cv/build/. make cv target; make check runs --check (pre-commit hook blocks a stale PDF).
- CvController: /{_locale}/cv inline PDF, ETag = fingerprint prefix, max-age 3600, 304 on If-None-Match; /files/cv/{filename}.pdf -> 301 (locale from the _fr suffix, else en). The 4 old PDFs removed from public/files/cv/. Home links use path('app_cv', {v: version}); tracking untouched.
- symfony/process was already a transitive dev dependency (8.1.0); now a direct require at 8.2.0, no other package changed.

Validation: make check passed (includes the new CV check, 384 Vitest tests). New tests: CvProviderTest (7) + CvWebTest (8), all green. Stale detection checked by editing the theme (check exit 1) and reverting (exit 0). Missing executable gives an install hint. pdftotext of cv/build/cv.en.pdf is identical to a render done in the CV project; 2 pages. Apache .htaccess routes missing files to index.php, so the legacy URLs reach the redirect route.
Full PHPUnit: 9 errors in Private MusicWebTest ('selected node does not have a form ancestor'), reproduced identically on unchanged HEAD in a worktree: pre-existing, unrelated.
Markdown: cv/README.md formatted with Prettier; lint:md still fails on 22 pre-existing files, none touched here.

Next: Benj reviews, then commit.

Reviewed and approved by Benj on 2026-12-07, committed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
CV PDFs are now rendered from the site with RenderCV and served from a stable route.

- `cv/` holds `cv.en.yaml` and the `flowcv/` theme copied from the private CV project (content is still written there), plus the committed PDFs and their source fingerprints in `cv/build/`. `cv/cv.fr.yaml` is the destination of the French CV (TASK-1.2). Workflow in `cv/README.md`.
- `app:cv:generate` (`make cv`) renders only the locales whose YAML or theme changed (`--force` to render everything); `--check` runs in `make check` and fails on a stale PDF. PDFs are generated locally because production has Python 3.9 and RenderCV 2.8 needs 3.12.
- `/{_locale}/cv` serves the PDF inline with an ETag, falling back to English; the home links use it. The 4 old PDFs are removed and `/files/cv/*.pdf` redirects 301 to the new route.
- New direct dependency: `symfony/process` (approved by Benj).

Verification: `make check` passed; CvProviderTest (7) and CvWebTest (8) green; stale detection exercised by editing the theme; extracted PDF text identical to a render in the CV project.

Not covered: the full PHPUnit suite has 9 pre-existing errors in Private MusicWebTest (same on unchanged HEAD), tracked separately. Content criteria (French CV, positioning, coaching wording) moved to TASK-1.2.
<!-- SECTION:FINAL_SUMMARY:END -->
