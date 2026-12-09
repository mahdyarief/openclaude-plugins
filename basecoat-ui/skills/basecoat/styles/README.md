# Basecoat styles

A **style** = `pack` (shape, from Basecoat) + `theme` (colour tokens) + `fonts`.

Pick a style by name from [presets.json](./presets.json). Each preset passes the
contrast and completeness gate in [check.mjs](./check.mjs).

The Basecoat CDN version has one home: [version.json](./version.json). The starter, the
gallery, the screenshot script and `scaffold.py` all read it, so a version bump is one edit.

## How to choose

| Intent | Preset |
|---|---|
| B2B dashboard, admin | corporate |
| Healthcare, regulated | clinical |
| Internal tools, ops | technical |
| Reports, reading | editorial |
| Consumer, lifestyle | soft-consumer |
| Retail, F&B | retail-warm |
| Analytics, creative tools | analytics |
| Operations, finance status boards | ops-green |
| Explainers, maps, timelines | metro-explainer |

### Themes without a preset

`neutral` has no preset on purpose: it is the safe fallback when a project needs Basecoat's
default grey and no preset fits. Use it directly when composing by hand:

```html
<link rel="stylesheet" href="./themes/neutral.css">
```

Every other theme is reachable through a preset. A new theme must either get a preset or a
paragraph here explaining when to pick it, so no theme file is unreachable from the docs.

## CDN setup

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/basecoat-css@1.3.0/dist/basecoat-<PACK>.cdn.min.css">
<link rel="stylesheet" href="./themes/<THEME>.css">
<link rel="stylesheet" href="<FONTS_HREF>">
```

Then add the `@theme inline` mapping from [customization.md](../customization.md) so Tailwind utilities resolve tokens.

## Tailwind v4 build

```css
@import "tailwindcss";
@import "basecoat-css/base.css";
@import "basecoat-css/components/button.css";
@import "basecoat-css/styles/<PACK>.css";
@import "./themes/<THEME>.css";
```

## Importing a tweakcn theme

Paste its `:root` / `.dark` blocks into a new file under `themes/`, then run
`node skills/basecoat/styles/check.mjs`. Every imported theme must use a descriptive
(non-brand) id and pass the gate.

## Operational tokens

Every theme also sets the tokens operational screens need, so a project never invents them:

| Token | Meaning | Fallback for a custom theme |
|---|---|---|
| `--body` | App surface behind cards (page background stays `--background`) | `--background` |
| `--table-header` | Table header surface | `--muted` |
| `--table-header-foreground` | Table header text | `--foreground` |
| `--table-stripe` | Zebra row surface | `--muted` |
| `--chart-6` | Sixth series colour | `--chart-4` |

A preset may set `sidebar-tone: "brand-dark"` for a dark sidebar on a light page; apply it by
putting `class="dark"` on the sidebar element, which applies that theme's `.dark` sidebar tokens
to the subtree only.

## What the gate checks

`node skills/basecoat/styles/check.mjs` fails on:

- a required token missing from `:root` or `.dark`, or defined in `:root` but not in `.dark`;
- a token value it cannot read (it understands `oklch()`, `rgb()`/`rgba()`, hex and one-level `var()`);
- text below 4.5:1: foreground, card, popover, primary/nav, secondary, muted, accent,
  destructive, sidebar text, and `--primary` on `--background` (prototype links);
- indicators below 3:1: `--destructive`, `--chart-1..6`, `--ring`, `--sidebar-ring`;
- preset problems: duplicate or non-kebab ids, unknown pack/theme, missing mood/useFor,
  a `sidebar-tone` other than `default`/`brand-dark`, incomplete fonts, or a `fonts.href` that
  does not load the family the preset names;
- operational token pairs (`--foreground` on `--body`, header text on `--table-header`) below 4.5:1;
- the starter template's `basecoat-css@<version>` pin disagreeing with `version.json`.

Hairlines (`--input`, `--border`, `--sidebar-border`) are reported as warnings, not failures:
they sit near 1.3:1 in the shadcn themes on purpose. Add `--verbose` to list every one.

## Screenshots and baselines

The repository gates the gallery and the starter prototype with screenshots:

```bash
cd scripts/test-basecoat-ui
npm run shots                 # gallery: 9 presets x light/dark x 1280/390
npm run shots -- --dialogs    # adds the open dialog at 1280
npm run shots -- --update-baselines   # record the visual baseline
npm run prototype-shots -- --presets=corporate,clinical   # scaffolded pages
```

`baselines/gallery.json` stores each image's structural hash plus the computed `--primary` and
`--background`, so a token edit fails the run even when the 8x8 hash does not move. Change a
preset or theme on purpose, then rerun with `--update-baselines` and review the diff.

Pack CSS is cached in `scripts/test-basecoat-ui/.cache/cdn/<version>/` and retried once; a CDN
failure reports the URL and version instead of a layout finding.

## Offline

Fonts load from Google Fonts CDN. Without network, fall back to the system stack
documented in each preset's `fonts` field.
