---
name: steps
description: Basecoat UI Steps/Stepper component reference, DOM anatomy, FSM states, and anti-patterns.
---

# Steps (`steps`)

## Overview & Intent
Horizontal ordered progress indicator for multi-step flows (wizard, onboarding, checkout). Each step shows done/active/pending state, a number or check icon, and a title; connectors link steps.

## Anatomy & DOM Structure
```html
<ol class="flex w-full items-start gap-2 overflow-x-auto" aria-label="Progress">
  <li class="flex min-w-0 flex-1 items-start gap-2" aria-current="step">
    <div class="flex min-w-0 flex-col items-center gap-1 text-center">
      <span class="flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold border-primary text-primary">1</span>
      <span class="text-xs font-medium">Account</span>
      <span class="hidden text-[11px] text-muted-foreground sm:block">Create your account</span>
    </div>
    <span class="mt-4 h-px flex-1 bg-border" aria-hidden="true"></span>
  </li>
  <li class="flex min-w-0 flex-1 items-start gap-2" aria-current="false">
    <div class="flex min-w-0 flex-col items-center gap-1 text-center">
      <span class="flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold border-primary bg-primary text-primary-foreground">
        <svg data-icon="inline-start" class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      </span>
      <span class="text-xs font-medium">Profile</span>
    </div>
    <span class="mt-4 h-px flex-1 bg-border" aria-hidden="true"></span>
  </li>
  <li class="flex min-w-0 flex-1 items-start gap-2" aria-current="false">
    <div class="flex min-w-0 flex-col items-center gap-1 text-center">
      <span class="flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold text-muted-foreground">3</span>
      <span class="text-xs font-medium text-muted-foreground">Review</span>
    </div>
  </li>
</ol>
```

## Variants & Modifiers
- **Horizontal (default)**: scrollable row; use `overflow-x-auto`.
- **Compact**: smaller `size-6` indicators and `text-[11px]` titles.
- **Vertical**: stack steps with a left rail; reuse the same indicator classes.
- **Clickable**: wrap the indicator/title in a button for navigation; keep `aria-current`.

## FSM `data-*` / `aria-*` State Matrix
| State | Contract | Trigger |
|---|---|---|
| done | indicator `bg-primary text-primary-foreground` + check icon | step index < current |
| active | indicator `border-primary text-primary` + `aria-current="step"` | step index === current |
| pending | indicator `text-muted-foreground` | step index > current |
| disabled | step button `disabled` + muted | not reachable yet |

## `data-icon` Placement
Check icon inside the done indicator uses `data-icon="inline-start"` (or no data-icon for a centered svg).

## Correct HTML Example
See Anatomy.

## Incorrect Anti-Pattern HTML Example
```html
<!-- Anti-Pattern: <div> soup with no <ol>/<li> semantics or aria-current -->
<div class="flex gap-2">
  <div class="circle">1</div><div class="line"></div><div class="circle">2</div>
</div>
```
```html
<!-- Anti-Pattern: hard-coded step colors instead of tokens -->
<span class="bg-[#10b981] text-white">Done</span>
```