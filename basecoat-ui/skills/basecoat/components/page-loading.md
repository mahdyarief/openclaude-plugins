---
name: page-loading
description: Basecoat UI Page Loading component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Page Loading (`page-loading`)

## Overview & Intent
Full-area loading state for a view or card that is fetching data. Keeps the shell height stable and respects `prefers-reduced-motion`. Use `skeleton` for partial/inline loading.

## Anatomy & DOM Structure
```html
<div class="flex min-h-[12rem] items-center justify-center" role="status" aria-live="polite" aria-busy="true">
  <span class="inline-flex items-center gap-2 text-sm text-muted-foreground">
    <svg class="size-5 animate-spin" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
    Loading…
  </span>
</div>
```

## Variants & Modifiers
- **Inline/card**: smaller spinner + "Loading…" inside a card.
- **Full-page**: centered spinner in a `min-h-screen` flex container.
- **Reduced motion**: replace `animate-spin` with a static icon + text; honor `motion-reduce:animate-none`.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| loading | `role="status"` `aria-busy="true"` `aria-live="polite"` | Fetch in flight |
| ready | region removed or replaced with content | Data resolved |

## `data-icon` Placement
Spinner SVG is decorative; use `aria-hidden="true"`.

## Correct HTML Example
See Anatomy.

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: collapsing layout height while loading -->
<div class="h-0 overflow-hidden">Loading…</div>
```
```html
<!-- Anti-Pattern: spinner without accessible status -->
<div class="animate-spin"></div>
```