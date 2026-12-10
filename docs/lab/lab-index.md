# Documentation Du Lab

Ce dossier regroupe la documentation stable du Lab public de `benlemin.be`.

## Points D'Entree

- [Univers du site et navigation](../site-universes-and-navigation.md) : cadrage global des univers, routes et navigation.
- [DnD Initiative Tracker](dnd-initiative-audit.md) : état actuel du module principal du Lab.
- [Simulations](simulations.md) : index `/lab/simulations`, boids en 2D (`/lab/simulations/boids`) et en 3D (`/lab/simulations/boids3d`), jeu de la vie (`/lab/simulations/life`).
- [Pipeline bestiaire](dnd-bestiary-pipeline.md) : génération du catalogue de monstres du tracker.
- [Contrats DOM](dnd-dom-contracts.md) : sélecteurs critiques entre Twig et JavaScript.
- [Cartographie JavaScript](dnd-initiative-js-map.md) : lecture du code front du tracker.
- [Catalogue historique](dnd-monster-catalog.md) : note historique sur l'ancien pipeline de bestiaire.

## Organisation

```text
docs/lab/
├── lab-index.md
├── dnd-bestiary-pipeline.md
├── dnd-dom-contracts.md
├── dnd-initiative-audit.md
├── dnd-initiative-js-map.md
├── dnd-monster-catalog.md
└── simulations.md
```

## Règle De Rangement

- Conserver ici les documents stables qui décrivent le Lab public.
- Garder les audits, contrats et notes de cadrage du Lab dans ce dossier tant qu'ils restent liés à un outil public du Lab.
- Simon a quitté le Lab pour rejoindre l'univers `Games`; sa référence technique vit désormais dans `docs/games/`.
- Utiliser un autre dossier seulement si le sujet sort du Lab ou devient un document de suivi plus général.
