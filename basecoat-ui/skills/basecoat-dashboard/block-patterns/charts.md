# Dashboard Chart Containers

Charts live in a `.card` with an explicit title, a time-range control, and a container whose height
is set in pixels. Read tokens with `col()` before handing colours to ApexCharts
([lean.md section 7](../basecoat/rules/lean.md#7-charts-that-follow-the-theme)); never draw SVG
charts by hand.

## `chart-area-wide`

One series over time, promoted to the widest column of the page.

```html
<article class="card col-span-1 flex flex-col gap-4 p-6 lg:col-span-2">
  <header class="flex items-center justify-between gap-2">
    <div>
      <h3 class="text-base font-semibold">Revenue</h3>
      <p class="text-xs text-muted-foreground">Last 30 days</p>
    </div>
    <select class="select w-36" aria-label="Time range">
      <option>Last 30 days</option>
      <option>Last 90 days</option>
    </select>
  </header>
  <div class="h-80 w-full" id="revenue-chart" role="img" aria-label="Revenue over the last 30 days"></div>
</article>
```

- Give the container a numeric `chart.height` in the ApexCharts options, matching the class height.
- Show a single-unit empty state ("No revenue in this range") instead of an empty grid.
- Guardrails: no second chart in the same card; no legend when there is one series.

## `chart-line-compare`

Two or three series on the same axis, for period-over-period or segment comparison.

```html
<article class="card flex flex-col gap-4 p-6">
  <header class="flex items-center justify-between gap-2">
    <h3 class="text-base font-semibold">Signups vs churn</h3>
    <span class="badge" data-variant="outline">Weekly</span>
  </header>
  <div class="h-72 w-full" id="signups-chart" role="img" aria-label="Weekly signups compared with churn"></div>
</article>
```

- Use `--chart-1` and `--chart-2` for the two series, `--chart-4` for the comparison line.
- Label the series in text, not only by colour; keep dashes or markers as a second cue.
- Guardrails: at most three series; do not mix bar and line in this block.
