# Design foundation for AI-generated Basecoat UI: implementation plan

Status: implemented, 2026-12-09. Supersedes the scope of `styles.md`, which becomes axis 1 below.
All five phases are implemented (phase 4 adds signatures, rules, tones and variation mode; phase 5
adds scaffold flags, the density picker and eval briefs). See [progress.md](../progress.md).
Enrichment input (mode, density values, layouts, gates): [enrichment-features.md](enrichment-features.md).

## Goal

An AI agent using this plugin produces designs that **vary** from project to project and
**stay standard**: every page is Basecoat markup, token-themed, accessible, and passes the
same automated checks.

The method: variation comes only from choosing values on named axes; each value lives in a
registry; a spec records the choices; scripts reject anything outside the registries.
The agent's freedom is in which values it picks, never in inventing CSS or classes.

```
request ─► design spec (choices from registries) ─► check-spec ─► render from registry markup
                                                                     │
                     handoff (spec in PROTOTYPE.md) ◄─ screenshots ◄─ lint-html + contrast
```

## What exists today

- Components: 58 reference files with anatomy and anti-patterns (`skills/basecoat/components`).
- Rules: lean, composition, forms, icons, styling (`skills/basecoat/rules`).
- Dashboard skill: page-types (dashboard 01-07, auth), block-patterns (sidebars 01-16, metrics),
  content strategy (25-fragment budget), audit checklist.
- Gaps: 8 style packs vary shape only, with one neutral palette (see styles.md); block patterns
  charts/forms/navigation/tables and page types settings/reading-views are 3-line stubs; no layout
  choice beyond "sidebar app"; the audit is a manual checklist, so nothing enforces "standard".

## The design spec

Every page or prototype starts by writing `design.json`. JSON, so scripts read it with no
dependencies; the agent renders a readable summary into DESIGN.md / PROTOTYPE.md.

```json
{
  "intent":  { "audience": "outlet managers", "task": "compare outlets daily",
               "tone": "calm", "context": "desk" },
  "style":   { "preset": "corporate" },
  "layout":  "sidebar-app",
  "density": "compact",
  "signature": "hero-metric",
  "pages": [
    { "id": "overview", "type": "dashboard-03", "blocks": ["kpi-row-4", "chart-area-wide", "table-ranked"],
      "primaryAction": "Export CSV" }
  ]
}
```

Every value except free text (audience, task, action labels) must be an id from a registry.

## Axes and registries

Each registry entry has: `id`, when to use, when not to use, the markup reference it renders
from, and `requires` / `excludes` constraints. Registries are Markdown for agents plus one
`registry.json` index for scripts.

| # | Axis | Values (first cut) | Varies | Source |
|---|---|---|---|---|
| 1 | style | ~8 presets = pack × theme × fonts; ~10 themes | colour, shape, type | styles.md |
| 2 | layout | sidebar-app, topnav-wide, master-detail, command-center (TV), report-column, wizard-focus, canvas-builder | page structure | new `layouts/` |
| 3 | density | comfortable, compact, dense | rhythm, sizes, row height | new, one table of utilities per level |
| 4 | page type | dashboard-01..07, auth-*, settings-*, reading-* | page skeleton | existing page-types, fill stubs |
| 5 | blocks | kpi-*, chart-*, table-*, form-*, nav-* with ids | content modules | existing block-patterns, fill stubs, add ids |
| 6 | signature | hero-metric, big-number-band, timeline, metro-line, floor-map, editorial-lede, none | one memorable element | new `signatures/` |
| 7 | tone | calm, dense, editorial, warm, technical, playful | which values 1–6 the agent prefers | intent table |

Tone is not rendered directly; it ranks values on the other axes (for example, editorial
prefers report-column, the ink theme and a serif heading).

Signatures are the controlled creative slot: at most one per page, built only from Basecoat
components, tokens and Tailwind utilities (no component CSS), each with a fallback for phones.

### Compatibility rules: `rules.json`

Declarative `requires` / `excludes`, checked by script. Examples:
- `command-center` requires `context: tv`, `density: comfortable`, and dark mode on.
- `pack: lyra` excludes `density: comfortable`.
- `tone: playful` excludes the `clinical` theme.
- `signature: metro-line` requires the `metro` theme or a theme with 4 distinct chart tokens.
- `report-column` excludes `canvas-builder` blocks.
- At most 1 signature per page; 25-fragment budget per first viewport (content-strategy).

## Generation protocol (new skill: `basecoat-design`)

1. **Brief → spec.** Fill `intent` from the request. For each axis, take the top value the
   tone table ranks; record why in one line per axis.
2. **Variation mode** (when asked to explore, or "beri beberapa alternatif"): produce N specs,
   each differing from the others on at least 2 of the axes style, layout, signature, density.
   Optional `seed` for reproducible picks.
3. **Check spec.** `node check-spec.mjs design.json`: ids exist, rules hold.
4. **Render** only from registry markup: layout skeleton → page type slots → blocks →
   components (existing component workflow). Style comes from the preset's `<link>` and token
   `<style>` blocks (lean.md: at most 2 `<style>` blocks).
5. **Lint output.** `node lint-html.mjs page.html` (below). Fix until clean.
6. **See it.** Headless screenshots at 1280 and 390 px, light and dark; fix overflow.
7. **Hand off.** The spec plus the "why" lines go into PROTOTYPE.md or DESIGN.md.

## Gates (what makes it "standard")

All Node, no dependencies, in `skills/basecoat-design/scripts/`:

- **check-spec.mjs**: schema, registry ids, rules.json, fragment budget estimate.
- **check-theme.mjs**: from styles.md. WCAG contrast of token pairs in light and dark, and
  every `:root` token redefined in `.dark`.
- **lint-html.mjs**: a static check of generated HTML, which replaces most of the manual audit:
  - class whitelist built from the component reference files plus Tailwind utility patterns,
    so unknown "Basecoat-looking" classes fail (lean.md: never invent class names);
  - forbidden: DaisyUI classes, Tailwind v3 utilities, `space-x/y-*`, arbitrary px and raw
    colours outside theme blocks, `border` on `.card`, more than 2 `<style>` blocks;
  - structure: tabs have tablist/tab/tabpanel, dialogs have `aria-labelledby`, icon-only
    buttons have labels, images have alt, one `h1`;
  - spec conformance: rendered `data-block` and `data-signature` attributes match design.json.
- **screenshot step**: no headless flow exists in this plugin yet; add a zero-dependency
  CDP driver (enrichment-features.md E4).

## Prototype starter integration

- `scaffold.py --spec design.json` (or `--style --layout --density`) writes the spec into the
  project and picks the layout skeleton.
- Dev-only picker (`?dev`, from styles.md decisions) switches style and density live; layout
  changes need a re-scaffold.
- `?style=<preset>` in reviewer links.

## Evaluation: proof the foundation works

A fixed set of 6 briefs in `skills/basecoat-design/evals/` (hospital queue dashboard, retail BI
overview, settings page, executive TV wall, monthly report, onboarding wizard).

- **Standard**: for each brief, generate and run all gates. Target 100% gate pass.
- **Variety**: run variation mode with N=3 per brief; every pair of specs differs on at least
  2 axes, and the screenshot matrix is reviewed by eye for "do these look like different products".
- Re-run after any registry change.

## Phases

1. **Spec + styles**: design.json schema, check-spec.mjs, styles.md deliverables (themes,
   presets, fonts, check-theme.mjs).
2. **Standard gate**: lint-html.mjs with the whitelist; trim the manual audit checklist to what
   the script cannot check.
3. **Structure registries**: layouts (7), density table, ids on existing blocks, fill the stub
   block patterns and page types.
4. **Creative slot + rules**: signatures (6), rules.json, tone table, variation mode.
5. **Starter + evals**: scaffold flags, dev picker, the 6-brief eval, version 2.4.0 → 3.0.0 if
   the skill layout changes.

Each phase ships on its own and keeps existing skills working.

## Decisions carried over (styles.md)

~10 themes; shadcn + tweakcn (licence check first, non-brand ids); picker dev-only; Google Fonts CDN.

## Open decisions

1. New skill `basecoat-design` that routes into basecoat-dashboard, or fold the protocol into
   basecoat-dashboard? (Recommendation: new skill; dashboard stays the block/page library.)
2. Scope of layouts: dashboard/admin only, or also marketing-style pages (landing, explainer)?
