---
name: basecoat-layouts
description: Page-structure skeletons for Basecoat apps; pick one id from registries/layouts.json.
---

# Layout skeletons

A layout decides where the app shell, navigation, and primary work live. Pick one id from
`../basecoat/registries/layouts.json`; the same id goes into `design.json`. Density comes from
`../basecoat/rules/density.md` and is not repeated per layout.

Every skeleton uses Basecoat components and Tailwind utilities only. `aside.sidebar` must keep
Basecoat's structure (`nav > header + section`) and its toggle; the sibling content element gets
the left margin from Basecoat itself.

## `sidebar-app`

- Use for: task-heavy tools where navigation stays visible.
- Avoid: pages with one primary object and no sibling sections.

```html
<div class="flex min-h-screen bg-background text-foreground">
  <aside class="sidebar" data-side="left">…Basecoat sidebar…</aside>
  <div class="flex min-w-0 flex-1 flex-col">
    <header class="flex h-14 items-center justify-between border-b px-6">…title + actions…</header>
    <main class="flex-1 overflow-y-auto p-6">…page…</main>
  </div>
</div>
```

Guardrails: the sidebar is hidden below `md` and opened with `sidebar.toggle()`; never add your own
media queries. Put the primary action in the header, not in the sidebar.

## `topnav-wide`

- Use for: few sections, wide tables, external-facing dashboards.
- Avoid: more than five destinations, or deep hierarchies.

```html
<div class="min-h-screen bg-background text-foreground">
  <header class="border-b">
    <nav class="mx-auto flex h-14 max-w-screen-2xl items-center gap-6 px-6">…brand + links…</nav>
  </header>
  <main class="mx-auto max-w-screen-2xl px-6 py-6">…page…</main>
</div>
```

Guardrails: collapse links into a `dialog.sheet` below `md`; keep the content max width so tables do
not stretch past readable measure.

## `master-detail`

- Use for: queues and inboxes: list on the left, record on the right.
- Avoid: comparing many records at once.

```html
<main class="grid min-h-screen grid-cols-1 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
  <section class="min-w-0 border-r" aria-label="Records">…filters + table/item list…</section>
  <section class="min-w-0 p-6" aria-label="Record">…detail…</section>
</main>
```

Guardrails: below `lg`, show one pane at a time (list, then detail) or move the detail into a
`dialog.sheet`; keep selection in the URL (`?id=`), not only in memory.

## `command-center`

- Use for: ambient monitoring on a large screen; dark, generous spacing.
- Avoid: editing or data entry; phones.

```html
<body class="dark min-h-screen bg-background text-foreground">
  <main class="grid min-h-screen grid-cols-12 gap-6 p-8">…KPI band + charts…</main>
</body>
```

Guardrails: requires `intent.mode: monitor` and `density: comfortable`; no form controls except a
refresh action; charts must re-render on `basecoat:themechange` and degrade to a static number when
the viewport is narrow.

## `report-column`

- Use for: reading long reports and documents.
- Avoid: dense operational scanning.

```html
<main class="mx-auto w-full max-w-prose px-6 py-10">
  <h1 class="text-2xl font-semibold tracking-tight">…title…</h1>
  <p class="mt-2 text-muted-foreground">…standfirst…</p>
  <article class="mt-8 space-y-6">…prose, tables, figures…</article>
</main>
```

Guardrails: keep measure at 60-75ch (`max-w-prose`); wide tables scroll inside their card; pair with
`print-sheet` when the report must be printed.

## `wizard-focus`

- Use for: multi-step setup where one decision is made per screen.
- Avoid: free navigation between unrelated tasks.

```html
<main class="flex min-h-screen items-center justify-center bg-muted/40 p-6">
  <section class="card w-full max-w-lg p-6">
    <header class="flex items-center justify-between">…step 2 of 4…</header>
    <div class="mt-6 space-y-4">…one decision…</div>
    <footer class="mt-6 flex justify-between">…back + next…</footer>
  </section>
</main>
```

Guardrails: no sidebar and no top navigation; show progress as text plus a `div.progress`; keep the
primary action at the bottom right and the destructive action away from it.

## `canvas-builder`

- Use for: spatial editing: canvas plus inspector panel.
- Avoid: list and form work.

```html
<main class="grid min-h-screen grid-cols-1 xl:grid-cols-[minmax(0,1fr)_20rem]">
  <section class="relative min-w-0 overflow-auto bg-muted/30" aria-label="Canvas">…</section>
  <aside class="min-w-0 border-l" aria-label="Inspector">…property form…</aside>
</main>
```

Guardrails: the inspector becomes a `dialog.sheet` below `xl`; move the same DOM node, do not render
twice; the toolbar stays `sticky top-0` inside the canvas.

## `mobile-scanner`

- Use for: phones in the field: one task per screen, large targets.
- Avoid: desktop-first analysis.

```html
<main class="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-24 pt-4">
  <header class="flex h-12 items-center justify-between">…title + status…</header>
  <section class="mt-4 flex-1">…one task, one primary control…</section>
  <footer class="fixed inset-x-0 bottom-0 border-t bg-background p-4">…primary action…</footer>
</main>
```

Guardrails: targets at least 44px (`h-11` and up); one primary action per screen; never put a table
on this layout. Camera or scan frames use a bordered `aspect-square` area, not custom CSS.

## `print-sheet`

- Use for: one A4 page: invoices, statements, sign-off sheets.
- Avoid: anything interactive.

```html
<main class="print-page mx-auto w-full max-w-[210mm] bg-background p-8 text-foreground">
  <header class="flex items-start justify-between border-b pb-4">…issuer + document id…</header>
  <section class="mt-6">…summary + table…</section>
  <footer class="mt-8 border-t pt-4 text-xs text-muted-foreground">…terms…</footer>
</main>
```

Guardrails: `@page { size: A4; margin: 12mm; }` is the one allowed custom CSS rule; hide the app
shell with `print:hidden`; repeat `thead` and avoid row breaks (see
[../basecoat/rules/density.md](../basecoat/rules/density.md)).
