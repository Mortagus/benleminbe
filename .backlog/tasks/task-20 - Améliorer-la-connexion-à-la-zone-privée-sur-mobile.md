---
id: TASK-20
title: Améliorer la connexion à la zone privée sur mobile
status: To Do
assignee: []
created_date: '2026-12-23T15:39:36Z'
updated_date: '2026-12-23T16:23:15Z'
field_updated_at:
  content: '2026-12-23T16:23:15.896Z'
labels:
  - private
  - ux
  - accessibility
dependencies: []
references:
  - templates/private/login.html.twig
  - assets/scripts/private/webauthn.js
  - tests/Functional/Private/PrivateSecurityWebTestCase.php
documentation:
  - docs/private/private-passkeys.md
priority: medium
type: enhancement
ordinal: 38000
workflow_history:
  - at: '2026-12-23T15:39:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Se connecter à la zone privée depuis un téléphone est peu pratique, notamment avec un gestionnaire de passkeys comme Proton Pass.

Constats tirés de la lecture du code le 2026-12-23, à confirmer sur captures :
- la passkey n’est proposée qu’après un appui sur le bouton : le champ utilisateur n’active pas l’autofill des passkeys et le JavaScript ne fait pas d’appel conditionnel ;
- l’`autofocus` du champ « Utilisateur » peut ouvrir le clavier dès l’arrivée sur la page ;
- le formulaire par mot de passe, qui est la solution de secours, est toujours déplié ;
- les textes citent Windows Hello, Face ID, Touch ID et FIDO2, mais aucun gestionnaire de mots de passe, et les erreurs du navigateur sont affichées telles quelles.

Commencer par un audit du parcours sur mobile avec la skill `product-audit`. Il peut conduire à ajuster les critères ci-dessous, avec l’accord de Benj.

Le site ne peut pas forcer l’ouverture de Proton Pass : le choix du gestionnaire revient au téléphone et au navigateur. Plusieurs tests fonctionnels se connectent via le formulaire classique (`form.private-form`, voir TASK-15).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Un audit du parcours de connexion sur mobile, avec captures, est résumé dans la tâche avant toute modification
- [ ] #2 Sur un navigateur compatible, les passkeys disponibles sont proposées par l’autofill du champ utilisateur, sans appui préalable sur le bouton
- [ ] #3 Le bouton passkey fonctionne toujours, y compris quand le navigateur ne gère pas l’autofill des passkeys
- [ ] #4 L’arrivée sur la page n’ouvre pas le clavier du téléphone
- [ ] #5 Le formulaire par mot de passe est replié par défaut, accessible au clavier, et visible d’emblée après un échec d’identifiants
- [ ] #6 Les textes mentionnent les gestionnaires de mots de passe, et une annulation ou un échec de passkey affiche un message clair en français avec la marche à suivre
- [ ] #7 La connexion par passkey avec Proton Pass est vérifiée par Benj sur son téléphone
- [ ] #8 make check et make test_php passent
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checkpoint du 2026-12-23 (rien n’est implémenté). TASK-19 est terminée et déployée : la connexion se fait toujours sur https://benlemin.be, y compris en partant de www ou de HTTP.

Points relevés dans le code, à prendre en compte :
- la route des options de connexion passkey est limitée à 10 requêtes par 5 minutes (private_passkey_login_options dans config/packages/framework.yaml). Un appel conditionnel au chargement de la page en consommerait une à chaque visite : à traiter dans le plan ;
- les options sont stockées en session : vérifier que l’appel conditionnel et le bouton n’écrasent pas mutuellement leur challenge ;
- WebAuthn est lié au domaine et à HTTPS : l’essai avec Proton Pass sur le téléphone de Benj (critère 7) demandera sans doute un déploiement ;
- les tests fonctionnels et MusicWebTestCase s’appuient sur form.private-form : garder ce formulaire dans le HTML même replié.

Prochaine action : lancer la skill product-audit sur /private/login en taille mobile (captures dans .playwright-mcp/), puis présenter les constats à Benj avant toute modification.
<!-- SECTION:NOTES:END -->
