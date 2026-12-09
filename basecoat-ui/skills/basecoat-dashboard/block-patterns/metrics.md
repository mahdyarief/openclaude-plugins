# KPI Metric Cards & Stat Grids

## `kpi-row-4`

Four headline numbers in one responsive grid. Use when the page is about a small set of equal-weight
metrics.

```html
<section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Performance metrics">
  <article class="card flex flex-col gap-4 p-6">
    <header class="flex items-center justify-between">
      <span class="text-sm font-medium text-muted-foreground">Total revenue</span>
      <span class="badge" data-variant="outline">+12.5%</span>
    </header>
    <div class="flex flex-col gap-1">
      <strong class="text-2xl font-semibold tracking-tight tabular-nums">$45,231.89</strong>
      <p class="text-xs text-muted-foreground">+20.1% from last month</p>
    </div>
  </article>
  <!-- repeat 3x -->
</section>
```

- Exactly four cards; a fifth KPI belongs in the chart or table below.
- Every card has the same anatomy: label, value, comparison. Do not mix a chart into one card.
- Guardrails: the delta badge gets a sign and a period; never colour alone — the sign carries it.

## `summary-line`

One line of small label/value pairs, for context that does not deserve cards (period, owner, record
count, last sync).

```html
<dl class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm" aria-label="Report summary">
  <div class="flex items-center gap-2">
    <dt class="text-muted-foreground">Period</dt>
    <dd class="font-medium tabular-nums">Nov 2026</dd>
  </div>
  <div class="flex items-center gap-2">
    <dt class="text-muted-foreground">Owner</dt>
    <dd class="font-medium">Alex Chen</dd>
  </div>
  <div class="flex items-center gap-2">
    <dt class="text-muted-foreground">Records</dt>
    <dd class="font-medium tabular-nums">1,284</dd>
  </div>
</dl>
```

- At most four pairs; each is a noun plus a value, no sentences.
- Place it directly under the page title or above a table, not inside a card.
- Guardrails: `dl`/`dt`/`dd`, not a row of divs; numbers use `tabular-nums`.

## `usage-bar`

Usage against a limit, including the over-limit state. Pair with a number in text: the bar alone is
not accessible.

```html
<div class="flex flex-col gap-2">
  <div class="flex items-baseline justify-between text-sm">
    <span class="font-medium">Seats</span>
    <span class="tabular-nums text-muted-foreground">42 of 50</span>
  </div>
  <div class="progress" role="progressbar" aria-label="Seats used" aria-valuemin="0" aria-valuemax="50" aria-valuenow="42">
    <span style="width: 84%"></span>
  </div>
</div>
```

Over the limit: keep the fill at 100%, switch it with `*:bg-destructive`, and state the overage
("54 of 50 — 4 over"). Never widen the bar past its track.

- Guardrails: `aria-valuenow` mirrors the number in text; the over-limit state also gets an icon or
  a word, not only the red fill.
