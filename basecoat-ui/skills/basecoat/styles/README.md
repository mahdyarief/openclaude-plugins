# Basecoat styles

A **style** = `pack` (shape, from Basecoat) + `theme` (colour tokens) + `fonts`.

Pick a style by name from [presets.json](./presets.json). Each preset passes the
contrast and completeness gate in [check.mjs](./check.mjs).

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
| Explainers, maps, timelines | metro-explainer |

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

## Offline

Fonts load from Google Fonts CDN. Without network, fall back to the system stack
documented in each preset's `fonts` field.
