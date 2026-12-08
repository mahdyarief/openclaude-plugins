# Filter Bars & List Controls

## Filter Bar Layout
- Single row on desktop (`lg:flex-row lg:items-center`), stacked on mobile (`flex-col`).
- Structure: status button group -> debounced search input (with leading search icon) -> select filters -> optional `extra` slot (primary action, view toggle).
- Status group is a `button-group` of `btn data-size="sm"` with active variant `primary` and `aria-pressed`.
- Search input is `input pl-9` with an absolutely-positioned leading icon (`left-3 top-1/2 -translate-y-1/2`), `type="search"`, `autocomplete="off"`, debounced (~300ms) before notifying the page.
- Selects are native `select` with a leading "All …" placeholder option; width `lg:w-52` or `w-full` on mobile.

## Behavior Contract
- Filter changes reset `page` to 1.
- Debounce only the search field; status and selects notify immediately.
- Keep filter state in the URL query string so list views are shareable; parse on load.
- Provide a cleanup that clears pending debounce timers on unmount.

## Anatomy
```html
<div class="flex flex-col gap-4 border-b px-4 py-5 lg:flex-row lg:items-center lg:gap-3 lg:px-6" data-filter-bar>
  <div class="button-group flex items-center -space-x-px w-fit shrink-0" role="group" aria-label="Status filter">
    <button type="button" class="btn" data-size="sm" data-variant="primary" aria-pressed="true" data-status="ALL">All</button>
    <button type="button" class="btn" data-size="sm" data-variant="outline" aria-pressed="false" data-status="ACTIVE">Active</button>
    <button type="button" class="btn" data-size="sm" data-variant="outline" aria-pressed="false" data-status="INACTIVE">Inactive</button>
  </div>
  <div class="relative min-w-0 flex-1 lg:max-w-xs">
    <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
      <svg data-icon="inline-start" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    </span>
    <input type="search" class="input pl-9" data-search placeholder="Search" aria-label="Search" autocomplete="off">
  </div>
  <select class="select w-full lg:w-52" data-select="owner" aria-label="Owner">
    <option value="">All owners</option>
    <option value="u1">Alex</option>
  </select>
  <div class="ml-auto flex items-center gap-2">
    <!-- extra slot: primary action, view toggle -->
  </div>
</div>
```

## Anti-Patterns
- Hard-coded filter options in markup without a data source.
- Submitting the whole form on every keystroke; debounce the search.
- Forgetting to reset `page` when a filter changes.