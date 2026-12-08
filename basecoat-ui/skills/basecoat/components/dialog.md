---
name: dialog
description: Basecoat UI Dialog component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Dialog (`dialog`)

## Overview & Intent
Native HTML5 modal overlay with backdrop blur and escape dismissal.

## Anatomy & DOM Structure
```html
<dialog id="modal-1" class="dialog rounded-xl bg-card p-6 text-card-foreground shadow-xl border border-border backdrop:bg-black/50" data-state="closed" data-fsm-recipe="dialog" aria-labelledby="dlg-title">
  <header class="mb-4">
    <h2 id="dlg-title" class="text-lg font-semibold">Dialog Title</h2>
  </header>
  <div class="mb-6 text-sm">Dialog body content.</div>
  <footer class="flex justify-end gap-2">
    <button type="button" class="btn" data-variant="outline" onclick="this.closest('dialog').close()">Close</button>
  </footer>
</dialog>
```

## Variants & Modifiers
- Standard modal: `max-w-md`/`max-w-lg` centered.
- Size presets: `sm` (30rem), `md` (45rem), `lg` (65rem), `xl` (90rem), all clamped to `calc(100vw-2rem)`.
- Wide modal: `max-w-2xl`/`max-w-4xl`.
- Fullscreen: `max-h-[100dvh]` with scrollable body.
- Sticky header/footer: header and footer `shrink-0`; body `min-h-0 overflow-auto overscroll-contain`.
- Colored header (optional brand variant): `bg-primary text-primary-foreground` (brand choice, not a Basecoat default).
- Image preview: body contains a single `img` with `max-h-[70vh] w-full object-contain`.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| closed | data-state="closed" data-fsm-state="closed" | Initial state |
| open | data-state="open" data-fsm-state="open" | dialog.showModal() called |
| dismissible | backdrop click / Escape closes | `dismissible=true` |
| managed | header close routes to Cancel/Close button or dispatches `cancel` | `dismissible=false` (unsaved changes) |

## `data-icon` Placement
data-icon on action buttons.

## Correct HTML Example
```html
<dialog id="terms-dlg" class="dialog rounded-xl bg-card p-6 text-card-foreground shadow-xl border border-border backdrop:bg-black/50 max-w-md w-full" data-state="closed" data-fsm-recipe="dialog" aria-labelledby="t-title">
  <h2 id="t-title" class="text-lg font-semibold mb-2">Terms</h2>
  <p class="text-sm text-muted-foreground mb-4">Please read carefully.</p>
  <button type="button" class="btn" data-variant="outline" onclick="this.closest('dialog').close()">Close</button>
</dialog>
```

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: Fixed div overlay competing with z-index instead of <dialog> -->
<div class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
  <div class="bg-white p-6">Modal</div>
</div>
```
