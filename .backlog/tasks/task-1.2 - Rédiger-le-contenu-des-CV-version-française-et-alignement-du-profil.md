---
id: TASK-1.2
title: Rédiger le contenu des CV (version française et alignement du profil)
status: To Do
assignee: []
created_date: '2026-12-07 14:32'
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
- [ ] #1 Un CV français existe dans cv/cv.fr.yaml et son PDF est généré ; /fr/cv sert la version française.
- [ ] #2 Les CV français et anglais ne présentent plus de disponibilité freelance, de capacité à facturer, de numéro de TVA ni de statut indépendant actuel.
- [ ] #3 Les CV présentent le profil de développeur web expérimenté / experienced web developer et la recherche d'opportunités professionnelles salariées sans inventer de conditions de contrat ou de disponibilité.
- [ ] #4 Les expériences historiques de consultance sont conservées ; le coaching est présenté comme toujours en cours depuis 10/2021, principalement via Superprof, avec Apprentus et Malt comme plateformes historiques.
- [ ] #5 Le texte extrait des PDF français et anglais est vérifié.
<!-- AC:END -->
