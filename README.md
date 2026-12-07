# benlemin.be

> 🇬🇧 English version: [README.en.md](README.en.md)

Code source de mon site web personnel : [benlemin.be](https://benlemin.be).

Le site présente mon profil de développeur web expérimenté, mon parcours, mes projets représentatifs et les moyens de me contacter. Il remplace progressivement le simple CV PDF par une présence en ligne plus complète, bilingue et maintenable.

C'est aussi un terrain d'expérimentation : une seule application Symfony, découpée en « univers » séparés, qui accueille à la fois le contenu professionnel, des outils publics, de petits jeux et des outils personnels authentifiés, sans les sortir de l'écosystème technique du site.

## Univers du site

Le site est organisé en univers fonctionnels, chacun avec ses routes, sa navigation, ses templates, ses styles et sa documentation. Le découpage est détaillé dans [`docs/site-universes-and-navigation.md`](docs/site-universes-and-navigation.md).

### Pro

La partie publique centrale, en français et en anglais :

- page d'accueil, parcours professionnel détaillé et portfolio de projets ;
- page compétences, page à propos et page de contact ;
- carte de visite web avec export vCard ;
- CV PDF en français et en anglais ;
- pages légales, thème clair/sombre et sitemap généré depuis les routes.

Les contenus publics ne dépendent d'aucune base de données : les fichiers de traduction YAML sont la source de vérité runtime (voir [`docs/content-workflow.md`](docs/content-workflow.md)).

### Lab

Des expérimentations publiques utiles :

- **DnD Initiative Tracker** : outil de Maître du Jeu en JavaScript vanilla. Il gère la préparation de la rencontre, le catalogue de monstres issu d'un pipeline de bestiaire, l'import XML de fiches joueurs, l'ordre du tour, les PV, les conditions, le pilotage du combat round par round et la sauvegarde locale ;
- **Simulations** : boids en 2D et nuée d'oiseaux en 3D avec p5.js. Le calcul du flocking est pur et testé avec Vitest, p5.js ne fait que le rendu.

### Games

Petits jeux maison en HTML, CSS et JavaScript vanilla, à commencer par Simon.

### Private

Zone authentifiée réservée à un administrateur unique :

- connexion par **passkey (WebAuthn)**, avec login Symfony classique en secours ;
- **Réseau** : mini-CRM de contacts et de plateformes, avec import vCard et CSV LinkedIn, détection des doublons par score, règles de fusion automatique et revue manuelle ;
- **Musique** : import en flux de l'archive d'écoute Spotify, par lots avec écritures DBAL directes, puis statistiques d'écoute ;
- **Workout** : prototype d'un futur module de suivi de musculation et de cardio.

Cette zone s'appuie sur Doctrine et MariaDB. La documentation se trouve dans [`docs/private/`](docs/private/private-area-index.md).

## Stack technique

- PHP 8.4 et Symfony 8 ;
- Twig ;
- Symfony Asset Mapper / Importmap ;
- JavaScript sans framework front-end, avec p5.js réservé aux simulations du `lab` ;
- CSS organisé par bases, composants, layouts, pages et univers ;
- Doctrine ORM, Doctrine Migrations et MariaDB (Docker Compose) pour la zone privée ;
- `web-auth/webauthn-framework` pour les passkeys ;
- PHPUnit pour les tests PHP, Vitest pour les tests JavaScript ;
- ESLint, Stylelint, Prettier et markdownlint pour la qualité du code et de la documentation.

## Démarrage local

Installer les dépendances PHP et front-end, puis les dépendances Importmap (dont p5.js) :

```bash
composer install
npm install
php bin/console importmap:install
```

Lancer le serveur Symfony local :

```bash
make serv
```

L'application est ensuite accessible via l'URL indiquée par Symfony CLI. Les pages publiques fonctionnent sans base de données.

Pour la zone privée, démarrer MariaDB puis appliquer les migrations :

```bash
docker compose up -d db
make db-check
make migrate
```

La gestion du secret administrateur est décrite dans [`docs/private/private-security-recommendations.md`](docs/private/private-security-recommendations.md).

## Commandes utiles

Lancer les vérifications principales :

```bash
make check
```

Cette commande vérifie notamment :

- les métadonnées Composer ;
- la syntaxe PHP ;
- les fichiers YAML ;
- les templates Twig ;
- le conteneur Symfony ;
- les fichiers CSS avec Stylelint ;
- les fichiers JavaScript avec ESLint ;
- les tests JavaScript avec Vitest.

Le format des fichiers Markdown se vérifie à part :

```bash
npm run lint:md
```

Lancer les tests PHP (crée la base de test et applique les migrations, nécessite le service `db`) :

```bash
make test_php
```

Recompiler les assets, puis nettoyer le cache :

```bash
make reload_assets
make cc
```

Générer des fichiers de contexte pour un échange avec un assistant IA :

```bash
make gpt_css    # var/gpt/consolidated-css-context.css
make gpt_docs   # var/gpt/consolidated-markdown-context.md
```

Le déploiement et les vérifications de production sont décrits dans [`docs/deployment-and-verification.md`](docs/deployment-and-verification.md).

## Hooks Git

Le dépôt fournit un hook Git `pre-commit` versionné dans `.githooks/`.

Pour l'activer après un clone du projet :

```bash
make install-hooks
```

À chaque `git commit`, Git lance ensuite automatiquement `make check`. Le commit est bloqué si une vérification échoue. Le hook peut être contourné ponctuellement avec `git commit --no-verify`, à réserver aux cas exceptionnels.

## Méthode de travail

Le projet est développé avec un workflow piloté par la documentation et assisté par des agents de code :

- `AGENTS.md` et `CLAUDE.md` donnent aux agents le contexte et les règles du projet ;
- les tâches sont suivies avec Backlog.md ;
- les travaux actifs vivent dans `docs/en-cours/`, l'historique (audits, plans) dans `docs/termines/` ;
- des skills de projet (`requirements-analyst`, `symfony-developer`, `code-reviewer`) sont définis dans `.agents/skills/`.

## Structure du projet

Aperçu simplifié :

```text
benleminbe/
├── assets/              # CSS, JavaScript et images sources
├── bin/                 # Exécutables Symfony
├── config/              # Configuration Symfony
├── cv/                  # Sources RenderCV et CV PDF générés (voir cv/README.md)
├── docs/                # Documentation stable, chantiers en cours et travaux terminés
├── migrations/          # Migrations Doctrine (zone privée)
├── public/              # Point d'entrée HTTP, assets compilés et fichiers publics
├── src/                 # Code PHP applicatif (Public/, Private/, Entity/, Twig/...)
├── templates/           # Templates Twig
├── tests/               # Tests PHPUnit (Unit, Functional) et Vitest (js)
├── tools/               # Scripts utilitaires
├── translations/        # Traductions FR/EN, source de vérité des contenus publics
├── composer.json        # Dépendances PHP
├── docker-compose.yml   # Service MariaDB
├── importmap.php        # Entrées JavaScript Asset Mapper
├── package.json         # Outils front-end
├── makefile             # Commandes de développement et de déploiement
└── README.md            # Documentation du projet
```

La documentation détaillée commence dans [`docs/documentation-index.md`](docs/documentation-index.md). La vue stable de l'architecture est dans [`docs/project-architecture.md`](docs/project-architecture.md).

## Roadmap

Évolutions possibles :

- enrichir les fiches projets avec plus de contexte métier et technique ;
- ouvrir l'univers `Articles` ;
- ajouter de nouveaux jeux à l'univers `Games` ;
- poursuivre les modules privés (intégration Spotify, Workout) ;
- améliorer progressivement l'accessibilité et les performances ;
- faire évoluer les outils du `lab` quand ils deviennent utiles au quotidien.

## Licence

Ce projet est distribué sous licence MIT. Voir le fichier [LICENSE](LICENSE).

## Auteur

**Benjamin Lemin**

Site web : [benlemin.be](https://benlemin.be)
