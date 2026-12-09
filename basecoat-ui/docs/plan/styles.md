# Selectable styles for basecoat-ui: implementation plan

Status: Phase 1-3 implemented; phase 4 gallery + 2.4.0 done (cbc0cce); prototype.css token override fix landed;
screenshot matrix done (ebe07f7); gate hardened (destructive/popover/sidebar text pairs, readable-colour parsing,
preset integrity), gallery covers form/popover/dialog tokens and `?style=`, and `/basecoat-ui:style` shipped.
Target version: 2.4.0.

Part of [design-foundation.md](design-foundation.md): this file is axis 1 (style) of that plan.

## Problem

Today "style" in this plugin means only the 8 Basecoat style packs (`customization.md`).
Checked against the 1.3.0 CDN bundles: every pack ships the same neutral `--primary`
(`oklch(.205 0 0)`) and the same `--font-sans: "Geist"`, which no page actually loads.
Packs change shape and density only. So an agent building with this plugin can pick
"rounded vs square", but not colour, typography or mood, and every prototype looks like
default shadcn grey.

The `claude-artifacts` design guide shows the format that works: a short list of named
styles, each a complete decision (type pair + palette + layout mood), chosen by intent.

## Goal

A **style** = `pack` (shape, from Basecoat) + `theme` (colour tokens) + `fonts`.
Agents and the prototype starter can pick a style by name, and every style passes a
contrast check in light and dark mode. Lean rules still hold: theming only by overriding
token values (rules/lean.md §4), no component CSS.

## Non-goals

- No brand replicas (no "Vercel", "Linear", "Claude" styles). Collections such as
  awesome-design-md copy real brands; use them as inspiration for moods only.
- No visual theme editor. tweakcn already is one; we document how to import its output.
- No new components.

## Deliverables

### 1. Theme token files: `skills/basecoat/styles/themes/<id>.css`

One file per colour theme, each with a full `:root { }` and `.dark { }` block covering every
token in design-system.md: surfaces, primary/secondary/muted/accent, destructive, border,
input, ring, the 8 sidebar tokens, and `--chart-1..5`. Charts follow the lean.md §4 status map
(`chart-1` brand, `chart-2` ok, `chart-3` warning, `chart-4` comparison, `chart-5` accent).

First set, about 10 themes:

| id | Base | Use for |
|---|---|---|
| neutral | shadcn default (current) | anything, safe default |
| slate | shadcn slate | internal tools, admin |
| blue | shadcn blue | corporate, B2B dashboards |
| clinical | calm blue + cool surfaces (lean.md §4 note) | healthcare, regulated |
| green | shadcn green | operations, finance "ok" heavy |
| amber | warm orange/amber | retail, F&B, consumer |
| violet | shadcn violet | analytics, creative tools |
| rose | shadcn rose | consumer, lifestyle |
| ink | near-black + one red accent | editorial, reports |
| metro | white, red #e6261f, blue #0a5cff, amber #ffb400, green #00a05a | explainers, maps, timelines |

Source: shadcn's MIT base/colour themes first. tweakcn presets only after checking the repo
licence and recording it in THIRD_PARTY_NOTICES.md.

### 2. Style presets: `skills/basecoat/styles/presets.json`

```json
{ "id": "corporate", "label": "Corporate", "pack": "nova", "theme": "blue",
  "fonts": { "sans": "Inter", "heading": "Inter", "mono": "JetBrains Mono",
             "href": "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono&display=swap" },
  "mood": "calm, dense, trustworthy", "useFor": ["B2B dashboard", "admin"] }
```

About 8 presets, each a pack+theme+font decision:
corporate (nova+blue+Inter), clinical (vega+clinical+Source Sans 3), technical (lyra+slate+IBM Plex Sans/Mono),
editorial (mira+ink+Source Serif 4 headings), soft-consumer (luma+rose+Figtree),
retail-warm (rhea+amber+Plus Jakarta Sans), analytics (nova+violet+Geist, loaded this time),
metro-explainer (vega+metro+Figtree 800).

### 3. Font tokens

Basecoat reads `--font-sans`/`--font-mono`. Add `--font-heading` and map it in the
`@theme inline` block (`--font-heading: var(--font-heading)`), so headings use `font-heading`.
Each preset carries one Google Fonts `href` (one `<link>`, `display=swap`) plus a system
fallback stack. Offline/no-network: fall back to the stack, documented.

### 4. Contrast and completeness check: `skills/basecoat/styles/check.mjs`

Node, no dependencies. For every theme, light and dark:
- OKLCH to sRGB, then WCAG contrast: foreground/background, card-foreground/card,
  primary-foreground/primary, muted-foreground/background and muted ≥ 4.5:1;
  `chart-1..5` and `destructive` against card ≥ 3:1; `ring` against background ≥ 3:1.
- every token set in `:root` is set again in `.dark` (the lean.md §4 leak).
- presets.json references only existing packs, themes and fonts.
Exit non-zero with a per-token report. This is the gate for any new theme.

### 5. Docs

- `skills/basecoat/styles/README.md`: how to choose (intent → preset table), how to compose
  pack + theme + fonts in CDN and Tailwind-build setups, how to import a tweakcn theme
  (paste its `:root`/`.dark`, then run check.mjs).
- `customization.md`: say plainly that packs change shape only; link to styles.
- `SKILL.md` Setup + `design-system.md` + `basecoat-dashboard/foundations/theme.md`: point to
  styles; one line in the component workflow: "pick a preset before the first page".
- `README.md`, plugin.json version 2.4.0.

### 6. Prototype starter

- Copy `styles/themes/*.css` and `presets.json` into `assets/starter/styles/` at scaffold time.
- `index.html`: `<link id="bc-pack">`, `<link id="bc-theme">`, `<link id="bc-fonts">`.
- A style picker in the prototype header (Basecoat select/popover): preset, then optional
  pack/theme override, plus light/dark. It saves to localStorage and reads `?style=<preset>`,
  so a reviewer link opens with the same look.
- `prototype.css`: replace its hard-coded `system-ui` and heading weights with
  `var(--font-sans)` / `var(--font-heading)` so presets actually show.
- `scaffold.py --style <preset>`: validated against presets.json and written into
  `project.mjs` as the default. The handoff section of PROTOTYPE.md records the chosen style.

### 7. Optional command: `commands/style.md`

`/basecoat-ui:style` lists presets with mood and use-for, or prints the exact `<link>` and
`<style>` blocks for one preset. Skip if the README table proves enough.

## Order

1. Themes + check.mjs (themes are useless without the gate).
2. presets.json + font tokens + styles/README.md + doc updates.
3. Starter: picker, `?style=`, prototype.css fix, `scaffold.py --style`.
4. Gallery and screenshots (below), version bump, notices.

## Verification

- `node skills/basecoat/styles/check.mjs` passes for every theme.
- A `styles/gallery.html` page renders button, badge, card, table, alert, tabs, progress,
  sidebar and one chart with the token colours. Headless Chrome screenshots per preset ×
  light/dark at 1280 and 390 px; review the matrix by eye.
- `scaffold.py /tmp/x --style clinical` → serve → the page loads clinical, picker switches
  preset, reload keeps it, `?style=metro-explainer` overrides it.
- Screenshot matrix: `cd scripts/test-basecoat-ui && npm run shots` writes 8 presets × light/dark × 1280/390 px to the git-ignored `test-results/gallery/`, prints a per-row layout report, and exits non-zero when a row is clipped or the page scrolls sideways. `--presets=` and `--sizes=` narrow the run.
- CI runs both gates on every `basecoat-ui/**` change: `check.mjs` before the browser tests and `npm run shots` after them.
- Basecoat CDN version is read from `skills/basecoat/styles/version.json`; the starter, gallery, screenshot script and `scaffold.py` share that one value.
- Existing prototype browser checks (commit 5ef508e) still pass.
- grep: no new component class names, no `space-x/y`, no raw colours outside themes/*.css.

## Decisions (2026-12-08)

1. Theme count: about 10, as listed in deliverable 1.
2. Sources: shadcn (MIT) plus tweakcn presets. Before copying any tweakcn preset, confirm the
   tweakcn repo licence and record it in THIRD_PARTY_NOTICES.md; every imported theme must pass
   check.mjs and carry a descriptive (non-brand) id.
3. Style picker is dev-only: shown with `?dev`. Reviewers see the scaffold default or the
   `?style=<preset>` from the link.
4. Fonts load from Google Fonts CDN; offline falls back to the system stack.
