# Deploiement Et Verification

Ce document decrit les cibles principales du `makefile` et la procedure de deploiement associee.

## Cibles Principales

### `make check`

Verification locale de reference. Elle couvre:

- les metadonnees Composer ;
- la syntaxe PHP ;
- les fichiers YAML ;
- les templates Twig ;
- le conteneur Symfony ;
- la correspondance entre les CV PDF de `cv/build/` et leurs sources (`app:cv:generate --check`) ;
- le format Markdown, vérifiable séparément via `npm run lint:md` si besoin, avec regles JetBrains synchronisees via `.editorconfig` ;
- les fichiers CSS ;
- les fichiers JavaScript ;
- les tests JavaScript.

Quand cette verification passe, lancer ensuite:

```bash
make cc
```

Cette seconde commande recompile les assets et nettoie le cache, ce qui permet de voir plus vite le rendu applique dans le navigateur apres une modification.

Dans JetBrains, verifier aussi que l'option `Enable EditorConfig support` reste active pour le plugin Markdown, sinon l'autoformat de l'IDE peut diverger des regles partagees du projet.

### `make reload_assets`

Recompile les assets avec Asset Mapper en environnement de developpement.

Usage typique:

```bash
make reload_assets
```

### `make cc`

Nettoie le cache apres recompilation des assets.

Usage typique:

```bash
make cc
```

### `make gpt_docs`

Compile un document Markdown de contexte pour ChatGPT.

Le fichier généré est `var/gpt/consolidated-markdown-context.md`.

Il agrège le `README.md` et toute la documentation Markdown du dossier `docs/` pour partager rapidement l'état actuel du dépôt.

### `make migrate`

Execute les migrations Doctrine dans l'environnement courant.

Par defaut, la cible utilise `dev`. Pour viser un autre environnement, passer `MIGRATION_ENV`.

Usage typique:

```bash
make migrate
```

Pour executer les migrations en production:

```bash
make migrate MIGRATION_ENV=prod
```

### `make deploy`

Procedure de deploiement standard du site.

Ordre des operations:

1. `git pull --rebase`
2. `composer install --no-dev --optimize-autoloader --no-interaction`
3. suppression de `var/cache/prod` : le conteneur compile du deploiement precedent peut ne plus correspondre aux paquets mis a jour, et `make migrate` planterait en le chargeant (incident du 2026-12-07 avec DoctrineBundle 3.4)
4. preparation du fichier de log `var/log/cv-downloads.log`
5. `make migrate MIGRATION_ENV=prod`
6. `cache:clear --env=prod`
7. `cache:warmup --env=prod`
8. `importmap:install --env=prod`
9. `asset-map:compile --env=prod`
10. generation du sitemap
11. `make private-prod-check`

Usage typique:

```bash
make deploy
```

### `make private-prod-check`

Smoke test public de la zone privee en production.

Verifications:

- `/private` redirige vers `/private/login` sans session ;
- la page de login expose le CSRF ;
- la page de login affiche bien le titre attendu ;
- les routes privees principales redirigent vers le login sans session ;
- la base de donnees de production est joignable via Doctrine avec une requete simple ;
- `robots.txt` bloque `/private/` ;
- `sitemap.xml` n'expose aucune URL privee ;
- l'entrypoint prive est disponible ;
- l'entrypoint prive reference le CSS prive, le helper de copie et le theme switcher.

Variables utiles:

```bash
make private-prod-check PRIVATE_BASE_URL=https://example.com
```

En local, on peut aussi pointer le check vers `http://127.0.0.1:8001` quand un serveur Symfony tourne deja.

Pour les ceremonies WebAuthn manuelles, utiliser `http://benleminbe.localhost:8001` (port fixe de `make serv`), pas `http://127.0.0.1:8001`.

Usage typique:

```bash
make private-prod-check
```

Variables utiles:

```bash
make private-prod-check PRIVATE_BASE_URL=https://example.com
```

### `make private-prod-auth-check`

Smoke test authentifie de la zone privee en production.

Verifications:

- une connexion invalide reste sur le login avec le message d'erreur attendu ;
- une connexion valide ouvre le dashboard prive ;
- le dashboard contient le lien de deconnexion ;
- le dashboard reste marque `noindex,nofollow` ;
- le logout invalide la session ;
- `/private` redevient inaccessible apres logout.

Variables utiles:

```bash
make private-prod-auth-check PRIVATE_BASE_URL=https://example.com PRIVATE_ADMIN_USERNAME=private_admin
```

Pour l'automatisation locale ou CI, fournir aussi le mot de passe de secours sans interaction:

```bash
make private-prod-auth-check PRIVATE_BASE_URL=http://127.0.0.1:8001 PRIVATE_ADMIN_PASSWORD=private-dev-password
```

Le mot de passe ne doit jamais etre journalise.

Usage typique:

```bash
make private-prod-auth-check
```

Variables utiles:

```bash
make private-prod-auth-check PRIVATE_BASE_URL=https://example.com PRIVATE_ADMIN_USERNAME=private_admin
```

### `make private-admin-secret`

Crée ou met a jour le hash du mot de passe admin prive dans les Symfony Secrets.

### `make pagespeed_audit`

Lance la collecte PageSpeed selon les parametres passes en variables d'environnement.

## Procedure De Reference

Pour un deploiement standard:

```bash
make deploy
```

Si la partie privee doit etre verifiee manuellement apres un incident ou un changement de config, lancer aussi:

```bash
make private-prod-auth-check
```

## Remarques

- les scripts shell d'implementation des verifications privees vivent dans `tools/private/` ;
- les cibles de deploiement supposent que les secrets prod et les identifiants base de donnees sont deja valides ;
- en cas de probleme sur `/private/network`, verifier d'abord l'etat de la base avant d'interpréter un défaut d'affichage ;
- `make private-prod-check` ne demande pas de secret et peut servir de smoke test rapide apres un deploiement ;
- il inclut aussi un test d'accessibilite base sur `php bin/console dbal:run-sql 'SELECT 1' --env=prod --no-interaction`.
- les tests WebAuthn manuels restent necessaires dans un navigateur reel avec HTTPS et un authenticator physique ou systeme;
- après un deploiement, verifier aussi que la base de developpement ou de recette a recu la migration `Version20260625183000` si un environnement local ou de staging sert aux smoke tests.
