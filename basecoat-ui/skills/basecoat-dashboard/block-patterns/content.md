# Content Blocks

## `metadata-details`

Secondary record metadata collapsed into a disclosure, so the record itself stays readable.

```html
<details class="accordion rounded-lg border px-4 py-3">
  <summary class="cursor-pointer text-sm font-medium">Details</summary>
  <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-3">
    <div><dt class="text-muted-foreground">Created</dt><dd>2026-11-02 by Alex Chen</dd></div>
    <div><dt class="text-muted-foreground">Updated</dt><dd>2026-12-01 by Priya Nair</dd></div>
    <div><dt class="text-muted-foreground">Source</dt><dd>POS import</dd></div>
  </dl>
</details>
```

- Use for fields read once or rarely: timestamps, audit trail, external ids, channel.
- Keep the summary to one word or a short phrase; the content is a definition list, not prose.
- Guardrails: never hide the fields the page is about (amount, status, owner) behind the
  disclosure; no nested details.
