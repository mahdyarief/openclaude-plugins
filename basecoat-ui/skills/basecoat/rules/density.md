# Density, operate mode, and print

Density is a named choice, not a per-page decision. Pick one id from
`skills/basecoat/registries/density.json` and use its values everywhere in the page; do not tune
spacing block by block.

| id | Use for | Header | Control | Table row | Section gap |
|---|---|---|---|---|---|
| `comfortable` | Presentation, reading, low-frequency use | `h-16` | `h-10` | `py-3` | `gap-6` |
| `compact` | Operate mode: daily work at a desk | `h-14` | `h-9` | `px-3 py-2` | `gap-4` |
| `dense` | Monitoring walls and expert tables with many columns | `h-12` | `h-8` | `px-2 py-1` | `gap-3` |

Mode constrains density (enforced by `scripts/check-spec.mjs`): `operate` → compact or dense,
`monitor` → compact or comfortable, `explore` and `present` → comfortable.

## Operate rules (back-office lists)

Dense operational screens trade decoration for scanning:

- Header row height <= 56px; page title row <= 56px; table rows 36-40px (28px when printing).
- Default to <= 9 visible columns; move low-value columns behind a column-visibility control.
- Use at most 2 tooltips per table; prefer inline helper text or a detail drawer.
- No jargon in default labels; spell out abbreviations in tooltips only.
- Percentages without decimals; volumes with 2 decimals; currency with 2 decimals.
- Default filters should be useful on first load (a meaningful status, not "ALL" only when empty).
- Keep primary actions above the fold at 1440x900.

## Print layout (A4)

Print is a layout choice (`print-sheet`), not a stylesheet project.

- Add a page class (e.g. `.print-page`) and `@page { size: A4; margin: 12mm; }`. This is the one
  allowed exception to "no custom CSS": `@page` has no utility equivalent.
- Hide the app shell (sidebar, topbar, filters) with `print:hidden`.
- Compact table rows to 28px and reduce padding in print.
- Repeat the table header on each page (`thead { display: table-header-group; }`).
- Avoid breaking rows across pages (`tr { break-inside: avoid; }`).
- Keep one signature element at most; print pages rarely need one.
