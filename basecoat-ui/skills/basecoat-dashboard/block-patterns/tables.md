# Data Tables & Record Grids

## `table-ranked`

Top-N table where the order is the message: rank, name, value, and change.

```html
<div class="table-container">
  <table class="table w-full text-sm">
    <caption class="sr-only">Top outlets by revenue, November 2026</caption>
    <thead class="bg-muted text-xs text-muted-foreground">
      <tr>
        <th class="w-10 text-right">#</th>
        <th>Outlet</th>
        <th class="text-right">Revenue</th>
        <th class="text-right">Change</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="text-right tabular-nums text-muted-foreground">1</td>
        <td class="font-medium">Kemang</td>
        <td class="text-right tabular-nums">Rp 412,000,000</td>
        <td class="text-right tabular-nums">+8.2%</td>
      </tr>
    </tbody>
  </table>
</div>
```

- Rank is plain text, not a badge; the top row may use `bg-muted/50` but no gold or trophy colour.
- Show 5-10 rows and link to the full list; never paginate a "top" table.
- Guardrails: numbers end-aligned with `tabular-nums`; no sortable headers on a ranked table.

## `table-expand-row`

A list row that reveals details in place, for records with more fields than columns.

```html
<div class="table-container">
  <table class="table w-full text-sm">
    <thead class="bg-muted text-xs text-muted-foreground">
      <tr>
        <th class="w-10"><span class="sr-only">Expand</span></th>
        <th>Invoice</th>
        <th>Customer</th>
        <th class="text-right">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <button class="btn" data-variant="ghost" data-size="sm" aria-expanded="false" aria-controls="row-1042"
                  data-expand-row="row-1042" aria-label="Show details for invoice 1042">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </td>
        <td class="font-medium">INV-1042</td>
        <td>Alex Chen</td>
        <td class="text-right tabular-nums">Rp 4,200,000</td>
      </tr>
      <tr id="row-1042" hidden>
        <td></td>
        <td colspan="3" class="py-4">
          <dl class="grid gap-2 text-sm sm:grid-cols-3">
            <div><dt class="text-muted-foreground">Issued</dt><dd>2026-11-02</dd></div>
            <div><dt class="text-muted-foreground">Due</dt><dd>2026-11-16</dd></div>
            <div><dt class="text-muted-foreground">Status</dt><dd>Paid</dd></div>
          </dl>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

- One expanded row at a time is fine; toggle `hidden` and `aria-expanded`, rotate the chevron with
  `[aria-expanded=true]:rotate-90`.
- Guardrails: the detail row keeps the same column count (empty first cell, `colspan` on the rest);
  do not nest a card inside a cell.

## Table Container Guidelines

- Always wrap `<table class="table w-full text-sm">` in a `.table-container` (or a flex column card
  when there is a footer/pagination).
- Headers: `thead` with `bg-muted` and `text-xs text-muted-foreground`, or `sticky top-0
  bg-background/90 backdrop-blur` for long lists.
- Alignment: text and IDs start-aligned; numbers, dates, and currency end-aligned
  (`text-right tabular-nums`).
- Prefer the `data-table` component for operational list pages (footer range + pagination +
  empty/loading).

## Operate / density

Use the values from [density.md](../basecoat/rules/density.md): rows 36-40px, header and title row
<= 56px, at most 9 visible columns.

## Empty / Loading / Error

- Empty: one `tbody > tr > td[colspan]` with `py-10 text-center text-muted-foreground` and a short
  copy ("No records found").
- Loading: keep the shell and footer; render skeleton rows or a centered spinner row; do not collapse
  the height.
- Error: keep the shell; show an inline alert row with a retry action.

## Row Patterns

- **Merged/stacked cell**: primary value plus a secondary muted line in one cell (order + customer,
  name + subtitle).
- **Status**: use `badge` with a semantic variant plus an icon; never a custom status pill class.
- **Row selection**: `bg-muted/60` plus `aria-selected="true"`; provide a checkbox in the first column.
- **Hover**: `hover:bg-muted/50`; keep transitions subtle.

## Pagination Footer

- Range summary first: "1-10 of 128" (or "0 of 0").
- Numbered pages with an ellipsis between non-adjacent numbers; active page `aria-current="page"`.
- Prev/next icon buttons disabled at the boundaries.
- Optional page-size select (10/25/50) and quick jumper ("Go to").
- Use the `simple` variant (`1 / 13`) in tight spaces.

## Composition (List Page)

1. Page title row (title, description, back button, action slot).
2. Filter bar (status group, debounced search, selects, extra slot).
3. Data table card (scroll container, header, rows, footer/pagination).
4. Keep filter state in the URL query; reset page to 1 on filter change.
