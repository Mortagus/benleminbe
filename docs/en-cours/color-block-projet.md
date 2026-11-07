# Projet : jeu de puzzle de blocs colorés (inspiré de Color Block Jam)

Document de cadrage créé avec `project-start.md` le 2026-11-07. Statuts : **Validé** (approuvé par Benj), **Proposé** (en attente d'approbation), **Ouvert** (non résolu).

## 1. Problème

- **Validé** : Benj joue à « Color Block : Puzzle 3D » (Flare Star LLC, niveau 681) pour ses pauses courtes. Il trouve la publicité et les mini-jeux autour du jeu principal insupportables. Il veut un jeu proche, sans parasites, sur son site personnel.
- **Validé** : une carte dans la page `Games` (comme Simon) et une page dédiée au jeu. Accès libre.
- **Validé** : la jouabilité au pouce est primordiale.
- **Validé** : progression sauvegardée en `localStorage`, sans compte ni backend.
- **Validé** : les niveaux sont générés, avec des paramètres de difficulté à déterminer.
- **Validé** : de nouveaux types de blocs apparaissent progressivement au fil des niveaux, comme dans le jeu d'origine.
- **Validé** : une fausse 3D purement cosmétique (bord vertical sombre fin sur une partie du bord, petite ombre), traitée plus tard.
- **Validé** : un clone au sens d'inspiration, pas visuel. Mêmes mécaniques.
- **Validé** : un minuteur par niveau, qui sert de paramètre de difficulté (confirmé par les images de la fiche App Store). Trois niveaux de difficulté (facile, moyen, difficile) qui alternent « tour par tour » (interprétation à confirmer, voir questions).
- **Ouvert** : le sens exact de « non référencé » : Benj demande une carte dans la page `Games`, donc le jeu est visible par les visiteurs. Faut-il quand même un `noindex` sur la page du jeu ?

## 2. Sources et leurs limites

- **Validé** (Benj, 2026-11-07) : la fiche App Store de Flare Star ("Color Block: Jam Puzzle 3D", id6742537005) est bien celle du jeu auquel il joue. Sa **description textuelle est fausse** (« no timers, no lives ») : les images de la fiche montrent un minuteur, et Benj joue avec un minuteur par niveau. Ne pas se fier au texte de cette fiche pour les règles.
- **Validé** (Benj) : la liste des 38 obstacles du centre d'aide de Rollic (Color Block Jam, éditeur différent, même famille) **correspond à son expérience de joueur** sur le jeu de Flare Star. Elle sert de catalogue de référence.
- **Validé** (Benj) : l'aimant, la bombe et la vis sont des **bonus utilisables pendant une partie**, pas des obstacles. Ils sont donc hors du catalogue d'obstacles (voir section 4). Ils restent à étudier comme bonus, avec les autres.
- Le centre d'aide Rollic décrit aussi un minuteur et des vies. Les règles de vies de Flare Star (et la fin de partie quand le minuteur tombe à zéro) restent à confirmer.
- Les guides par niveau trouvés sur des sites SEO sont peu fiables et ne sont pas utilisés.
- Les sources ne décrivent pas : le déplacement exact des blocs, les formes, la taille de la grille, la durée du minuteur, les niveaux de difficulté, les noms et effets des bonus.

## 3. Mécanique de base (Proposé, à confirmer par Benj)

Non décrite par les sources, donc supposée :

- Un plateau en grille. Des blocs de formes variées (polyominos) y glissent.
- Des portes sur le bord, chacune avec une couleur et une largeur.
- Un bloc sort quand il est poussé contre une porte de sa couleur et que sa face tient dans la largeur de la porte.
- Gagner : vider le plateau avant la fin du minuteur.
- Perdre : minuteur écoulé, ou plus aucune porte utilisable pour les blocs restants.

## 4. Catalogue des obstacles (Rollic, 38 entrées, regroupées)

Regroupement et ordre d'introduction : **Proposé**.

| Famille | Types | Idée |
| --- | --- | --- |
| Déplacement contraint | Flèche, flèche à tours, mur mobile, blocs mobiles | Le bloc ne va que dans un sens |
| Verrous à compter | Glace, bloc enchaîné, cordes, caisse, caisse mobile, lierre, liane, caisse de couleur | Se libère après N blocs sortis |
| Portes dynamiques | Porte, barrière, rideau, porte changeant de couleur, porte colorée, porte qui saute, porte à verrou, porte de glace, porte de taille variable | Les portes changent à chaque sortie |
| Blocs spéciaux | Couches, étoile, bloc combiné, bloc caché, dynamite, bombe, capsule de temps, bloc changeant de couleur, bloc échangeur de couleurs | Règle propre au bloc |
| Interactions complexes | Chemin coloré, chemin mobile, boutons, ascenseur, laser, aimant | Plus de règles et de rendu |

Les familles « Interactions complexes » sont à écarter au début : plus de règles et de rendu. Remarque : le catalogue Rollic contient une entrée « Bombe » (obstacle) et une « Aimant » (bloc), dont les règles sont mal décrites. Les bonus du jeu de Flare Star portent des noms voisins (aimant, bombe, vis) mais sont autre chose : voir section 2.

## 5. Génération de niveaux (Proposé)

- **Génération à l'envers** : on part d'un plateau vide, on y place des blocs en sens inverse de leur sortie. Chaque niveau est réussissable par construction.
- **Solveur** (recherche en largeur ou profondeur sur les états) : mesure la difficulté réelle, c'est-à-dire la longueur de la solution minimale, le nombre d'impasses et l'espace libre. Il sert aussi aux tests.
- **Paramètres de difficulté candidats** : taille du plateau, nombre de blocs, nombre de couleurs, variété des formes, nombre et largeur des portes, espace libre, longueur de la solution, taux d'impasses, types et nombre d'obstacles, minuteur relatif à la solution optimale.
- Les niveaux sont reproductibles à partir d'une graine, ce qui permet de rejouer, de tester et d'ajuster.

## 6. Premier périmètre (Proposé)

1. Blocs simples, portes colorées, minuteur, niveau suivant, progression en `localStorage`, jouable au pouce.
2. Générateur et solveur, avec trois profils de difficulté.
3. Obstacles ajoutés un à un, par ordre croissant de complexité : flèche, glace, enchaîné, porte à compter, puis le reste selon l'envie.
4. Finitions : fausse 3D, sons, accessibilité.

## 7. Questions ouvertes

Benj a dû interrompre la discussion le 2026-11-07 : ces questions restent **Ouvertes**, à reprendre.

1. Déplacement d'un bloc : glissement libre en 2D, sur une grille, par pas, avec ou sans inertie après le lâcher ? (Des captures d'écran aideraient.)
2. Un bloc a-t-il toujours une seule couleur ?
3. « Tour par tour » : les trois difficultés (facile, moyen, difficile) alternent-elles en boucle, ou la difficulté est-elle choisie avant de jouer ?
4. Fin de partie quand le minuteur tombe à zéro : niveau à refaire, vies ? Durées typiques du minuteur ?
5. À quels niveaux environ apparaissent les obstacles de la liste ?
6. Bonus pendant une partie : lesquels existent (aimant, bombe, vis, autres), comment s'obtiennent-ils (pièces ?) et faut-il en avoir dans le jeu ? Les pièces et achats n'ont pas de raison d'exister sur le site : à trancher.
7. `noindex` : proposition de mettre `noindex` sur la page du jeu seulement, en gardant la carte visible dans `Games`. À valider.

## 8. Prochaine étape

Reprendre les questions ci-dessus, puis proposer le plan d'implémentation (phase 3 : conception technique, phase 4 : plan). Rien n'est implémenté, aucune tâche Backlog créée : le plan n'est pas approuvé.
