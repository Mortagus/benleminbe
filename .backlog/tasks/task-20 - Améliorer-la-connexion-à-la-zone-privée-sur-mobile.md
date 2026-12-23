---
id: TASK-20
title: Améliorer la connexion à la zone privée sur mobile
status: Done
assignee: []
created_date: '2026-12-23T15:39:36Z'
updated_date: '2026-12-23T17:19:50Z'
field_updated_at:
  status: '2026-12-23T17:19:50.590Z'
  content: '2026-12-23T17:19:50.590Z'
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
modified_files:
  - templates/private/login.html.twig
  - assets/scripts/private/webauthn.js
  - assets/styles/private/private-forms.css
  - docs/private/private-passkeys.md
  - tests/Functional/Private/PrivateSecurityWebTest.php
  - tests/js/private/webauthn.test.js
priority: medium
type: enhancement
ordinal: 38000
workflow_history:
  - at: '2026-12-23T15:39:37Z'
    status: To Do
  - at: '2026-12-23T16:33:08Z'
    checked: {ac: [1]}
  - at: '2026-12-23T16:51:57Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T16:54:55Z'
    checked: {ac: [3, 4, 6]}
  - at: '2026-12-23T17:19:45Z'
    checked: {ac: [2]}
  - at: '2026-12-23T17:19:50Z'
    from: In Progress
    status: Done
    checked: {ac: [6, 7]}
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
- [x] #1 Un audit du parcours de connexion sur mobile, avec captures, est résumé dans la tâche avant toute modification
- [x] #2 L’arrivée sur la page n’ouvre pas le clavier du téléphone
- [x] #3 Le formulaire par mot de passe est replié par défaut, accessible au clavier, et visible d’emblée après un échec d’identifiants
- [x] #4 Les textes mentionnent les gestionnaires de mots de passe, et une annulation ou un échec de passkey affiche un message clair en français avec la marche à suivre
- [x] #5 make check et make test_php passent
- [x] #6 La connexion par passkey est vérifiée par Benj sur son téléphone, avec le gestionnaire de passkeys du téléphone
- [x] #7 Le bouton passkey reste le chemin principal : un appui ouvre la demande de passkey du téléphone
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
## Parcours visé
Charger la page, appuyer sur le bouton passkey, déverrouiller Proton Pass. Le mot de passe reste en secours, replié.

## Étapes
1. `templates/private/login.html.twig`
   - Retirer l'autofocus à l'arrivée.
   - Placer `form.private-form` dans un `<details>` natif, replié par défaut et ouvert après un échec d'identifiants, avec le focus sur le mot de passe.
   - Citer les gestionnaires de mots de passe, tutoyer partout, ajouter `role="status"` au message passkey.
2. `assets/scripts/private/webauthn.js`
   - Un seul message français si la demande de passkey échoue ou est annulée : réessayer ou utiliser le mot de passe.
   - Garder le message affiché pendant l'attente et si WebAuthn manque.
   - Rendre le focus au bouton après un échec.
3. `assets/styles/private/`, limité à la page de connexion : champs à 16 px, boutons d'au moins 44 px, espaces entre les blocs, bouton désactivé reconnaissable.

## Ce qui ne change pas
- Pas d'autofill des passkeys, pas d'appel au chargement.
- Aucun changement PHP : limite de requêtes, challenges et réponses du serveur restent tels quels.

## Tests
- Vitest : échec ou annulation, WebAuthn absent, retour du focus.
- PHPUnit : formulaire replié à l'arrivée, déplié après un échec, pas d'autofocus à l'arrivée.
- `make check`, `make test_php`, puis nouvelles captures aux deux tailles.

## Fin
- Mettre à jour `docs/private/private-passkeys.md`.
- Déploiement par Benj, puis essai avec Proton Pass sur son téléphone.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checkpoint du 2026-12-23 (rien n’est implémenté). TASK-19 est terminée et déployée : la connexion se fait toujours sur https://benlemin.be, y compris en partant de www ou de HTTP.

Points relevés dans le code, à prendre en compte :
- la route des options de connexion passkey est limitée à 10 requêtes par 5 minutes (private_passkey_login_options dans config/packages/framework.yaml). Un appel conditionnel au chargement de la page en consommerait une à chaque visite : à traiter dans le plan ;
- les options sont stockées en session : vérifier que l’appel conditionnel et le bouton n’écrasent pas mutuellement leur challenge ;
- WebAuthn est lié au domaine et à HTTPS : l’essai avec Proton Pass sur le téléphone de Benj (critère 7) demandera sans doute un déploiement ;
- les tests fonctionnels et MusicWebTestCase s’appuient sur form.private-form : garder ce formulaire dans le HTML même replié.

Prochaine action : lancer la skill product-audit sur /private/login en taille mobile (captures dans .playwright-mcp/), puis présenter les constats à Benj avant toute modification.

Audit mobile du 2026-12-23 (product-audit, site local, Chrome 159 en émulation 390x844 et 360x640). Aucun code modifié. Captures : .playwright-mcp/task-20-login/ (dossier non versionné).

Verdict : la connexion est possible et le bouton passkey est visible sans défiler. Le principal frein est l’échec ou l’annulation de la passkey, qui laisse sans explication utile.

Constats du ticket :
- passkey proposée seulement après appui : confirmé (aucune requête d’options au chargement, autocomplete="username" seul) ;
- autofocus sur « Utilisateur » : focus confirmé à l’arrivée, y compris avec ?expired=1 ; l’ouverture réelle du clavier reste à vérifier sur téléphone ;
- formulaire de secours toujours déplié : confirmé ;
- textes sans gestionnaire de mots de passe et erreurs brutes du navigateur : confirmé (390-02b, 360-02b : message anglais avec une URL du W3C).

Autres constats :
- passkey inconnue du serveur : « Operation impossible. », sans marche à suivre (390-02c) ;
- navigateur sans WebAuthn : le message disparaît après 2,5 s et le bouton désactivé garde son apparence active (390-02d, 390-02e) ; même disparition du message pendant l’attente du gestionnaire (390-02a-passkey-en-cours-3s) ;
- message de statut sans role ni aria-live, et focus renvoyé sur body après l’appui, au clavier aussi ;
- champs en 15 px (zoom probable sur iOS), boutons de 37 px de haut, blocs collés les uns aux autres, tutoiement et vouvoiement mélangés, accents manquants.

Points des notes précédentes :
- limite de 10 requêtes : confirmée, la 11e renvoie 429 (390-02f) ; un appel conditionnel au chargement en consommerait une par visite ;
- challenges : pas d’écrasement, chacun a sa clé en session (deux challenges demandés, le premier utilisé ensuite : options retrouvées, rejet seulement à la recherche du credential) ;
- côté navigateur, un appel conditionnel en attente bloque le bouton (« OperationError: A request is already pending ») s’il n’est pas annulé avant par AbortController.

Critères : #2 et #5 se contredisent, car l’autofill ne peut pas s’afficher sur un champ utilisateur replié. Arbitrage de Benj attendu.

Limites : l’unique essai de mot de passe erroné a été envoyé mais son écran n’a pas été capturé ; 390-03b et 360-03b sont des reconstitutions avec le balisage du template. Proton Pass, clavier réel, zoom iOS et lecteur d’écran non testés ; connexion passkey réussie non testée.

Décision de Benj du 2026-12-23 : pas d’autofill des passkeys. Le parcours voulu est : charger la page, appuyer sur le bouton passkey, déverrouiller Proton Pass. L’ancien critère #2 est retiré et l’ancien #3 est reformulé en fin de liste ; les numéros cités dans les notes précédentes sont ceux d’avant ce changement. Le formulaire de secours est replié au chargement.
Gravité revue : Benj est le seul utilisateur, donc les messages peu clairs sont un point mineur. Un seul message d’échec en français suffit.

Implémentation du 2026-12-23 selon le plan, non commitée et non déployée. make check et make test_php passent (423 tests JS, 154 tests PHP). Captures après changement : .playwright-mcp/task-20-login/apres/, dont l’échec d’identifiants réel.
À savoir : les messages passkey ne disparaissent plus après 2,5 s ; la page de gestion des passkeys partage ce code et en profite aussi.
Prochaine action : déploiement, puis essai de Benj sur son téléphone pour les critères #2 (clavier), #5 et #7 (Proton Pass).

Essai de Benj en production le 2026-12-23, Chrome sur Android : clavier fermé à l’arrivée, connexion par mot de passe, création d’une passkey sur le téléphone, puis connexion avec cette passkey. Tout fonctionne.
La passkey a été créée avec le gestionnaire de Google : Proton Pass n’a pas été testé. Son choix dépend des réglages d’Android et non du site, donc les critères qui citaient Proton Pass ont été reformulés avec l’accord de Benj.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La page de connexion privée met en avant le bouton passkey : formulaire par mot de passe replié, aucun champ sélectionné à l’arrivée, message d’échec clair en français et zones tactiles agrandies. Pas d’autofill des passkeys, par choix. make check et make test_php passent ; connexion par passkey vérifiée par Benj en production sur Android (gestionnaire Google, Proton Pass non testé).
<!-- SECTION:FINAL_SUMMARY:END -->
