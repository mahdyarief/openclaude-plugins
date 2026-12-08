---
name: data-table
description: Basecoat UI Data Table component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Data Table (`data-table`)

## Overview & Intent
Operational records grid for back-office list pages. Use for dense, comparable rows with sorting, row selection, pagination, and a footer that explains the current slice of data. Compose with `filter-bar` (see dashboard block pattern) and `pagination`.

## Anatomy & DOM Structure
```html
<div class="flex flex-col rounded-md border border-border bg-card text-card-foreground">
  <div class="overflow-x-auto">
    <table class="table w-full text-sm">
      <thead class="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <tr class="border-b border-border text-xs font-medium text-muted-foreground">
          <th class="h-10 px-3 py-2 text-left font-medium">
            <button type="button" class="inline-flex items-center gap-1 hover:text-foreground" data-sort="name" aria-sort="none">
              Name
              <svg data-icon="inline-end" class="size-3.5 opacity-60" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
            </button>
          </th>
          <th class="h-10 px-3 py-2 text-right font-medium">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr class="border-b border-border/50 transition-colors hover:bg-muted/50">
          <td class="px-3 py-2.5 align-middle">
            <div class="font-medium text-foreground">INV-001</div>
            <div class="text-xs text-muted-foreground">Acme Corp</div>
          </td>
          <td class="px-3 py-2.5 text-right align-middle font-medium tabular-nums">$250.00</td>
        </tr>
      </tbody>
    </table>
  </div>

  <footer class="flex w-full flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
    <span>1-10 of 128</span>
    <div class="flex flex-wrap items-center gap-2">
      <label class="flex items-center gap-2 whitespace-nowrap">
        Rows per page
        <select class="select h-8 w-24 px-2 text-xs" aria-label="Rows per page">
          <option value="10" selected>10 / page</option>
          <option value="25">25 / page</option>
          <option value="50">50 / page</option>
        </select>
      </label>
      <nav role="navigation" aria-label="Pagination" class="flex items-center gap-1">
        <button type="button" class="btn size-8" data-variant="outline" data-size="sm" aria-label="Previous page" disabled>
          <svg data-icon="inline-start" class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <button type="button" class="btn size-8 text-xs" data-variant="outline" data-size="sm" aria-current="page">1</button>
        <button type="button" class="btn size-8 text-xs" data-variant="ghost" data-size="sm">2</button>
        <span aria-hidden="true" class="px-1">…</span>
        <button type="button" class="btn size-8 text-xs" data-variant="ghost" data-size="sm">13</button>
        <button type="button" class="btn size-8" data-variant="outline" data-size="sm" aria-label="Next page">
          <svg data-icon="inline-end" class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </nav>
      <label class="flex items-center gap-2 whitespace-nowrap">
        Go to
        <input type="number" class="input h-8 w-14 px-2 text-xs" min="1" max="13" aria-label="Go to page">
      </label>
    </div>
  </footer>
</div>
```

## Variants & Modifiers
- **Density**: default `px-3 py-2.5` rows (comfortable). Compact/operate mode: `px-3 py-2 text-sm leading-5` or `py-1.5` for 36-40px rows. Keep header `h-10`.
- **Striped**: add `odd:bg-muted/30` (or a semantic token like `bg-muted/20`) to `tbody > tr`. Prefer subtle striping; avoid hard-coded hex.
- **Header style**: default transparent/muted header (`text-muted-foreground`). A tinted header may use `bg-muted/50` with a bottom border; do not invent new theme tokens in component docs.
- **Simple pagination**: replace numbered pages with `1 / 13` when page count is small or space is tight.
- **Merged/stacked cell**: primary value + secondary muted line in one cell (name + subtitle, order + customer). Keep one semantic column.
- **Empty state**: single `tbody > tr > td[colspan]` with centered muted copy (`py-10 text-center text-muted-foreground`).
- **Loading**: keep the shell and footer; render skeleton rows (see `skeleton`) or a centered spinner row. Do not collapse layout height.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| default | `.table` inside an overflow-x container | Normal rows |
| hover | `hover:bg-muted/50` on row | Pointer hover |
| selected | row `bg-muted/60` + `aria-selected="true"` | Row checkbox/radio selected |
| sorted | header button `aria-sort="ascending|descending|none"` | Sort toggled |
| empty | one `td[colspan]` row, no data rows | Zero records matched |
| loading | skeleton/spinner rows; controls may be disabled | Fetch in flight |
| page-current | page button `aria-current="page"` + active variant | Active page |
| page-disabled | prev/next `disabled` | At first/last page |

## `data-icon` Placement
- Sort indicator inside a sortable `th` button: `data-icon="inline-end"` on the svg.
- Pagination prev/next chevrons: `data-icon="inline-start"` / `data-icon="inline-end"`.
- Filter/search icons in the companion filter bar: `data-icon="inline-start"`.

## Correct HTML Example
```html
<div class="flex flex-col rounded-md border border-border">
  <div class="overflow-x-auto">
    <table class="table w-full text-sm">
      <thead class="sticky top-0 bg-background/95">
        <tr class="border-b border-border text-xs font-medium text-muted-foreground">
          <th class="h-10 px-3 py-2 text-left">ID</th>
          <th class="h-10 px-3 py-2 text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr class="border-b border-border/50 hover:bg-muted/50">
          <td class="px-3 py-2.5 font-medium">#1024</td>
          <td class="px-3 py-2.5 text-right tabular-nums">$1,200.00</td>
        </tr>
        <tr>
          <td colspan="2" class="hidden py-10 text-center text-muted-foreground">No records found.</td>
        </tr>
      </tbody>
    </table>
  </div>
  <footer class="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
    <span>1-1 of 1</span>
    <nav role="navigation" aria-label="Pagination" class="flex items-center gap-1">
      <button type="button" class="btn size-8" data-variant="outline" data-size="sm" aria-current="page">1</button>
    </nav>
  </footer>
</div>
```

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: cards per row, no scroll container, no range/count, no aria-current, numbers not tabular -->
<div class="space-y-2">
  <div class="card p-4">Row 1: $100.00 <a href="#">2</a></div>
</div>
```
```html
<!-- Anti-Pattern: inventing custom theme tokens/classes for table chrome -->
<table class="bg-table-header text-table-header-foreground">
  <tr class="odd:bg-table-stripe"><td class="badge status-badge">ACTIVE</td></tr>
</table>
```

## Composition Notes
- List page order: page title row -> filter bar -> data table card -> (footer/pagination inside card).
- Keep filter state in the URL/query for shareable list views (page resets to 1 on filter/search change).
- Right-align numeric columns and use `tabular-nums`. Left-align text/IDs/status.
- Default to <= 9 visible columns; hide low-value columns behind a column-visibility control when needed.
- Use `badge` for status (see badge status recipe); never a custom status pill class.