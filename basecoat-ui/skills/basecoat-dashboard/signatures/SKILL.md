---
name: basecoat-signatures
description: The one memorable element per page; pick one id from registries/signatures.json.
---

# Signature elements

A page gets at most one signature. It is the element a reviewer remembers after closing the tab;
everything around it stays quiet. Signatures are built only from Basecoat components, tokens, and
Tailwind utilities, and every one has a phone fallback.

Pick the id in `design.json` (`signature`), then copy the markup here. Use `none` when no element
deserves the emphasis.

## `hero-metric`

One number the page is about, with its comparison and period.

```html
<section class="card flex flex-col gap-2 p-8">
  <p class="text-sm font-medium text-muted-foreground">Revenue this month</p>
  <p class="text-5xl font-semibold tracking-tight tabular-nums">Rp 412,000,000</p>
  <p class="text-sm text-muted-foreground">+8.2% vs October 2026</p>
</section>
```

- Needs a single KPI with a comparable period. Phone: the value clamps with
  `text-4xl sm:text-5xl`; it stays one line and never wraps mid-number.
- Do not pair it with a KPI row of equal visual weight.

## `big-number-band`

Three or four headline numbers in one strip, divided by borders.

```html
<section class="grid grid-cols-1 divide-y rounded-xl border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
  <div class="p-6">
    <p class="text-xs uppercase tracking-wide text-muted-foreground">Outlets</p>
    <p class="mt-1 text-3xl font-semibold tabular-nums">18</p>
  </div>
  <div class="p-6">
    <p class="text-xs uppercase tracking-wide text-muted-foreground">Orders</p>
    <p class="mt-1 text-3xl font-semibold tabular-nums">1,284</p>
  </div>
  <div class="p-6">
    <p class="text-xs uppercase tracking-wide text-muted-foreground">On-time</p>
    <p class="mt-1 text-3xl font-semibold tabular-nums">96.4%</p>
  </div>
</section>
```

- Needs KPIs of equal weight. Phone: one number per row; the divider switches to horizontal.
- Do not add delta badges inside the band; the band is the emphasis, the table below carries change.

## `timeline`

A sequence of events or stages, newest first or oldest first, never both.

```html
<ol class="relative flex flex-col gap-6 border-s ps-6">
  <li class="relative">
    <span class="absolute -start-[1.9rem] top-1 size-3 rounded-full bg-primary" aria-hidden="true"></span>
    <p class="text-sm font-medium">Request approved</p>
    <p class="text-xs text-muted-foreground">2 Dec 2026 · Priya Nair</p>
  </li>
  <li class="relative">
    <span class="absolute -start-[1.9rem] top-1 size-3 rounded-full bg-muted" aria-hidden="true"></span>
    <p class="text-sm font-medium">Request submitted</p>
    <p class="text-xs text-muted-foreground">1 Dec 2026 · Office operations</p>
  </li>
</ol>
```

- Needs ordered records with timestamps. Show at most five entries; link to the full history.
- Phone: unchanged; the line stays inside the column.

## `metro-line`

A path through named stops, at most two branches.

```html
<div class="overflow-x-auto">
  <ol class="flex min-w-md items-start gap-0">
    <li class="flex flex-1 flex-col items-center gap-2 text-center">
      <span class="size-4 rounded-full bg-primary" aria-hidden="true"></span>
      <span class="text-xs font-medium">Intake</span>
    </li>
    <li class="flex flex-1 flex-col items-center gap-2 text-center">
      <span class="size-4 rounded-full bg-chart-2" aria-hidden="true"></span>
      <span class="text-xs font-medium">Review</span>
    </li>
    <li class="flex flex-1 flex-col items-center gap-2 text-center">
      <span class="size-4 rounded-full bg-muted" aria-hidden="true"></span>
      <span class="text-xs font-medium">Done</span>
    </li>
  </ol>
</div>
```

- Needs named stops; pair each stop with a status word, not colour alone. Requires a preset whose
  theme has distinct chart tokens (the registry rule points at `metro-explainer`).
- Phone: scrolls inside its card; never stack stops vertically.

## `floor-map`

Zones in a grid, one status per zone.

```html
<section class="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Zone status">
  <div class="card flex flex-col gap-1 p-4">
    <span class="text-sm font-medium">A1</span>
    <span class="badge w-fit" data-variant="outline">Clear</span>
  </div>
  <div class="card flex flex-col gap-1 border-destructive/50 p-4">
    <span class="text-sm font-medium">B2</span>
    <span class="badge w-fit" data-variant="destructive">Blocked</span>
  </div>
</section>
```

- Needs zones with one status each. Phone: two columns; the map never scrolls sideways.
- Do not draw a real floor plan with SVG or absolute positioning; zones are cards.

## `editorial-lede`

A long reading page opened by one statement.

```html
<header class="max-w-prose">
  <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Monthly report</p>
  <p class="mt-3 text-2xl leading-snug text-foreground sm:text-3xl">
    Waste stayed flat while revenue grew 8.2%, the first month both moved in the right direction.
  </p>
</header>
```

- Needs a standfirst and a body; the lede is the standfirst at display size.
- Phone: keep the measure and reduce to `text-2xl`; never justify text.

## `capacity-band`

Usage against a limit, including the over-limit state, as a single wide band.

```html
<section class="card flex flex-col gap-3 p-6">
  <div class="flex flex-wrap items-baseline justify-between gap-2">
    <h3 class="text-base font-semibold">Warehouse capacity</h3>
    <p class="text-sm tabular-nums text-muted-foreground">1,240 of 1,200 pallets — 40 over</p>
  </div>
  <div class="progress *:bg-destructive" role="progressbar" aria-label="Warehouse capacity"
       aria-valuemin="0" aria-valuemax="1200" aria-valuenow="1240">
    <span style="width: 100%"></span>
  </div>
</section>
```

- Needs used, limit, and an over-limit state. Pair the fill with the overage in text and an icon.
- Phone: the sentence wraps under the title; the bar stays full width.

## `none`

Use when the page is a working surface and no element deserves the emphasis. Do not add a
signature "for visual interest"; a quiet page is a valid choice.
