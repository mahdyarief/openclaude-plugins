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

## Anti-Patterns
- Stacking title and actions in separate full-width rows on desktop.
- Omitting the back button on detail pages.