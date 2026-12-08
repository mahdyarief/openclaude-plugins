---
name: table
description: Basecoat UI Table component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Table (`table`)

## Overview & Intent
Tabular data grid for rendering comparable rows and columns. Prefer `data-table` for operational list pages (it adds footer/pagination/empty/loading). Use `table` directly for read-only grids, summaries, and settings panels.

## Anatomy & DOM Structure
```html
<div class="table-container overflow-x-auto rounded-md border border-border">
  <table class="table w-full text-sm">
    <thead><tr class="border-b border-border bg-muted/40"><th class="h-10 px-4 text-left font-medium">Name</th></tr></thead>
    <tbody><tr class="border-b border-border/50"><td class="px-4 py-3">Item 1</td></tr></tbody>
  </table>
</div>
```

## Variants & Modifiers
- **Bordered**: outer `rounded-md border border-border` + `border-b` on rows.
- **Striped**: `odd:bg-muted/30` (or `even:bg-muted/20`) on rows.
- **Compact/operate**: `text-sm leading-5` with `px-3 py-2` (36-40px rows); header stays `h-10`.
- **Sticky header**: `sticky top-0 z-10 bg-background/95 backdrop-blur`.
- **Merged cell**: primary + secondary line in one cell (see data-table).
- **Empty**: one `td[colspan]` row with centered muted copy.
- **Loading**: skeleton rows or a centered spinner row; keep shell height stable.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| default | Basecoat .table | Normal rows |
| hover | hover:bg-muted/50 | Row hover |
| selected | row `bg-muted/60` + `aria-selected="true"` | Row selected |
| sorted | header `aria-sort="ascending|descending|none"` | Sort toggled |
| empty | one `td[colspan]` row | Zero records matched |
| loading | skeleton/spinner rows | Fetch in flight |

## `data-icon` Placement
Sort icons in th with data-icon="inline-end".

## Correct HTML Example
```html
<div class="table-container overflow-x-auto rounded-md border border-border">
  <table class="table w-full text-sm">
    <thead><tr class="border-b border-border text-xs font-medium text-muted-foreground"><th class="h-10 px-4 text-left">User</th></tr></thead>
    <tbody><tr class="border-b border-border/50"><td class="px-4 py-3 font-medium">Alex</td></tr></tbody>
  </table>
</div>
```

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: Unwrapped table overflowing viewport without horizontal scroll container -->
<table class="w-full"><tr><td>Item</td></tr></table>
```
