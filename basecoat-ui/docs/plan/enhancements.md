# Enhancement backlog after the styles round

Status: implemented, 2026-12-09 (S1-S7, M1-M4; see As built below). Companion to [styles.md](styles.md) (axis 1, done),
[design-foundation.md](design-foundation.md) and [enrichment-features.md](enrichment-features.md).
This file records what the styles round left behind. Items S1-S7 are small enough to ship alone;
M1-M4 name the medium work and add the acceptance criteria the parent plans do not state.
Nothing here changes the direction of the parent plans; it only says what is next and how to know it is done.

## Premise

The styles round ended with four things true:

- Every theme passes `check.mjs` (10 themes, text pairs >= 4.5:1, indicator pairs >= 3:1), and
  `presets.json` is validated against themes, packs, fonts and `version.json`.
- The screenshot matrix is a gate: `scripts/test-basecoat-ui/gallery-shots.mjs` exits 1 on a clipped
  row or horizontal page scroll, and CI runs `check.mjs`, `npm test` and `npm run shots` on every
  `basecoat-ui/**` change.
- The gallery renders the token surfaces an agent actually composes: form controls, popover/menu,
  sidebar, dialog.
- Basecoat's CDN version lives in `skills/basecoat/styles/version.json` for the starter, gallery,
  screenshot script and `scaffold.py`.

What that proves is **token correctness**. It does not prove that a scaffolded page is correct: no
gate reads generated HTML, and no screenshot exists of a prototype the plugin produced. That gap is
the theme of M1-M4.

## Small items

| ID | Item | Effort | Depends on |
|---|---|---|---|
| S1 | Map `--font-heading` for Tailwind builds | 30 min | - |
| S2 | Fail when the template's version pin drifts from `version.json` | 45 min | - |
| S3 | Screenshot the dialog, not just its trigger | 1-2 h | - |
| S4 | Decide what `neutral` and `green` are for | 2 h | - |
| S5 | Cover gallery `?style=` in CI | 1 h | - |
| S6 | Detect colour/layout drift with a hash baseline | 3-4 h | S3 |
| S7 | Survive a CDN hiccup in the matrix | 1 h | - |

### S1. Map `--font-heading` for Tailwind builds

Problem. styles.md deliverable 3 asks for `--font-heading` plus the `@theme inline` mapping so
`font-heading` exists as a utility. Only `skills/basecoat-prototype/assets/starter/prototype.css`
reads `var(--font-heading)`. `skills/basecoat/customization.md` and `design-system.md` never list the
token, so a Tailwind-build consumer has no `font-heading`, and a CDN consumer only gets heading fonts
where `prototype.css` happens to style the element.

Change. Add `--font-heading: var(--font-sans)` to the token list in `design-system.md` and to the
`@theme inline` example in `customization.md`, with one line saying presets override it. Keep the
`prototype.css` fallbacks as they are.

Done when. `grep -n -- "--font-heading" skills/basecoat/customization.md skills/basecoat/design-system.md`
finds both, and `prototype.css` still resolves when a preset omits a heading font.

### S2. Fail when the template's version pin drifts from `version.json`

Problem. `assets/starter/index.html` still carries `basecoat-css@1.3.0` as the initial pack href,
while `assets/starter/js/style.mjs` and `scaffold.py` read `version.json`. `scaffold.py` rewrites the
pin, so a scaffolded project is fine; the raw template is the one place a bump can silently leave
behind, and nothing checks the two agree.

Change. Keep the pin (the template must render before any script runs) and add the agreement check to
`check.mjs`: read `version.json`, read the template href, fail with both values when they differ.
Version bump then has one more step, and forgetting it fails locally and in CI.

Done when. Editing `version.json` alone makes `check.mjs` exit non-zero naming both versions.

### S3. Screenshot the dialog, not just its trigger

Problem. `gallery.html` has a working dialog (`#open-dialog` calls `showModal()`), but the matrix only
captures the closed state. Dialog surface, border and backdrop tokens are therefore reviewed by eye
in the gallery, never in the matrix.

Change. `gallery-shots.mjs` takes `--dialogs`, which clicks the trigger before capture and writes
`<preset>-<mode>-<size>-dialog.png`. Run it for light at 1280 only: 8 extra images, bounded CI cost.
The layout findings stay the same.

Done when. The run emits 8 dialog images with the dialog visibly open, and a deliberately broken
dialog token (e.g. `--popover` equal to `--background`) still produces a readable image for review
while `check.mjs` catches the contrast.

### S4. Decide what `neutral` and `green` are for

Problem. Ten themes, eight presets. `neutral` and `green` are reachable only through a manual theme
override, which the dev picker offers but no documented path explains. Two thirds of a theme file
that nobody selects is dead weight in the docs and in the matrix.

Change. One of: add `ops-green` (operations, "ok"-heavy) and `safe-default` (neutral) presets, or
document both as manual picks in `styles/README.md` with the exact `<link>` to use. Prefer the second
for `neutral` (it is the fallback when a theme is missing) and the first for `green` (there is a real
use case styles.md already names).

Done when. Either every theme is named by a preset, or `styles/README.md` has a "themes without a
preset" paragraph that explains when to pick them, and the matrix covers whichever presets were added.

### S5. Cover gallery `?style=` in CI

Problem. `?style=<preset>` was verified once by hand. `prototype.test.mjs` covers the scaffolded
prototype path, not the gallery. A regression in the gallery's URL/localStorage precedence would pass
CI.

Change. Add one browser test: open `gallery.html?style=metro-explainer`, assert the computed
`--primary` for the expected theme and that no page error fired; reload without the parameter and
assert the stored preset persists.

Done when. `npm test` fails if the gallery ignores `?style=`.

### S6. Detect colour/layout drift with a hash baseline

Problem. The matrix catches clipping and page scroll, not a changed colour or a shifted block. A
token edit can pass every numeric gate and still change the look.

Change. After each capture, compute a 64-bit dHash and compare it with a committed manifest
(`scripts/test-basecoat-ui/baselines/gallery.json`), tolerance <= 6 bits. `--update-baselines`
rewrites it. Store hashes, not PNGs: 32 lines of JSON instead of megabytes, and no binary review in
diffs. Pin the Chromium version in CI so a Playwright upgrade is the only expected source of drift.

Done when. Editing one theme token fails the run naming the affected image and the bit distance;
an unchanged tree passes.

### S7. Survive a CDN hiccup in the matrix

Problem. Every matrix image loads pack, theme and fonts from jsDelivr. A network blip fails CI with a
layout finding that is really a 503, and there is no cache between runs.

Change. Cache the fetched CSS in `test-results/cdn-cache/<version>/` keyed by file name; retry once
after 3 s; on a cold cache with the CDN down, fail with a message that says network, not layout.
Persist the cache in the workflow with `actions/cache` keyed on `version.json`.

Done when. A second local run succeeds with the network blocked, and a cold failure message contains
the URL and the version.

## Medium items

### M1. Extended tokens for operational screens (= E1)

Problem. Themes define surfaces, primary, destructive, sidebar and `--chart-1..5`. They define no
`--body`, `--table-header`, `--table-header-foreground`, `--table-stripe` or `--chart-6`, so every
dashboard project invents them locally, which rules/lean.md §4 forbids.

Change. Add the five tokens to all ten themes in both modes; optional tokens fall back to existing
ones (`--body` -> `--background`, `--table-header` -> `--muted`, `--table-stripe` -> `--muted/40`,
`--chart-6` -> `--chart-4`). Add preset field `sidebar-tone: default | brand-dark`. `check.mjs` gains
`table-header-foreground/table-header >= 4.5`, `--body` set in both modes, `chart-6/card >= 3` when
present, and validates `sidebar-tone`. `design-system.md` documents the fallbacks so a custom theme
may omit them.

Done when. `check.mjs` passes for all themes with the new pairs, a theme that sets only the required
tokens still works, and the gallery shows a table header and stripe using them.

### M2. HTML gate with a recorded-exception format (= E9)

Problem. `lean.md` bans component CSS, raw colours, `space-x/y` and invented classes, but nothing
reads generated HTML. The only enforcement is a manual audit, so the rules hold only while an agent
chooses to obey.

Change. `skills/basecoat/scripts/lint-html.mjs`, no dependencies: reject component class names,
`space-x`/`space-y`, raw hex/rgb/oklch outside theme files, inline `style=` colour declarations,
Unicode glyphs used as icons, and numeric `td` without `text-right`. Exceptions go in
`lint-allow.json` with rule, file, value, date and reason; three are legitimate by design: pre-runtime
loading CSS, `@page` for A4 print, `<meter>` styling.

Done when. A fixture with `space-x-2` and a raw `#fff` fails with rule names and line numbers; the
print fixture passes only with its allow-list entries, and removing an entry fails again.

### M3. Screenshot a scaffolded prototype, not only the gallery (= E4)

Problem. The gallery is a token sheet. Nothing in the repo captures a dashboard, list or detail page
built from the plugin's own starter, so "does the chosen style produce a usable page" is answered by
hand or not at all.

Change. A driver script scaffolds a project per preset, serves it, walks the pages named in
`project.mjs`, and captures desktop and phone screenshots with console-error and horizontal-scroll
checks. Reuse the S3 dialog helper for pages that open one. Output under
`test-results/prototype/<preset>/`.

Done when. `npm run prototype-shots -- --presets=corporate,clinical` produces a readable
date/list/detail set for both presets and fails on a console error or sideways scroll.

### M4. `design.json` plus `check-spec.mjs` (= DF phase 1)

Problem. Variation is promised by design-foundation.md, but nothing yet records a choice or rejects a
value outside a registry. Without that, "standard but varied" is advice, not a gate.

Change. Ship the schema from design-foundation.md, `check-spec.mjs` that validates every id against
`presets.json`, the layout registry and the page-type list, and `intent.mode`
(`operate | monitor | explore | present`). Generate `DESIGN.md` from the JSON (E8) rather than
maintaining both. Start with the registries that already exist; layout and block registries grow in
DF phase 3.

Done when. A spec with an unknown preset fails naming the field; a valid spec renders a `DESIGN.md`
whose tokens section matches the chosen theme, and the M1 tokens appear in it.

## Large work, unchanged

| Work | Plan |
|---|---|
| DF phase 2: `lint-html.mjs` + allow list + CDP screenshots | [design-foundation.md](design-foundation.md), covered above as M2/M3 |
| DF phase 3: layout, density and block registries (E2/E3/E7) | [design-foundation.md](design-foundation.md) |
| DF phase 4: signatures, `rules.json`, variation mode | [design-foundation.md](design-foundation.md) |
| DF phase 5: starter flags and evals | [design-foundation.md](design-foundation.md) |
| E5: runtime kit (search-select, confirm, navigation guard) | [enrichment-features.md](enrichment-features.md) |
| E6: scenario playback, cross-surface handoff | [enrichment-features.md](enrichment-features.md) |

## Order

Small items first, because each one closes a hole in a gate that already runs. Then the medium items
in the order that makes the next one cheaper:

1. S1, S2, S5 (documentation and one test; no visual work).
2. S4 (a decision plus a preset or a paragraph; rerun the matrix).
3. S3, S7 (matrix becomes reviewable and repeatable).
4. S6 (baseline on top of the widened matrix, so it is generated once).
5. M1 (tokens every dashboard needs, cheapest real quality gain).
6. M2 (enforce what lean.md says, before more pages exist to fix).
7. M3 (see the pages those tokens produce).
8. M4 (record the choices; needs the token list from M1 and the page types from M3).

## As built (2026-12-09)

Where the implementation differs from the items above, and why:

- **S4** added a `ops-green` preset (maia + green + Public Sans) and documented `neutral` as the
  manual fallback in `styles/README.md`. The matrix grew to 9 presets.
- **S6** keeps the dHash but also stores the computed `--primary` and `--background` per image.
  A 0.1 lightness change on `--primary` stayed inside the 6-bit hash tolerance, so the hash alone
  was not a colour gate; the exact token values are.
- **S7** caches pack CSS under `scripts/test-basecoat-ui/.cache/cdn/<version>/` and serves it from
  memory through a route handler. Fonts are still fetched live; they fall back to the system stack.
- **M1** derives `--body` from each theme's `--background` (lightness -0.02) and points the other
  tokens at existing ones (`--table-header` -> `--muted`, `--chart-6` -> `--chart-4`), so no theme
  needed a new palette decision. `sidebar-tone: brand-dark` is exercised by the `technical` preset
  and applied with `class="dark"` on the sidebar subtree.
- **M2** lives at `skills/basecoat/scripts/lint-html.mjs` with the default exception file at
  `skills/basecoat/lint-allow.json` (empty: no exceptions recorded yet).
- **M4** ships registries for layouts, density, signatures, blocks and page types. The dashboard
  ids exist today; `auth-*`, `settings-profile` and `reading-article` are marked `provisional`
  until DF phase 3 fleshes the page types out.

## Non-goals

- No vendored CDN CSS in the repo: licence surface and size for a problem a cache solves.
- No cross-machine pixel equality. Hashes are compared within the pinned CI Chromium only.
- No brand replica themes, no visual theme editor, no new components (styles.md non-goals).
- No second test framework: new checks are plain Node scripts or Playwright tests in
  `scripts/test-basecoat-ui/`.

## Verification

```
node basecoat-ui/skills/basecoat/styles/check.mjs
cd scripts/test-basecoat-ui && npm test
cd scripts/test-basecoat-ui && npm run shots               # after S3/S6/S7
cd scripts/test-basecoat-ui && npm test -- gallery          # S5
```

Each shipped item adds one row to [progress.md](../progress.md) with its commit hash; a pending row is
updated, not duplicated.
