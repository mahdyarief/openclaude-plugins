# Data Tables & Record Grids

## Table Container Guidelines
- Always wrap `<table class="table w-full text-sm">` in `<div class="overflow-x-auto rounded-md border border-border">` (or a flex column card for footer/pagination).
- Headers: `<thead class="sticky top-0 bg-background/90 backdrop-blur">` with `text-xs font-medium text-muted-foreground`.
- Alignment: text and IDs start-aligned; numbers, dates, and currency end-aligned (`text-right tabular-nums`).
- Prefer `data-table` component for operational list pages (footer range + pagination + empty/loading).

## Operate / Density Rules
- Header row height <= 56px; title row <= 56px; table rows 36-40px (28px when printing).
- Default to <= 9 visible columns; move low-value columns behind a column-visibility control.
- Use at most 2 tooltips per table; prefer inline helper text or a detail drawer.
- No jargon in default labels; spell out abbreviations in tooltips only.
- Percentages without decimals; volumes with 2 decimals; currency with 2 decimals.

## Empty / Loading / Error
- Empty: one `tbody > tr > td[colspan]` with `py-10 text-center text-muted-foreground` and a short copy ("No records found").
- Loading: keep shell + footer; render skeleton rows or a centered spinner row; do not collapse height.
- Error: keep shell; show an inline alert row with retry action.

## Row Patterns
- **Merged/stacked cell**: primary value + secondary muted line in one cell (order + customer, name + subtitle).
- **Status**: use `badge` with semantic variant + icon; never a custom status pill class.
- **Row selection**: `bg-muted/60` + `aria-selected="true"`; provide a checkbox in the first column.
- **Hover**: `hover:bg-muted/50`; keep transitions subtle.

## Pagination Footer
- Range summary first: "1-10 of 128" (or "0 of 0").
- Numbered pages with ellipsis between non-adjacent numbers; active page `aria-current="page"`.
- Prev/next icon buttons disabled at boundaries.
- Optional page-size select (10/25/50) and quick jumper ("Go to").
- Use `simple` variant (`1 / 13`) in tight spaces.

## Composition (List Page)
1. Page title row (title, description, back button, action slot).
2. Filter bar (status group, debounced search, selects, extra slot).
3. Data table card (scroll container, header, rows, footer/pagination).
4. Keep filter state in the URL query; reset page to 1 on filter change.