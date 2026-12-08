---
name: pagination
description: Basecoat UI Pagination component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Pagination (`pagination`)

## Overview & Intent
Multi-page navigation controls with previous, numbered page buttons, ellipsis, and next.

## Anatomy & DOM Structure
```html
<nav role="navigation" aria-label="Pagination" class="pagination flex items-center justify-center gap-1">
  <button type="button" class="btn h-9 px-3 text-sm" data-variant="outline" aria-label="Previous page">Previous</button>
  <button type="button" class="btn size-9 text-sm" data-variant="outline" aria-current="page">1</button>
  <button type="button" class="btn size-9 text-sm" data-variant="ghost">2</button>
  <button type="button" class="btn h-9 px-3 text-sm" data-variant="outline" aria-label="Next page">Next</button>
</nav>
```

## Variants & Modifiers
- **Full**: numbered pages with ellipsis + prev/next + range summary ("1-10 of 128").
- **Simple**: `1 / 13` text instead of numbered pages (tight spaces, small datasets).
- **Page-size control**: `<select>` (10/25/50) labeled "Rows per page"; resetting to page 1 on change.
- **Quick jumper**: numeric input "Go to" page, clamped to `1..pages`.
- **Compact previous/next**: only chevron buttons (icon-only, `size-8`).
- **Ellipsis**: render `…` (aria-hidden) between non-adjacent page numbers.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| current | page button `aria-current="page"` + active variant | Active page |
| default | page button `data-variant="ghost"` | Inactive page |
| disabled | prev/next `disabled` | At first/last page |
| loading | controls disabled + spinner | Fetch in flight |

## `data-icon` Placement
Chevron arrows with data-icon="inline-start" / data-icon="inline-end".

## Correct HTML Example
```html
<nav role="navigation" aria-label="Pagination" class="pagination flex items-center gap-1">
  <button type="button" class="btn size-9" data-variant="outline" aria-current="page">1</button>
  <button type="button" class="btn size-9" data-variant="ghost">2</button>
</nav>
```

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: Links without aria-current="page" on active page -->
<div class="flex gap-2"><span>1</span><a href="#">2</a></div>
```
