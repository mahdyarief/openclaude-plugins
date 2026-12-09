# Design registries

Values an agent may choose come from these files. Free text is limited to intent (audience, task,
tone) and action labels; everything else must be an id listed here or in `../styles/presets.json`.

| File | Axis |
|---|---|
| `layouts.json` | Page structure (sidebar-app, master-detail, print-sheet, ...) |
| `density.json` | Rhythm: header/control/row sizes per level |
| `signatures.json` | The one memorable element per page (or `none`) |
| `blocks.json` | Content modules a page is built from |
| `page-types.json` | Page skeletons; the dashboard ids exist today, non-dashboard ids are provisional until the page types are fleshed out |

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

`check-spec.mjs` rejects an id outside the registries, a duplicate page id, a page without a
primary action, and an incompatible combination (`present` requires `comfortable`; `command-center`
requires `monitor` and `comfortable`). `DESIGN.md` is generated from the spec — edit the JSON, not
the Markdown. Its Tokens table is read from the chosen theme file, so it always lists the
operational tokens (`--body`, `--table-header`, ...) the page must use.

A spec is the handoff: keep `design.json` next to `PROTOTYPE.md` so a later agent can re-render the
same choices.
