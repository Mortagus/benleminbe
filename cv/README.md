# CV PDF

Ce dossier contient le rendu des CV publiés sur le site, servis par la route
`/{_locale}/cv` (`/fr/cv`, `/en/cv`).

Le contenu du CV ne se rédige pas ici. La matière source (`super-cv/`) et la
rédaction des fichiers RenderCV vivent dans le projet privé CV. Le site ne garde
que ce qui est nécessaire au rendu et publiable dans un dépôt public.

## Contenu

| Chemin                          | Rôle                                                                    |
| ------------------------------- | ----------------------------------------------------------------------- |
| `cv.en.yaml`                    | CV anglais, copie de `rendercv/benjamin_lemin_cv.yaml` du projet CV     |
| `cv.fr.yaml`                    | CV français, copie de `rendercv/benjamin_lemin_cv_fr.yaml` du projet CV |
| `flowcv/`                       | Thème Typst, copie de `rendercv/flowcv/` du projet CV                   |
| `build/cv.<locale>.pdf`         | PDF générés, versionnés et servis en production                         |
| `build/cv.<locale>.fingerprint` | Empreinte des sources qui ont produit le PDF                            |

Le thème doit rester à côté des fichiers YAML : RenderCV cherche le dossier du
thème (`design.theme`) dans le même dossier que le fichier d'entrée.

Une langue sans PDF généré est servie en anglais (repli de `/{_locale}/cv`).
Le CV français est une traduction fidèle de l'anglais : toute modification de
contenu se fait dans les deux fichiers.

## Mettre à jour le CV

1. Modifier le YAML ou le thème dans le projet CV.
2. Copier dans ce dossier le YAML (renommé `cv.<locale>.yaml`) et le dossier du thème.
3. Lancer `make cv`.
4. Vérifier le PDF dans `build/`, puis commiter les sources et `build/`.

`make cv` ne régénère que les langues dont le YAML ou le thème a changé. Après
une mise à jour de RenderCV, forcer la régénération :

```bash
php bin/console app:cv:generate --force
```

## Pourquoi les PDF sont versionnés

RenderCV 2.8 demande Python 3.12 ou plus, et la production n'a que Python 3.9.
Les PDF sont donc générés en local et versionnés, et la production se contente
de les servir.

`make check` (et donc le hook `pre-commit`) lance `app:cv:generate --check`. Cette
vérification échoue si un YAML ou le thème a changé sans que le PDF ait été
régénéré. Elle n'a pas besoin de RenderCV.

## Prérequis local

RenderCV est installé avec `uv` :

```bash
uv tool install "rendercv[full]"
```
