# Design registries

Values an agent may choose come from these files. Free text is limited to intent (audience, task,
tone) and action labels; everything else must be an id listed here or in `../styles/presets.json`.

| File | Axis |
|---|---|
| `layouts.json` | Page structure (sidebar-app, master-detail, print-sheet, ...) |
| `density.json` | Rhythm: header/control/row sizes per level |
| `signatures.json` | The one memorable element per page (or `none`) |
| `tones.json` | Ranks preferred layouts, density, signatures, and presets per tone |
| `rules.json` | Declarative mode/density constraints plus `require` / `exclude` rules |
| `blocks.json` | Content modules a page is built from |
| `page-types.json` | Page skeletons; every id now has a blueprint (`page-types/*.md`) |

Each entry in `layouts.json`, `blocks.json`, `page-types.json`, and `signatures.json` carries a
`ref` (`path#heading`, relative to `skills/basecoat-dashboard/`) pointing at the markup an agent
renders. `check-spec.mjs` fails when that file, heading, or id is missing, so a renamed pattern
cannot leave the registry dangling.

## design.json

```json
{
  "intent": { "audience": "outlet managers", "task": "compare outlets daily", "tone": "calm", "mode": "operate" },
  "style": { "preset": "corporate" },
  "layout": "sidebar-app",
  "density": "compact",
  "signature": "hero-metric",
  "pages": [
    { "id": "overview", "type": "dashboard-03", "blocks": ["kpi-row-4", "chart-area-wide", "table-ranked"], "primaryAction": "Export CSV" }
  ]
}
```

```bash
node skills/basecoat/scripts/check-spec.mjs design.json            # validate + write DESIGN.md
node skills/basecoat/scripts/check-spec.mjs design.json --out tmp.md
```

`check-spec.mjs` rejects an id outside the registries, a dangling `ref`, a duplicate page id, a page
without a primary action, and an incompatible combination (`present` requires `comfortable`;
`command-center` requires `monitor` and `comfortable`). `DESIGN.md` is generated from the spec —
edit the JSON, not the Markdown. Its Tokens table is read from the chosen theme file, so it always
lists the operational tokens (`--body`, `--table-header`, ...) the page must use. Density values
come from [density.json](density.json) and their rules from
[../rules/density.md](../rules/density.md).

A spec is the handoff: keep `design.json` next to `PROTOTYPE.md` so a later agent can re-render the
same choices.

## Variation mode

```bash
node skills/basecoat/scripts/variation.mjs design.json --count 3 --seed 7 --out-dir variants/
```

Variation mode writes `design-1.json`.. plus their `DESIGN.md` files. Each variant differs from the
brief and from every other variant on at least two of `style.preset`, `layout`, `density`, and
`signature`; every candidate is validated by `check-spec.mjs`, so the rules and tone constraints
still apply. The same seed and registries produce the same set.
