# Enrichment features: runtime kit, operate density and design-foundation input

Status: E4-E6 implemented 2026-12-09 (see [progress.md](../progress.md)); the rest of this document
is the design rationale. Follows [implementation.md](implementation.md) (component references, done) and feeds
[design-foundation.md](design-foundation.md).

The scripts landed in `skills/basecoat/scripts/` and the runtime kit in
`skills/basecoat-prototype/assets/starter/js/ui/` rather than a separate `basecoat-design` skill, so the
existing gates and starter keep one home.

## Review of the current plans

### implementation.md

Done as **markdown references only**. Gaps:

1. **No runtime code.** Searchable select (sync + async, keyboard, request race guard, viewport-aware popover),
   confirm promise over alert-dialog, upload field and an unsaved-changes navigation guard are described but not
   shipped. Every project re-implements ~300 lines of keyboard, race and positioning logic.
2. **Missing block patterns** common to operational screens: summary line, inline usage bar with an `Over` badge,
   choice tiles, `<details>More details</details>` metadata block, expand row for columns beyond 9.
3. **Missing theme tokens** operational apps need: `--body` (app background under cards), `--table-header`,
   `--table-header-foreground`, `--table-stripe`, `--chart-6`, and a dark brand sidebar on a light app.
   Themes in styles.md define none of them, so each project invents its own.
4. **No allowed CSS exceptions.** lean.md bans component CSS, but three cases are legitimate: page loading that
   must render before the Tailwind runtime, A4 print sheets (`@page`), and `<meter>` styling. A rule without its
   exceptions makes agents either break it or produce worse UI.

### design-foundation.md

1. **Wrong premise:** "screenshot step: existing headless Chrome flow from the prototype skill". This plugin has
   no CDP, puppeteer or headless code. Add one (E4); phases 3 and 5 depend on it.
2. **Two sources of truth.** The plan has `design.json` plus a "readable summary into DESIGN.md". Decide:
   `design.json` is the machine source; DESIGN.md is **generated** from it with YAML frontmatter (`mode`, `stack`,
   `tokens`, `size`) and fixed sections (Overview, Colors, Typography, Layout, Elevation, Shapes, Components,
   Do's and Don'ts), plus a "generated, edit design.json" line.
3. **Density axis has no values.** Proposed `compact` row: header `h-14`, title row ≤ 56px holding title, filters
   and primary action, controls `h-9`, table rows 36–40px (`px-3 py-2`), print rows 28px, section `gap-4` never
   above `gap-6`, page `p-4 lg:px-6`, primary data above the fold at 1440×900 (y ≈ 200px). Derive `comfortable`
   and `dense` from it.
4. **Intent lacks mode.** Add `intent.mode: operate | monitor | explore | present`. Tone ranks style; mode ranks
   layout and density. Example rules: `operate` → `compact`, ≤ 9 default columns, ≤ 2 ⓘ tooltips;
   `present` → `comfortable`.
5. **Layout registry misses two shapes:** `mobile-scanner` (phone frame, large targets, one task per screen) and
   `print-sheet` (one A4 page, 28px rows). `report-column` is a reading layout, not a print layout.
6. **Content rules are not in the gates:** no integration jargon by default, percentages without decimals, unit
   in the header not in every cell, `tabular-nums` right-aligned numbers, default filters never open on an empty
   page, empty states say why and what to change, no Unicode glyphs as icons. Lintable: `✓ ‹ ›` glyphs, `%` with
   decimals in static text, numeric `td` without `text-right`. The rest goes into the trimmed manual audit.
7. **Lint exceptions need a format.** `lint-allow.json` entries with rule, value, file, date and reason, so the
   three CSS cases above pass with a recorded reason instead of a silent hole.
8. **Signatures:** add `capacity-band`, a capacity bar with an over-limit state, built from the inline usage bar
   block. A functional signature for operate pages.

### basecoat-prototype

Free Use + scenarios exist (starter, `scenario.mjs`, `scenarios.md`). Missing:

- **Autoplay playback:** steps declare `act: ["click"|"type"|"check", selector, value]`; the guide performs the
  real action with an adjustable delay (0.5–30s, saved per session) and skips disabled, hidden or inert targets.
  Turns a scenario into an unattended demo.
- **Cross-surface handoff:** a chapter that starts on web and continues on mobile passes a mock snapshot and
  context.
- **Role sign-in per chapter** and a mock login role switcher that previews each role's menu, with navigation
  and permissions from one source.
- **Unsaved-changes guard** on hash routes (`beforeLeave`), needed by any prototype with forms.

## Work items

Ordered by value per effort. Each item ships alone.

| # | Item | Lands in |
|---|---|---|
| E1 | Extended tokens: `--body`, `--table-header(-foreground)`, `--table-stripe`, `--chart-6` (optional, fallback to `--background`/`--muted`); preset field `sidebar-tone: default \| brand-dark` | `styles/themes/*.css`, `check.mjs` (table-header contrast, completeness), `design-system.md` |
| E2 | Block patterns: summary line, inline usage bar + `Over`, choice tiles, metadata `<details>`, expand row | `basecoat-dashboard/block-patterns/{metrics,tables,forms}.md`, with ids for the block registry |
| E3 | Density table (comfortable/compact/dense) and operate content rules | new `basecoat/rules/density.md` (move lean.md §10–11 there, leave a link) |
| E4 | Zero-dependency CDP driver + screenshot script (1280/390, light/dark) + console-error capture | `skills/basecoat-design/scripts/{cdp,shoot}.mjs`; prototype README uses it |
| E5 | Runtime kit, opt-in, plain ES modules, no build: `search-select.mjs` (sync + async in one file), `confirm.mjs`, `nav-guard.mjs` | `basecoat-prototype/assets/starter/js/ui/`; component md files link to it |
| E6 | Scenario playback (`act`) and cross-surface handoff | `starter/js/core/scenario.mjs`, `references/scenarios.md` |
| E7 | Layouts `mobile-scanner`, `print-sheet`; print rules with the `@page` exception | design-foundation layout registry, `rules/density.md` print section |
| E8 | DESIGN.md generator from design.json | `skills/basecoat-design/scripts/design-md.mjs` |
| E9 | `lint-allow.json` exception format + the 3 allowed CSS cases | design-foundation gates, lean.md |

E5 note: the status badge stays Basecoat-native. A soft-tint badge with a tone dot (`--tone` + `color-mix`) looks
better; record it as a **candidate upstream Basecoat variant**, not as plugin CSS.

## Changes to design-foundation phases

- Phase 1 (spec + styles): add `intent.mode`, E1 tokens, E8 generator.
- Phase 2 (standard gate): E9 allowlist; lintable content rules from review point 6; DOM checks depend on E4.
- Phase 3 (structure): density values from E3, layouts from E7, blocks from E2.
- Phase 4 (creative slot): `capacity-band` signature.
- Phase 5 (starter + evals): E5, E6; add a 7th eval brief: "warehouse operate screen + A4 printout + phone scanner".

## Verification

- `node skills/basecoat/styles/check.mjs` passes with the E1 tokens in every theme, light and dark.
- `shoot.mjs` produces the 4-shot matrix for the starter with no console errors.
- Runtime kit: a starter page with a sync and an async search-select passes keyboard (arrows, Enter, Esc),
  native `FormData` submit, and a stale-response race; nav guard blocks Back on a dirty form and restores the URL.
- Playback: a starter chapter with `act` steps completes unattended; disabled targets are skipped, not clicked.

## Out of scope

Domain business modules, mock data, permission registry generators, project process (plan progress, journals).

## Open decisions

1. E5 runtime kit in the prototype starter only, or also `skills/basecoat/runtime/` for non-prototype pages?
   Recommendation: starter only until a second project asks for it.
2. Spec source: design.json + generated DESIGN.md (recommended), or DESIGN.md frontmatter as the only spec
   (needs a YAML subset parser in the zero-dependency scripts)?
