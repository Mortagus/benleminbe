---
name: "Benjamin Lemin — Creative Developer"
description: "Bilingual (FR/EN) dual-mode technical portfolio & long-form documentation design system pairing warm sand light surfaces with dark slate blueprint surfaces."
---

## Overview

This design system powers Benjamin Lemin's personal website (portfolio, online CV, technical writing, and future interactive labs) built for Symfony and Twig. It balances **technical precision** (subtle blueprint grid, monospace metadata, structured spec cards) with **approachable clarity** (softened `8px`–`12px` corners, generous reading measure for text-heavy pages, and zero visual noise).

- **Personality:** Credible, structured, curious, calm.
- **Audience:** Technical leads, recruiters, product teams, and fellow PHP/Symfony/Drupal engineers.
- **Style:** Technical Blueprint / Structured Editorial — clean `1px` borders, tonal surface elevation, and clear typographic hierarchy.

## Colors

The system supports two deliberate polarities rather than a naive color inversion:
- **Light Mode:** Preserves Benjamin's warm sand (`#F2E3C6`) and cream (`#F8F1E4`) grounds with crisp white cards (`#FFFFFF`), anthracite ink (`#2B2B2B`), and cerulean blue (`#2B6F94`) primary accents.
- **Dark Mode:** Uses deep slate-charcoal (`#0D1117`) and elevated slate panels (`#151B23`, `#1C2430`) with off-white ink (`#E6EDF3`), international signal orange (`#FF6B3D`) primary accents, and sky cyan (`#38BDF8`) secondary tags.

```yaml
colors:
  light:
    primary: "#2B6F94"
    on-primary: "#FFFFFF"
    secondary: "#7DB9DE"
    on-secondary: "#10202A"
    surface: "#F2E3C6"
    surface-container-low: "#F8F1E4"
    surface-container: "#FFFFFF"
    on-surface: "#2B2B2B"
    on-surface-variant: "#5B6472"
    outline: "#E0CDA9"
  dark:
    primary: "#FF6B3D"
    on-primary: "#0D1117"
    secondary: "#38BDF8"
    on-secondary: "#0D1117"
    surface: "#0D1117"
    surface-container-low: "#151B23"
    surface-container: "#1C2430"
    on-surface: "#E6EDF3"
    on-surface-variant: "#8B949E"
    outline: "#2A3441"
```

## Typography

Three Google Fonts roles establish a clear separation between architectural headings, long-form reading, and technical metadata:
- **Space Grotesk (`display` / `headline`):** Crisp geometric headings that give the site an unmistakable engineering voice.
- **IBM Plex Sans (`body`):** Neutral, open-counter sans-serif optimized for long-form technical essays and dense CV pages (`max-w-prose` / `65ch`).
- **JetBrains Mono (`mono`):** Used strictly for section indices (`01 //`), stack tags, dates (`tabular-nums`), and compact utility controls.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  body-lg:
    fontFamily: "IBM Plex Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "IBM Plex Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "IBM Plex Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

The layout uses a centered max-width container (`1280px` / `max-w-7xl`) with `20px` mobile and `32px` desktop horizontal padding, built on a `4px` / `8px` spacing rhythm. For text-heavy pages (articles, case studies, CV), prose columns are strictly bounded to `65ch` (`max-w-prose`) so lines stay comfortable to scan.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through **crisp `1px` `outline` borders** and **subtle tonal layering** (`surface` → `surface-container-low` → `surface-container`) over a faint `32px` blueprint grid background—avoiding heavy drop shadows or glassmorphism blur cards.

## Shapes

Sharp 90° corners feel overly rigid; instead, the system uses **restrained, technical corner radii**: `12px` (`md`) for cards and panels, `8px` (`DEFAULT`) for buttons and inner containers, and `6px` (`sm`) for badges, toggles, and tags.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is understated, fast, and strictly limited to `opacity`, `color`, and `border-color` transitions (`150ms`–`200ms`). All animations respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Bilingual (FR / EN):** French is the primary voice, with full English parity. Keep labels concise so translated strings never break button or nav widths.
- **Tone:** Direct, pragmatic, grounded—no hype, no buzzwords, no invented metrics.
- **Action Labels:** Use clear outcome-oriented verbs (`Me contacter`, `Télécharger mon CV`, `Lire l'article`).
- **Numbers & Dates:** Always apply `tabular-nums` to experience years (`15+`) and timeline dates.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
