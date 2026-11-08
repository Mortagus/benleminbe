# Backlog unifié - DnD Initiative Tracker

Date de mise à jour : 2026-11-08

Ce document remplace l'ancien backlog d'audit et la roadmap avancée. Il conserve les tâches déjà réalisées, aligne les fonctionnalités de la roadmap avec l'état réel du projet et
liste les évolutions restantes.

Documents descriptifs associés :

- [dnd-initiative-audit.md](../lab/dnd-initiative-audit.md)
- [dnd-bestiary-pipeline.md](../lab/dnd-bestiary-pipeline.md)
- [dnd-dom-contracts.md](../lab/dnd-dom-contracts.md)

## Point D'Arrêt - 2026-11-08

Session du soir : `P33`, `P37` et `P20` livrés et commités (dans cet ordre), plus un correctif sur la restauration des monstres de l'ordre du tour. `make check` passe sur chaque commit.

Livré :

- `P33` : champ `Mod.` (modificateur d'initiative) sur les joueurs saisis à la main ;
- `P37` : d20 naturel des joueurs dérivé du total annoncé moins le modificateur, plus de faux ★ / ⚠ / tour supplémentaire sur un total de 20 ou de 1 ;
- correctif : une carte de monstre gardait un `type` de créature après une modification de PV ou de condition, ce qui empêchait de la retrouver à la restauration ;
- `P20` : marqueurs binaires de combat sur les cartes de l'ordre du tour.

Questions ouvertes, à trancher avant de figer ces choix :

- avis du cousin de Benj sur `P37` : dériver le d20 naturel (retenu, sans friction à la table) ou ajouter un champ d20 explicite ;
- `P33` est validé « pour le moment » : le modificateur d'initiative a été préféré à un score de DEX, à confirmer avec le même avis.

Prochains chantiers :

- `P34` (jet de Constitution des monstres) : petit utilitaire isolé ;
- `P35` (détection d'issue de rencontre) : s'appuie sur les PV, les états de combat et les camps ;
- `P21` (journal de combat) : pourra consommer les changements de PV, de conditions et de marqueurs ;
- `P22` reste en attente tant que l'export JSON n'est pas demandé.

Points d'attention hérités :

- `npm run lint:md` échoue déjà sur plusieurs documents (alignement Prettier des tableaux, dont ce backlog) ; `make check` ne l'exécute pas ;
- aucune tâche Backlog.md n'a été créée pour ces points : le suivi est resté dans ce document.

## Note De Reprise - 2026-11-08 - P20 Livré

Les marqueurs binaires de combat `P20` sont désormais livrés.

Travail livré :

- nouveau module pur `markers.js` : concentration, réaction utilisée, inspiration, avantage, désavantage ;
- rangée de boutons à bascule (`aria-pressed`) toujours visible sur chaque carte de l'ordre du tour, annonce `aria-live` à chaque changement ;
- avantage et désavantage sont exclusifs (activer l'un retire l'autre) ;
- seule la réaction utilisée est rétablie au `Nouveau round` ; les autres marqueurs ne changent qu'à la main ;
- persistance dans les snapshots avec normalisation douce : un ancien snapshot sans `markers` se charge avec tout à faux, sans changer la version du format ;
- tests Vitest pour le module, la rencontre, l'aller-retour de snapshot et l'UI.

Bug préexistant corrigé dans la même passe : `syncTurnOrderActorState` écrasait le `type` d'une carte de monstre (`'monster'`) par le type de créature du monstre (`Humanoïde (...)`) dès qu'on modifiait ses PV, ses conditions ou ses marqueurs. Le snapshot enregistrait alors un `actorType` invalide et la restauration ne retrouvait plus ce monstre dans l'ordre du tour. Les cartes de monstres restaurées récupèrent aussi leurs conditions, leur état de combat et leurs marqueurs. Test de non-régression ajouté.

Décisions validées avec Benj : réaction seule remise à zéro automatiquement ; avantage et désavantage exclusifs.

Limites connues :

- la réaction est rétablie au nouveau round, alors qu'en règle elle l'est au début du tour de chaque créature ;
- si avantage et désavantage s'appliquent tous les deux, le MJ n'en coche aucun ;
- les marqueurs ne sont visibles que dans l'ordre du tour, pas dans les panneaux monstres et joueurs.

État de reprise recommandé :

- poursuivre avec `P34` (jet de Constitution des monstres) ou `P35` (détection d'issue de rencontre) ;
- `P21` (journal de combat) pourra consommer les changements de marqueurs.

## Note De Reprise - 2026-11-08 - P37 Livré

La distinction entre le d20 naturel et le score après modificateur `P37` est livrée.

Décisions validées avec Benj :

- pas de nouveau champ de saisie : le d20 naturel d'un joueur est dérivé de l'initiative annoncée moins le modificateur (`deriveNaturalRoll`) ;
- hors de 1 à 20 (bonus ponctuel, modificateur erroné) ou sans total, le naturel est inconnu (`roll: null`) et n'a aucun effet : ni ★/⚠ ni tour supplémentaire sur un 20 ;
- infobulle partagée `getInitiativeTooltip` (d20 naturel, modificateur, total) sur les monstres et sur les cartes de l'ordre du tour.

Limites connues :

- un bonus ponctuel (Bénédiction, inspiration) fausse la dérivation ; dans ce cas hors plage, le naturel reste inconnu, sinon il est faux sans qu'on puisse le détecter ;
- la distinction n'est visible que dans l'infobulle des cartes de l'ordre du tour ; un affichage permanent reste possible si l'usage le demande ;
- `skip-low-initiative` continue de porter sur le total, ce qui est voulu.

Cet avis est à confronter à celui du cousin de Benj (la dérivation contre un champ d20 explicite).

## Note De Reprise - 2026-11-08 - P33 Livré, P37 Ajouté

La saisie du modificateur d'initiative des joueurs créés à la main `P33` est désormais livrée.

Travail livré :

- ajout d'un champ `Mod.` (`data-player-field="initiative-modifier"`) dans la ligne joueur ;
- le champ rempli prime ; s'il est vide, repli sur la valeur importée (XML), puis sur `0` ;
- le champ est prérempli à l'import XML et à la restauration d'un snapshot (`initiativeModifier` était déjà persisté) ;
- validation en entier optionnel ;
- tests Vitest pour la saisie manuelle, la priorité sur l'import et la validation.

Choix retenu : un modificateur d'initiative plutôt qu'un score de DEX, car c'est la valeur que consomme déjà le départage et que les monstres affichent.

Nouveau point `P37` : distinguer le score naturel (d20) du score après modificateur. Constat à l'origine du point : pour un joueur, `roll` reçoit le total saisi
(`createPlayerActor`), donc le ★ du 20 naturel, le ⚠ du 1 naturel et la règle « tour supplémentaire sur un 20 » se déclenchent sur un total de 20 ou de 1, pas sur le d20.

État de reprise : `P37` et `P20` ont été livrés ensuite, voir le point d'arrêt du 2026-11-08 en tête de ce document.

## Note De Reprise - 2026-06-06 - P19 Livré

La gestion légère des conditions et des états de combat `P19` est désormais livrée.

Travail livré :

- ajout d'un catalogue de conditions D&D courantes et d'états de combat séparés ;
- affichage compact des conditions et de l'état vital directement sur les cartes de l'ordre du tour ;
- ajout, retrait manuel et durée en rounds pour les conditions temporaires ;
- état de combat manuel indépendant des PV, sans automatisme de règles ;
- décrément automatique des conditions temporaires au changement de round uniquement ;
- persistance locale cohérente avec les snapshots déjà existants ;
- tests Vitest pour le parsing, les mutations métier, la persistance et l'intégration UI.

Vérification passée pendant la passe :

```bash
make check
```

État de reprise recommandé :

- poursuivre avec `P20` : marqueurs binaires de combat ;
- poursuivre avec `P34` : jet de constitution des monstres ;
- garder `P7`, `P8`, `P10` et `P19` comme bases historiques des fonctionnalités déjà livrées ;
- remettre `P22` en attente, tant que l'export JSON n'est pas explicitement demandé.

## Note De Reprise - 2026-06-06 - P10 Livré

La modification directe des PV `P10` est désormais livrée.

Travail livré :

- ajout d'un éditeur compact de PV directement dans l'ordre du tour ;
- parsing des saisies rapides `-N`, `+N` et `N` dans un module dédié ;
- mutation métier centralisée avec synchronisation de l'état de rencontre et des copies de l'ordre du tour ;
- feedback discret et validation sans effet de bord sur le round, l'acteur actif ou l'état joué/non joué ;
- tests Vitest pour le parsing, les calculs bornés, l'absence d'effet secondaire et la persistance locale.

Vérification passée pendant la passe :

```bash
make check
```

État de reprise recommandé :

- poursuivre avec `P20` : marqueurs binaires de combat ;
- poursuivre avec `P34` : jet de constitution des monstres ;
- garder `P7`, `P8`, `P10` et `P19` comme bases historiques des fonctionnalités déjà livrées ;
- remettre `P22` en attente, tant que l'export JSON n'est pas explicitement demandé.

## Note De Reprise - 2026-05-26 - P8 Livré

La sauvegarde locale `P8` est maintenant en place.

Travail livré :

- ajout de `assets/scripts/lab/dnd/persistence.js` ;
- autosave après les mutations retenues et après la génération de l'ordre du tour ;
- prompt de restauration manuelle à partir du snapshot local ;
- statut de dernière sauvegarde dans le panneau ordre du tour ;
- modale d'erreur copiable pour les snapshots invalides et les erreurs `localStorage` ;
- réhydratation des joueurs restaurés depuis le snapshot ;
- synchronisation des règles et du rendu après restauration ;
- tests Vitest pour la sauvegarde, la restauration et les cas d'échec de stockage ;
- mise à jour des contrats JS et de la cartographie.

Vérification passée pendant la passe :

```bash
make check
```

État de reprise recommandé :

- garder `P8` comme base historique de la persistance locale ;
- considérer `P20` et `P34` comme les prochains chantiers de combat ;
- remettre `P22` en attente, tant que l'export JSON n'est pas explicitement demandé.

## Note De Reprise - 2026-06-06 - P7 Livré

Les commandes explicites de pilotage du combat `P7` sont désormais livrées.

Travail livré :

- ajout des commandes `Acteur suivant`, `Nouveau round`, `Réinitialiser les tours de ce round` et `Réinitialiser la rencontre` ;
- affichage lisible du round courant, de l'acteur actif et de l'état round terminé ;
- reset global déplacé dans l'en-tête de page pour signaler clairement son périmètre ;
- reset de la rencontre persistant comme état vide afin d'empêcher la restauration d'une ancienne rencontre après reload ;
- tests Vitest pour les transitions de combat, l'état du panneau et la persistance du reset.

Vérification passée pendant la passe :

```bash
make check
```

État de reprise recommandé :

- poursuivre avec `P20` : marqueurs binaires de combat ;
- garder `P7` comme base historique des commandes de combat ;
- considérer `P20` et `P34` comme les prochains chantiers de combat ;
- remettre `P22` en attente, tant que l'export JSON n'est pas explicitement demandé.

## Note De Reprise - 2026-05-25 - Repriorisation Fonctionnelle

Après la mise en place de l'import XML joueur, la sauvegarde locale `P8` a été livrée et sert de base pour les suites de combat déjà restantes.

Nouveaux points ajoutés :

- `P31` : ajouter un son lors du jet d'initiative des monstres, avec un code audio réutilisable pour d'autres événements futurs ;
- `P32` : importer une fiche personnage joueur depuis un XML produit par un outil externe déjà utilisé.

Nouvel ordre fonctionnel recommandé :

1. `P20` : marqueurs binaires de combat.
2. `P34` : jet de constitution des monstres.
3. `P22` : import/export JSON d'une rencontre.

Les points `P8`, `P31`, `P15` et `P25` sont maintenant considérés comme implémentés et passent en observation terrain plutôt qu'en priorité de reprise.

## Note De Reprise - 2026-05-25 - P31 Audio

Le point `P31` a été livré pour ajouter un feedback sonore au jet d'initiative des monstres.

Travail livré :

- ajout de `assets/scripts/lab/dnd/sound-effects.js` ;
- ajout du registre `SOUND_EFFECTS` avec un seul identifiant public `monsterInitiativeRoll` ;
- l'effet `monsterInitiativeRoll` choisit aléatoirement entre `dice_roll.mp3` et `dice_roll_2.mp3` ;
- les objets `Audio` sont créés en lazy loading puis mis en cache par source ;
- les erreurs de lecture audio sont absorbées pour ne jamais bloquer le jeu ;
- `MonstersPanel` déclenche un callback `onMonsterInitiativeRoll` sans connaître le module audio ;
- `DndInitiativeTrackerApp` branche ce callback sur `playSoundEffect('monsterInitiativeRoll')` ;
- le bouton de jet d'initiative affiche temporairement un curseur `progress` pendant la promesse audio ;
- ajout de tests Vitest pour le module audio et le callback du panneau monstres.

Vérification passée pendant la passe :

```bash
npm run check:js
make check
```

État de reprise recommandé :

- poursuivre avec `P20` ;
- garder le module audio disponible pour de futurs événements sonores, sans ajouter de toggle UI pour le moment.

## Note De Reprise - 2026-05-25 - P15 Monstres

Le premier périmètre prioritaire de `P15` a été livré.

Travail livré :

- ajout d'un filtre global de recherche par nom dans le panneau monstres, conservé côté code mais masqué dans l'UI pour le moment ;
- ajout d'un filtre global par type ;
- les filtres réduisent les options des sélecteurs sans retirer un monstre déjà sélectionné ;
- le filtre de type est généré depuis le catalogue injecté dans `EncounterState` ;
- l'affichage d'une ligne monstre montre désormais les informations compactes, alignées et homogènes, dont l'alignement et la mention légendaire quand les données existent ;
- le jet d'initiative des monstres est rendu progressif : les scores apparaissent un par un avec une courte temporisation entre monstres ;
- les monstres sont triés une fois tous les jets terminés ;
- ajout et adaptation des tests Vitest pour les filtres, les informations affichées et le jet progressif ;
- mise à jour des contrats DOM et de la cartographie JS.

Vérification passée pendant la passe :

```bash
npm run check:js
make check
```

État de reprise recommandé :

- `P20` est la prochaine priorité fonctionnelle ;
- garder les filtres avancés, favoris ou presets de monstres pour une future extension si l'usage réel le demande.

## Note De Reprise - 2026-05-25 - P8 Persistance

Cette étape a servi de cadrage initial avant la livraison de `P8`.

À l'époque, la cible était :

- brancher la sauvegarde locale `P8` sur le `EncounterSnapshotDto` enrichi, en incluant les joueurs importés et leur `importData` ;
- créer `persistence.js` au moment de relier `localStorage` ;
- conserver le flux d'import XML comme source de données à persister, sans alourdir la ligne joueur.

## Note De Reprise - 2026-05-25 - P32 Import XML Joueur

Le socle de `P32` est livré et le flux import joueur existe déjà dans l'outil.

Travail livré :

- modale d'import XML côté UI ;
- route publique `POST /lab/dnd-initiative/import-player` dans `LabController` ;
- service PHP `PlayerXmlImportParser` pour lire le XML externe ;
- préremplissage de la ligne joueur avec les champs visibles utiles ;
- conservation du payload complet dans `importData` du DTO joueur ;
- modale de consultation simple de la fiche complète, affichée à la demande sous forme clé-valeur ;
- tests Vitest pour le flux d'import, la conservation DTO et les helpers DOM ;
- mise à jour des contrats DOM, de la cartographie JS et des notes d'architecture.

Reste à faire plus tard si nécessaire :

- affiner le mapping de certains champs XML vers des sections lisibles ;
- faire évoluer le mapping de `importData` si le format de snapshot ou d’export JSON change ;
- retrouver ou reconstituer la page source complète de la fiche si elle redevient utile pour comparaison.

Vérification passée pendant la passe :

```bash
npm run check:js
make check
```

## Note De Reprise - 2026-05-25 - Passe DTOs

La session a démarré le chantier DTOs avant la persistance `P8`.

Décision validée :

- limiter la première passe aux DTOs nécessaires pour préparer `localStorage` ;
- ne pas traiter les DTOs secondaires maintenant : champ/résultat de validation et groupes d'options monstres restent des structures locales à revoir plus tard si le besoin
  augmente ;
- distinguer clairement les données persistables de rencontre des données de catalogue et de rendu.

Travail livré :

- création de `assets/scripts/lab/dnd/dtos.js` avec les typedefs JSDoc prioritaires, sans intégration applicative ;
- ajout de `ENCOUNTER_SNAPSHOT_VERSION` ;
- définition de `EncounterSnapshotDto`, `EncounterMonsterDto`, `EncounterPlayerDto`, `TurnEntryDto` et `RulesStateDto` ;
- mise à jour de la cartographie JS.

Suite livrée :

- ajout de helpers purs de conversion dans `dtos.js` ;
- `createEncounterSnapshotDto()` convertit une instance `EncounterState` en snapshot versionné ;
- `createEncounterMonsterDto()` normalise les monstres de rencontre, y compris les slots vides dont les valeurs d'affichage comme `'-'` deviennent `null` dans le DTO ;
- `createEncounterPlayerDto()` convertit les joueurs actuels de `encounter.players` ;
- `createTurnEntryDto()` produit une entrée de tour minimale avec `id`, `actorId`, `actorType` et `done`, sans recopier les détails d'acteur ;
- `createRulesStateDto()` normalise les règles connues ;
- ajout de tests Vitest dédiés aux helpers DTO.

Restauration livrée :

- ajout de `restoreEncounterFromSnapshot()` pour restaurer une instance `EncounterState` depuis un snapshot ;
- ajout de `createRuntimeMonsterFromDto()` et `createRuntimePlayerFromDto()` pour convertir les DTOs persistables vers les formes runtime actuelles ;
- ajout de `createRuntimeTurnOrderFromDto()` pour hydrater les entrées de tour minimales depuis les participants restaurés ;
- les entrées de tour orphelines sont ignorées ;
- un snapshot avec `turnOrder` vide reste vide, sans appel automatique à `buildRoundOrder()` ;
- les monstres sont restaurés depuis les données sauvegardées, sans relecture du bestiaire ;
- `persistence.js` reste volontairement absent et sera créé uniquement au moment de brancher `localStorage`.

Vérification passée pendant la passe :

```bash
npm run check:js
make check
```

État de reprise recommandé initial :

- prochaine étape : brancher ces helpers dans la sauvegarde locale `P8` ;
- éviter de remplacer tout de suite les structures runtime par les DTOs persistables, car le rendu actuel dépend encore de certaines valeurs d'affichage ;
- créer `persistence.js` seulement à ce moment-là.

## Note De Reprise - 2026-05-25 - Passe `players.js`

La session a continué avec la clarification de la frontière joueurs DOM -> `EncounterState`.

Travail livré :

- ajout d'un test Vitest qui vérifie la synchronisation d'un joueur existant vers `encounter.players` lors d'une modification de champ ;
- extraction d'un handler `handleAddPlayer()` dans `PlayersPanel` ;
- conservation de `PlayersPanel.sync()` comme API publique appelée par le coordinateur ;
- introduction de `syncPlayerFormsToEncounter()` pour nommer explicitement la frontière entre formulaire joueur et état de rencontre ;
- séparation du mapping joueur en deux étapes : `readPlayerForm()` lit les champs `data-player-field`, puis `createPlayerActor()` produit la structure consommée par
  `EncounterState` ;
- mise à jour de la cartographie JS.

Vérification passée pendant la passe :

```bash
npm run check:js
make check
```

État de reprise recommandé :

- prochaine passe : cadrer les DTO joueurs/monstres avant toute persistance ;
- partir des fonctions `createPlayerActor()` et des constructeurs de monstres dans `encounter-state.js` pour identifier les formes actuelles ;
- ne pas démarrer `P8` localStorage avant d'avoir stabilisé les formes de données à persister.

## Note De Reprise - 2026-05-25 - Passe `monsters.js`

La session a continué avec une passe ciblée sur `monsters.js`, après validation du périmètre avec Benjamin.

Travail livré :

- ajout de tests Vitest sur `MonstersPanel` pour la création valide de slots monstres et le refus d'un nombre invalide ;
- extraction de handlers explicites dans `MonstersPanel` : création de slots, jet d'initiative, sélection d'un monstre et modification des PV ;
- `renderMonsters()` accepte maintenant un catalogue injecté ;
- `MonstersPanel` rend les options depuis `encounter.bestiary`, avec fallback conservé vers le bestiaire importé pour les appels existants ;
- la préparation des options est isolée avec des helpers de groupement et de création d'options ;
- `populateMonsterItem()` n'a pas été découpée davantage : la fonction reste dense mais linéaire et limitée au remplissage DOM ;
- mise à jour de la cartographie JS.

Vérification passée pendant la passe :

```bash
npm run check:js
make check
```

État de reprise recommandé :

- prochaine passe : améliorer la frontière joueurs DOM -> `EncounterState` ;
- passe suivante avant reprise des points `PX` : explorer et cadrer des DTO explicites pour les structures joueur et monstre ;
- objectif de cette passe DTO : préparer un format plus rigoureux pour la sauvegarde locale `P8` et l'import/export `P22`, sans mélanger ce travail avec la persistance elle-même.

## Note De Reprise - 2026-05-25

La session a repris sur la passe de lisibilité recommandée pour `validation.js`.

Travail livré :

- séparation interne entre façades de validation appelées avec des noeuds DOM, règles pures et helpers de feedback DOM ;
- extraction de `validateIntegerValue()` pour valider une valeur entière normalisée sans lecture DOM ;
- extraction de `validateCurrentHitPointsLimit()` pour isoler la règle PV actuels <= PV max ;
- conservation de l'API publique utilisée par `monsters.js`, `players.js`, `turn-order.js` et `dnd_initiative.js` ;
- ajout de tests Vitest ciblés sur les règles pures de validation ;
- mise à jour de la cartographie JS pour refléter la nouvelle responsabilité de `validation.js`.

Vérification passée :

```bash
npm run check:js
make check
```

État de reprise recommandé :

- continuer par petites passes avec tests et documentation ;
- ne plus prioriser `validation.js` sauf nouveau besoin fonctionnel ;
- reprendre ensuite `monsters.js`, car il mélange encore rendu, lecture du bestiaire, branchement d'événements et validation ;
- autre option valable : travailler la frontière joueurs DOM -> `EncounterState`, surtout si la sauvegarde locale `P8` devient la priorité immédiate.

## Note De Reprise - 2026-05-24

La dernière session a porté sur la lisibilité du JavaScript du `DnD Initiative Tracker` et sur la consolidation des vérifications automatiques.

Travail livré :

- introduction d'une orchestration explicite avec `DndInitiativeTrackerApp` dans `dnd_initiative.js` ;
- introduction de `EncounterState` comme modèle mutable central de rencontre ;
- conversion des panneaux DOM en classes explicites : `RulesPanel`, `PlayersPanel`, `MonstersPanel`, `TurnOrderPanel` ;
- suppression des anciens wrappers d'initialisation des panneaux ;
- passe de lisibilité sur `turn-order.js` pour séparer le rendu, les contrôles, le focus, les déplacements et le drag and drop ;
- mise à jour des tests JS pour instancier directement les classes de panneaux ;
- mise à jour de la cartographie JS et de l'audit DnD pour refléter l'état réel ;
- ajout d'ESLint et intégration du lint JS + tests Vitest dans `make check`.

Vérifications passées en fin de session :

```bash
npm run lint:js
npm run check:js
make check
git diff --check
```

État de reprise recommandé initial :

- le dépôt était propre après les commits de fin de session ;
- l'orientation OOP explicite est validée pour les zones qui portent une responsabilité durable, sans chercher à transformer chaque helper pur en classe ;
- la règle de travail validée est de continuer par petites passes, avec tests et documentation mis à jour à chaque passe ;
- la prochaine passe de lisibilité recommandée était `validation.js`, car ce module mélangeait encore règles de validation, inspection DOM, affichage des erreurs et gestion du
  focus ;
- après cette passe, reprendre `monsters.js` ou la frontière joueurs DOM -> `EncounterState`, selon ce qui paraît le plus difficile à relire.

Plan de reprise réalisé pour `validation.js` le 2026-05-25 :

1. Cartographier les usages actuels depuis `monsters.js`, `players.js`, `turn-order.js` et `dnd_initiative.js`.
2. Séparer sans changer le comportement les fonctions pures de validation des fonctions d'affichage DOM.
3. Ajouter ou ajuster les tests autour des règles de validation qui deviennent isolables.
4. Mettre à jour `docs/lab/dnd-initiative-js-map.md` et cette note si les responsabilités changent.
5. Lancer `npm run check:js` puis `make check`.

## Note De Reprise - 2026-05-21

Une fois le cycle Lighthouse/cache et la validation de la zone privee termines, le prochain projet hors partie professionnelle du site est de reprendre l'amelioration du
`DnD Initiative Tracker`.

Objectif de reprise recommande :

- stabiliser l'outil pour un usage reel pendant une session de jeu ;
- conserver l'approche front-end JavaScript vanilla actuelle ;
- commencer par la sauvegarde locale de rencontre (`P8`) avant les fonctions de combat plus avancees ;
- preparer ensuite les PV modifiables pendant le combat (`P10`) et les marqueurs binaires de combat (`P20`).

Premiere action recommandee :

```text
Relire l'etat actuel du modèle de rencontre dans `encounter-state.js`, verifier les contrats DOM existants, puis cadrer le format versionne de sauvegarde locale avant d'ecrire le code.
```

## Légende

- `Fait` : fonctionnalité ou correction présente dans le code.
- `Fait - en observation` : présent dans le code, à ajuster après usage réel.
- `Partiel` : une base existe, mais la fonctionnalité attendue n'est pas complète.
- `À faire` : non implémenté ou à reprendre.
- `Plus tard` : utile, mais non prioritaire pour stabiliser le tracker.

## Principes de priorisation

Le backlog est organisé sous forme de tableau pour pouvoir réordonner les points sans déplacer de longues sections descriptives. La colonne `Ordre conseillé` donne l'enchaînement
actuel recommandé.

Les points d'architecture, de modèle de données, de tests et de contrats techniques sont volontairement remontés quand ils conditionnent plusieurs fonctionnalités futures.
L'objectif est d'éviter de construire les commandes de combat, la sauvegarde ou les PV en direct sur des fondations fragiles.

## Backlog

| Ordre conseillé | ID  | Priorité actuelle | Statut                | Catégorie                  | Point                                                    | Résumé / résultat attendu                                                                                                                                                                   | Dépendances / remarques                                                                                                                          |
|-----------------|-----|-------------------|-----------------------|----------------------------|----------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| 1               | P16 | Réalisé           | Fait                  | Architecture               | Documentation et allègement du catalogue de monstres     | Pipeline `tools/dnd/` documenté, ancien extracteur supprimé, génération directe de `bestiary.js` et test de contrat ajoutés.                                                                | Import statique conservé tant que le catalogue reste à l'échelle actuelle.                                                                       |
| 2               | P9  | Réalisé           | Fait                  | JavaScript / Règles        | Tests sur les règles et la génération d'ordre            | Vitest ajouté avec tests unitaires sur slots, sélection, jets, tri, règles maison, état joué/non joué et mutations de rencontre.                                                            | La fixture bestiaire de test est générée depuis le même extracteur que le catalogue complet.                                                     |
| 3               | P18 | Réalisé           | Fait                  | Textes                     | Harmonisation des textes et libellés de jeu              | Vocabulaire stabilisé : acteur, joueur, monstre, initiative, ordre du tour, PV actuels, PV max, à jouer et joué.                                                                            | Libellés visibles gardés courts pour ne pas alourdir l'interface.                                                                                |
| 4               | P6  | Socle livré       | Fait                  | Architecture / JavaScript  | Modèle de rencontre explicite et orchestration clarifiée | `encounter-state.js` centralise le modèle et les mutations ; les panneaux deviennent des adaptateurs DOM.                                                                                   | Base de la sauvegarde, des commandes de combat, des PV en direct, des tests et de l'import/export.                                               |
| 5               | P1  | Réalisé           | Fait                  | Règles                     | Sélecteur de règles à appliquer                          | Les règles maison sont pilotables via une popup du panneau ordre du tour.                                                                                                                   | À ajuster après usage réel si les libellés ou interactions créent une friction.                                                                  |
| 6               | P2  | Réalisé           | Fait                  | Sécurité / UX              | Validation des entrées utilisateur                       | Validation JavaScript par panneau avec messages d'erreur et blocage des actions risquées.                                                                                                   | Couvre nombre de monstres invalide, absence d'acteur, PV incohérents et joueur incomplet.                                                        |
| 7               | P3  | Réalisé           | Fait                  | Sécurité                   | Construction DOM sûre                                    | Les données dynamiques sont rendues via `textContent`, templates DOM, `replaceChildren()` et APIs DOM sûres.                                                                                | Conserver cette règle locale ; éviter `innerHTML` sauf cas strictement contrôlé.                                                                 |
| 8               | P4  | Réalisé           | Fait                  | JavaScript                 | Extraction stable des données joueurs                    | Les joueurs sont lus via `data-player-field` plutôt que par position des champs dans le DOM.                                                                                                | Toute évolution du formulaire doit maintenir ce contrat ou adapter `players.js` et `validation.js`.                                              |
| 9               | P5  | Réalisé           | Fait                  | Fonctionnalité             | Noyau MVP de suivi d'initiative                          | Participants, monstres, jets, tri, ordre du tour, drag-and-drop, tours joués, acteur actif et initiales sont en place.                                                                      | Le socle reste en mémoire uniquement et ne couvre pas encore rounds, sauvegarde ou PV directs.                                                   |
| 10              | P11 | Réalisé           | Fait                  | Twig                       | Réduction de duplication du template joueur              | Le markup joueur est factorisé dans `_player_item.html.twig` pour la ligne initiale et le template dynamique.                                                                               | Limite les doubles modifications futures du formulaire joueur.                                                                                   |
| 11              | P12 | Réalisé           | Fait                  | Accessibilité / Twig       | Accessibilité des formulaires dynamiques                 | Labels reliés, identifiants recalculés, noms accessibles des PV, boutons contextualisés et selects monstres labellisés.                                                                     | Maintenir ces attributs lors des prochains changements de formulaire.                                                                            |
| 12              | P13 | Réalisé           | Fait                  | Accessibilité / UX         | Drag-and-drop utilisable autrement qu'à la souris        | Drag souris gauche/droite, déplacement au clavier par flèches, focus conservé, aide clavier repliable et annonces `aria-live`.                                                              | Les boutons de déplacement restent cliquables à la souris mais sont retirés de l'enchaînement `Tab`.                                             |
| 13              | P31 | Réalisé           | Fait                  | UX / Audio                 | Son au jet d'initiative des monstres                     | Un module audio réutilisable joue aléatoirement un des deux sons de dés lors du lancement d'initiative des monstres.                                                                        | Pas de toggle UI pour l'instant ; les erreurs audio sont non bloquantes.                                                                         |
| 14              | P15 | Socle livré       | Fait                  | Fonctionnalité / UX        | Aides de sélection et affichage des monstres             | Filtre par type, recherche par nom masquée pour le moment, affichage enrichi et jet progressif des initiatives sont en place.                                                               | Filtres avancés, favoris ou presets restent possibles plus tard selon l'usage réel.                                                              |
| 15              | P32 | Socle livré       | Fait - en observation | Import / Joueurs           | Import XML de fiche personnage joueur                    | Importer un fichier XML issu d'un outil externe pour préremplir une fiche joueur aussi complètement que possible.                                                                           | Route, parsing, DTO enrichi, modale de fiche et stockage du payload d'import sont en place ; le mapping peut encore s'affiner.                   |
| 16              | P8  | Réalisé           | Fait                  | Persistance                | Sauvegarde locale de rencontre                           | Persister et restaurer monstres, joueurs, PV, règles, ordre du tour, round et acteur actif via `localStorage`.                                                                              | `persistence.js` est en place ; le prompt de reprise, le statut et les modales d'erreur sont branchés.                                           |
| 17              | P24 | Réalisé           | Fait                  | Règles                     | Gestion explicite des égalités d'initiative              | Règle optionnelle désactivée par défaut : départager les égalités par modificateur de DEX ; joueurs importés et joueurs saisis à la main sont couverts.           | Saisie manuelle livrée avec `P33` ; réordonnancement manuel disponible en fallback.                             |
| 18              | P25 | Réalisé           | Fait                  | UX                         | Différenciation visuelle des types d'acteurs             | Distinguer joueurs, alliés, ennemis, boss ou monstres légendaires via un champ `side` côté joueurs et des accents visuels sur les cartes de l'ordre du tour.                                | Base en place; l'état `done` reste lisible sans écraser le code couleur du camp.                                                                 |
| 19              | P7  | Haute             | Fait                  | Fonctionnalité / UX        | Commandes explicites de pilotage du combat               | Ajouter acteur suivant, nouveau round, réinitialisation des tours de ce round et remise à zéro de la rencontre.                                                                             | S'appuie sur le modèle de rencontre et fiabilise désormais le pilotage du combat ; base utile pour conditions, journal et durées.                |
| 20              | P10 | Réalisé           | Fait                  | Fonctionnalité / UX        | Modification directe des PV pendant le combat            | Modifier les PV depuis l'ordre du tour et accepter des saisies rapides de dégâts/soins comme `-7` ou `+5`.                                                                                  | Préparer sans imposer immédiatement les statuts inconscient/mort.                                                                                |
| 21              | P19 | Haute             | Fait                  | Fonctionnalité / Règles    | Gestion des conditions et des états de combat            | Ajouter/retrouver des conditions, les afficher visuellement, distinguer les états vitaux et suivre leur durée en rounds.                                                                    | Le socle de combat est désormais en place ; la suite peut porter sur les marqueurs binaires, la détection d'issue et le journal.                 |
| 35              | P33 | Haute             | Fait                  | Règles / Joueurs           | Modificateur d’initiative des joueurs saisis à la main                         | Ajouter une saisie de DEX ou de modificateur d'initiative pour les joueurs créés manuellement, afin que le départage d'égalité par DEX fonctionne pour tout le monde.                       | Complète `P24` sans dépendre de l'import XML ; à brancher dans le formulaire joueur, la validation et la persistance.                            |
| 35-bis          | P37 | Haute             | Fait                  | Règles / UX                | Distinguer score naturel et score après modificateur     | Afficher et conserver séparément le d20 naturel et le total (d20 + modificateur), pour les monstres comme pour les joueurs, et baser ★ / ⚠ et la règle du tour supplémentaire sur le d20 naturel. | Livré : `roll` du joueur est dérivé (total − mod.), `null` si inconnu. S’appuie sur `P33` ; impacte saisie joueur, DTO, persistance, rendu. |
| 22              | P20 | Haute             | Fait                  | Fonctionnalité / Règles    | Marqueurs binaires de combat                             | Suivre concentration, réaction utilisée, inspiration, avantage et désavantage via toggles visuels.                                                                                          | Livré sans automatisme de règles, sauf la réaction rétablie au nouveau round ; base pour `P21` et `P35`.                                                   |
| 23              | P35 | Moyenne           | À faire               | Fonctionnalité / Règles    | Détection d'issue de rencontre                           | Détecter quand un camp n'a plus d'acteurs actifs et signaler une issue probable de combat, sans déclarer automatiquement une victoire définitive.                                           | S'appuie sur `P7` pour le pilotage du combat, `P10` pour les PV, `P19` pour les états de combat et `P25` pour les camps ; le MJ reste souverain. |
| 23-bis          | P36 | Moyenne           | À faire               | Joueurs / Fiche personnage | Affichage enrichi de la fiche PJ importée                | Améliorer l’affichage de la fiche personnage issue de l’import XML afin de présenter les informations par sections lisibles et utiles au MJ, plutôt qu’un simple dump technique du payload. | S’appuie sur `P32` et `importData`; prépare une future capacité de mise à jour/évolution du PJ sans imposer l’édition complète maintenant.       |
| 24              | P21 | Moyenne           | À faire               | Fonctionnalité / Suivi     | Journal de combat                                        | Journaliser début de round, changements de PV, acteur joué, conditions ajoutées ou retirées, états modifiés et issue probable de rencontre.                                                 | Dépend du modèle, des commandes de combat, des PV en direct, des conditions/états et peut intégrer plus tard `P35`.                              |
| 25              | P34 | Moyenne           | À faire               | Fonctionnalité / MJ        | Jet de constitution des monstres                         | Permettre au MJ de lancer rapidement un jet de Constitution ou un jet de sauvegarde de Constitution pour un monstre, comme mini-outil d'assistance en combat.                               | Utilitaire de combat ponctuel ; utile après les bases du tracker, sans bloquer `P20`, `P35` ou `P21`.                                            |
| 26              | P14 | Moyenne           | À faire               | UX                         | Retours d'état utiles au Maître du Jeu                   | Afficher des messages courts : aucun monstre sélectionné, initiatives non lancées, joueur incomplet, acteur marqué joué, condition expirée ou issue probable.                               | Peut être livré par petites touches sans attendre les grosses fonctionnalités.                                                                   |
| 27              | P23 | Moyenne           | À faire               | Préparation / Productivité | Templates de rencontre                                   | Sauvegarder des setups réutilisables : groupe de monstres, PV initiaux, règles actives et notes de préparation.                                                                             | Dépend de P8 ou P22.                                                                                                                             |
| 28              | P26 | Basse             | À faire               | UX                         | Portraits optionnels                                     | Remplacer ou compléter les initiales par des portraits optionnels avec initiales en fallback systématique.                                                                                  | Attention à ne pas alourdir la préparation d'un combat.                                                                                          |
| 29              | P17 | Basse             | À faire               | CSS / UX                   | Affichage desktop et tablette sur grands combats         | Optimiser les combats volumineux pour un écran 24 pouces 16:9, puis vérifier les écrans plus petits et tablettes.                                                                           | Mobile hors périmètre immédiat ; à valider avec les nouveaux contrôles de combat, les PV directs, les conditions et les états.                   |
| 30              | P22 | Plus tard         | Plus tard             | Persistance / Échange      | Import/export JSON d'une rencontre                       | Exporter et importer un état de rencontre lisible : joueurs, monstres, PV, initiatives, règles, ordre courant, conditions et états de combat.                                               | À reconsidérer après stabilisation des commandes de combat, de la persistance locale et des états de rencontre.                                  |
| 31              | P27 | Plus tard         | Plus tard             | Fonctionnalité             | Notes par participant                                    | Stocker des notes temporaires pour un joueur, monstre ou effet en cours.                                                                                                                    | À reconsidérer après les besoins réels de suivi de combat.                                                                                       |
| 32              | P28 | Plus tard         | Plus tard             | Player-facing              | Vue joueur                                               | Afficher une vue simplifiée partageable avec les joueurs, sans détails réservés au MJ.                                                                                                      | À envisager après stabilisation de la vue MJ.                                                                                                    |
| 33              | P29 | Plus tard         | Plus tard             | Player-facing              | Mode plein écran                                         | Afficher le tracker sur un écran secondaire ou une TV.                                                                                                                                      | Probablement lié à la future vue joueur.                                                                                                         |
| 34              | P30 | Plus tard         | Plus tard             | Fonctionnalité avancée     | Créatures temporaires et invocations                     | Gérer les créatures invoquées ou temporaires avec un cycle de vie plus court qu'un participant classique.                                                                                   | À traiter après clarification des conditions, rounds, états de combat et templates de rencontre.                                                 |

## État fonctionnel synthétique

| Domaine       | Fonctionnalité                                                       | Statut                | Notes                                                                                                                           |
|---------------|----------------------------------------------------------------------|-----------------------|---------------------------------------------------------------------------------------------------------------------------------|
| Participants  | Gestion séparée des joueurs et monstres                              | Fait                  | Trois panneaux distincts : monstres, joueurs, ordre du tour.                                                                    |
| Participants  | Ajout de joueurs                                                     | Fait                  | Ajout et suppression de lignes joueurs.                                                                                         |
| Participants  | Import XML de fiche personnage joueur                                | Fait - en observation | Import XML externe branché avec préremplissage visible, modale de fiche et payload DTO.                                         |
| Participants  | Création de plusieurs monstres                                       | Fait                  | Création de slots puis sélection depuis le catalogue.                                                                           |
| Participants  | Duplication rapide d'un monstre déjà choisi                          | Partiel               | Possible manuellement en choisissant le même monstre plusieurs fois, sans bouton dédié.                                         |
| Monstres      | Catalogue prédéfini                                                  | Fait                  | Bestiaire généré et embarqué dans `bestiary.js`.                                                                                |
| Monstres      | Recherche ou filtre dans le catalogue                                | Fait                  | Filtre par type visible ; recherche par nom conservée mais masquée pour le moment.                                              |
| Monstres      | Affichage des informations du monstre sélectionné                    | Fait - en observation | Alignement et mention légendaire ajoutés aux informations existantes.                                                           |
| Initiative    | Jet automatique pour les monstres                                    | Fait                  | d20 + modificateur issu des données monstre.                                                                                    |
| Initiative    | Affichage progressif des jets de monstres                            | Fait                  | Les initiatives apparaissent une par une avec une courte temporisation.                                                         |
| Initiative    | Son au jet d'initiative des monstres                                 | Fait                  | Module audio réutilisable avec deux sons de dés sélectionnés aléatoirement.                                                     |
| Initiative    | Initiative joueurs                                                   | Fait                  | Saisie manuelle.                                                                                                                |
| Initiative    | Tri automatique par initiative                                       | Fait                  | Tri décroissant à la génération de l'ordre.                                                                                     |
| Initiative    | Gestion configurable des égalités                                    | Fait                  | Règle optionnelle par modificateur d'initiative ; joueurs importés et saisis à la main couverts.                                |
| Ordre du tour | Réordonnancement manuel                                              | Fait                  | Drag-and-drop souris dans les deux sens et déplacement clavier par flèches.                                                     |
| Ordre du tour | Avancer au prochain acteur                                           | Fait                  | Marque l'acteur courant joué, avance au suivant non joué et signale le round terminé sans passage automatique au round suivant. |
| Ordre du tour | Nouveau round                                                        | Fait                  | Incrémente le round courant, remet tous les tours à non joué et conserve l'ordre actuel.                                        |
| Ordre du tour | Réinitialiser les tours de ce round                                  | Fait                  | Remet tous les tours du round courant à non joué sans modifier le round.                                                        |
| Ordre du tour | Réinitialiser la rencontre                                           | Fait                  | Remise à zéro globale de la rencontre avec neutralisation de la sauvegarde locale de l'état de combat.                          |
| Ordre du tour | Acteur actif visible                                                 | Fait                  | Première carte non jouée mise en évidence.                                                                                      |
| Ordre du tour | Tours terminés                                                       | Partiel               | Clic, Entrée ou Espace sur une carte pour basculer joué/non joué.                                                               |
| PV            | Affichage PV actuels et PV max                                       | Fait                  | Présent dans les formulaires et l'ordre du tour.                                                                                |
| PV            | Modification manuelle des PV                                         | Fait                  | Possible avant génération et directement dans l'ordre du tour via l'éditeur compact.                                            |
| PV            | Application rapide dégâts/soins                                      | Fait                  | Saisie `-7`, `+5` ou `12` directement depuis l'ordre du tour.                                                                   |
| PV            | Marquer inconscient ou mort                                          | À faire               | Aucun statut dédié.                                                                                                             |
| CA            | Affichage de la CA                                                   | Fait                  | Présent pour joueurs, monstres et ordre du tour.                                                                                |
| Règles        | Sélecteur de règles                                                  | Fait - en observation | Popup de règles maison dans le panneau ordre du tour.                                                                           |
| Règles        | Durées automatiques de conditions                                    | À faire               | Dépend de la gestion des conditions.                                                                                            |
| États         | Conditions visuelles                                                 | À faire               | Aucun système de conditions.                                                                                                    |
| États         | Marqueurs concentration, réaction, inspiration, avantage/désavantage | Fait                  | Boutons à bascule sur chaque carte ; réaction rétablie au nouveau round.                                                        |
| Affichage     | Initiales des participants                                           | Fait                  | Initiale calculée depuis le nom de l'acteur.                                                                                    |
| Affichage     | Portraits                                                            | À faire               | Seules les initiales existent.                                                                                                  |
| Affichage     | Couleurs par type d'acteur                                           | Fait                  | Les cartes portent maintenant des accents par camp, avec un marqueur boss pour les monstres légendaires.                        |
| Persistance   | Sauvegarde locale                                                    | Fait                  | `localStorage` branché avec autosave, restauration manuelle, statut et modales.                                                 |
| Persistance   | Import/export JSON                                                   | À faire               | Aucun format d'échange.                                                                                                         |
| Préparation   | Templates de rencontre                                               | À faire               | Aucun preset de rencontre sauvegardable.                                                                                        |
| Suivi         | Journal de combat                                                    | À faire               | Aucun historique des rounds ou changements de PV.                                                                               |
| Suivi         | Notes par participant                                                | Plus tard             | Non nécessaire pour stabiliser le MVP.                                                                                          |
| Vues          | Vue joueur                                                           | Plus tard             | Aucune vue simplifiée publique.                                                                                                 |
| Vues          | Mode plein écran                                                     | Plus tard             | Aucun mode écran secondaire/TV.                                                                                                 |
| Invocation    | Créatures temporaires et invocations                                 | Plus tard             | Pas de modèle dédié.                                                                                                            |
