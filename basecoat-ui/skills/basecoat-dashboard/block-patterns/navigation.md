# Navigation Patterns & Topbars

## Topbars
Topbars provide workspace breadcrumbs, global search triggers, style pack selectors, and user avatar dropdowns in a compact `h-12` or `h-14` bar.

## Page Title Row
- Single row: back button + title + description on the left; filters/primary action on the right.
- Height <= 56px; keep the title row scannable.
- Use `flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between`.

```html
<header class="flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
  <div class="flex items-center gap-3 min-w-0">
    <button type="button" class="btn" data-variant="ghost" data-size="sm" aria-label="Back">
      <svg data-icon="inline-start" class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
      Back
    </button>
    <div class="min-w-0">
      <h1 class="truncate text-lg font-semibold">Orders</h1>
      <p class="truncate text-xs text-muted-foreground">Manage and track all orders</p>
    </div>
  </div>
  <div class="flex items-center gap-2">
    <!-- filter slot / primary action -->
  </div>
</header>
```

## `nav-tabs`

Peer views of the same object (Overview / Activity / Settings) switch in place, without a page
load. Use Basecoat tabs, not links styled as tabs.

```html
<div class="tabs flex flex-col gap-4" data-state="active" data-fsm-recipe="tabs">
  <nav role="tablist" class="tabs-list inline-flex h-9 items-center rounded-lg bg-muted p-1 text-muted-foreground" aria-label="Outlet views">
    <button type="button" role="tab" id="tab-overview" aria-controls="panel-overview" aria-selected="true"
            class="tabs-trigger inline-flex items-center rounded-md px-3 py-1 text-sm font-medium" data-state="active">Overview</button>
    <button type="button" role="tab" id="tab-activity" aria-controls="panel-activity" aria-selected="false"
            class="tabs-trigger inline-flex items-center rounded-md px-3 py-1 text-sm font-medium" data-state="inactive">Activity</button>
  </nav>
  <section role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" class="tabs-content" data-state="active">…</section>
  <section role="tabpanel" id="panel-activity" aria-labelledby="tab-activity" class="tabs-content" data-state="inactive" hidden>…</section>
</div>
```

- Keep the tab in the URL (`#activity`) when the view is linkable.
- Guardrails: every tab has `aria-controls`; every panel has `aria-labelledby`; inactive panels are
  `hidden`. Never use tabs for navigation between pages.

## Anti-Patterns
- Stacking title and actions in separate full-width rows on desktop.
- Omitting the back button on detail pages.
