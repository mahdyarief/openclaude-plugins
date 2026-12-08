---
name: search-select
description: Basecoat UI Searchable Select component reference (sync and async), DOM anatomy, FSM states, and anti-patterns.
---

# Searchable Select (`search-select`)

## Overview & Intent
A searchable dropdown that keeps a native `<select>` (or hidden value input) as the source of truth for FormData/validation, while rendering a Basecoat popover trigger with a search field, clear button, keyboard navigation, and optional async paging. Use when options exceed ~10 or need filtering; otherwise use `select`.

## Anatomy & DOM Structure (sync, native select backed)
```html
<div class="select popover relative min-w-0 w-full" data-app-select data-select-initialized="true">
  <button type="button" class="w-full min-w-0" role="combobox" aria-label="Owner" aria-haspopup="listbox" aria-expanded="false" aria-controls="ss-options">
    <span data-selection class="min-w-0 flex-1 truncate text-muted-foreground">Select an owner</span>
    <svg class="size-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <div data-popover aria-hidden="true" class="w-full p-1">
    <div class="field p-1">
      <input class="input" type="search" placeholder="Search owners" aria-label="Search owners" autocomplete="off">
    </div>
    <div id="ss-options" role="listbox" aria-label="Owner options" class="max-h-64 overflow-y-auto"></div>
  </div>
  <button type="button" class="btn absolute right-8 top-1/2 -translate-y-1/2" data-variant="ghost" data-clear aria-label="Clear owner" hidden>×</button>
  <!-- native select kept for FormData/validation, hidden from view -->
  <select hidden tabindex="-1" aria-hidden="true">
    <option value="">Select an owner</option>
    <option value="u1">Alex</option>
  </select>
</div>
```

## Anatomy & DOM Structure (async, hidden value input)
```html
<div class="select popover relative min-w-0 w-full" data-search-select="owner" data-select-initialized="true" data-app-select>
  <button type="button" class="w-full min-w-0" role="combobox" aria-label="Owner" aria-haspopup="listbox" aria-expanded="false" aria-controls="owner-options">
    <span data-selection class="min-w-0 flex-1 truncate text-muted-foreground">Select an owner</span>
    <svg class="size-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </button>
  <div data-popover aria-hidden="true" hidden class="absolute inset-x-0 top-full z-50 mt-1 min-w-0 w-full rounded-lg border bg-popover p-1 text-popover-foreground shadow-md">
    <div class="relative p-1">
      <svg class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <input type="search" class="input w-full min-w-0 pl-8" data-search placeholder="Search owners" aria-label="Search owners" autocomplete="off">
    </div>
    <div id="owner-options" role="listbox" aria-label="Owner options" class="max-h-64 overflow-y-auto p-1" data-options></div>
    <div data-pager class="flex justify-between gap-2"></div>
  </div>
  <button type="button" class="btn absolute right-8 top-1/2 -translate-y-1/2" data-variant="ghost" data-size="icon-sm" data-clear aria-label="Clear owner" hidden>×</button>
  <input class="sr-only pointer-events-none absolute" tabindex="-1" type="text" name="owner" data-value aria-label="Owner value" required data-required="Please select an owner">
</div>
```

## Variants & Modifiers
- **Single vs multiple**: add `aria-multiselectable="true"` on the listbox; multi keeps the panel open and toggles selection.
- **Clearable**: show the clear button only when a value is selected (`hidden` toggle).
- **Disabled**: propagate `disabled` to trigger, search, value input, clear.
- **Async paging**: render Prev/Next + `page / pages` in `[data-pager]` when `total > pageSize`.
- **Custom option rendering**: replace option text with a richer row (avatar + label + meta) via a render hook; keep `role="option"` and `aria-selected`.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| closed | trigger `aria-expanded="false"`; panel `aria-hidden="true"` (and `hidden`) | Initial / Escape / outside click / pick (single) |
| open | trigger `aria-expanded="true"`; panel visible; search focused | Trigger click / ArrowDown/Up on trigger |
| searching | input event debounces; list shows previous or loading | Typing |
| loading | list `aria-busy="true"` with status copy | Fetch in flight |
| error | list shows destructive message + Retry button | Fetch failed |
| empty | list shows muted "No results found" | No matches |
| selected | trigger selection text updated; clear button shown | Option picked |
| disabled | trigger/search/value/clear disabled | `disabled` set |

## Keyboard & Interaction
- Trigger: ArrowDown/ArrowUp opens and focuses search; Enter/Space toggles.
- Search: ArrowDown/ArrowUp move focus through options; Enter picks first focusable option; Escape closes and restores focus to trigger.
- Clicking an option: `stopPropagation` so Basecoat's outside-click handler does not treat it as detached; pick then close (single) or keep open (multi).
- Outside click / pointerdown closes.
- Race guard: increment a request counter on each load; ignore stale responses.

## Viewport Positioning
- Reuse the popover-viewport helper: fit panel above/below trigger based on available space (min 340px below), clamp width to visual viewport, handle `visualViewport` resize/scroll.
- For native popover (`showPopover`), use fixed positioning + left/top/bottom; otherwise relative (`top: calc(100% + 4px)`).

## `data-icon` Placement
- Search icon: `data-icon` not required (decorative svg); place as leading icon inside input wrapper.
- Chevron on trigger: trailing, `size-4 shrink-0`.
- Clear button: trailing inside trigger area, positioned `absolute right-8 top-1/2 -translate-y-1/2`.

## Correct HTML Example
See Anatomy sections above; keep the native select/value input hidden but focusable via `tabindex="-1"` and `sr-only`.

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: replacing the native select entirely, losing FormData/validation -->
<div class="popover">
  <button role="combobox">Pick</button>
  <div data-popover>...</div>
</div>
<!-- no <select> or hidden value input -->
```
```html
<!-- Anti-Pattern: no race guard / no disabled propagation / no aria-busy -->
<input data-search>
<div data-options></div>
```

## Composition Notes
- Prefer `search-select` over `combobox` when options are dynamic or large; `combobox` is for small static lists.
- Async variant should expose `ready`/`reload`/`setDisabled` hooks for parent coordination.
- Validate via the hidden value input (`required`, `data-required` message); show invalid state on the trigger (`aria-invalid`).