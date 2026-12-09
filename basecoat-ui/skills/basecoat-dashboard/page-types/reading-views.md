# Reading Views & Master-Detail Inspection

Reading pages use `report-column`: a constrained measure, one heading hierarchy, and no dashboard
chrome. Detail inspection uses `master-detail`; the list stays visible while one record is open.

## `reading-article`

A document the user reads top to bottom: report, policy, changelog, or long-form record.

Slots:

1. Title block — `h1`, standfirst, and a `summary-line` for owner, period, and status.
2. Body — prose at 60-75ch, with tables and figures inside the column.
3. `metadata-details` — timestamps, source, and audit fields below the body.
4. Actions — print and export in the page header, never inline in the prose.

```html
<main class="mx-auto w-full max-w-prose px-6 py-10">
  <header>
    <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Monthly report</p>
    <h1 class="mt-2 text-2xl font-semibold tracking-tight">Kemang outlet — November 2026</h1>
    <p class="mt-2 text-muted-foreground">Revenue grew 8.2% while waste stayed flat.</p>
    <!-- summary-line -->
  </header>
  <article class="mt-8 space-y-6">
    <!-- prose, table-ranked, optional chart -->
  </article>
  <div class="mt-10">
    <!-- metadata-details -->
  </div>
</main>
```

Guardrails:

- One `h1`; body headings start at `h2`. No tabs inside an article.
- A chart in a reading view is supporting evidence: one per section at most, and never the signature.
- Pair with `print-sheet` when the document must be printed; do not build a separate print page.

## Inspection in `master-detail`

- Left pane: `filters-row` plus a compact list (table or `.item` rows). Keep the selected row marked
  with `aria-selected="true"`.
- Right pane: the record header, `summary-line`, sections, and `metadata-details`.
- Below `lg`, show the list first; the record opens in a `dialog.sheet[data-side=right]` and keeps
  the selection in the URL.
- The primary action belongs to the record pane (Edit, Approve), not to the list.
