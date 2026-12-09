# Form Patterns & Layouts

Forms are a stack of `.card` sections, each with one topic and a field grid. Every field pairs
`<label class="label">` with `<input class="input">` and, where validation exists, both an inline
message and `aria-invalid`.

## `form-sectioned`

Settings and edit screens split into sections instead of one long form.

```html
<form class="grid gap-6" novalidate>
  <section class="card p-6">
    <header class="mb-4">
      <h2 class="text-base font-semibold">Profile</h2>
      <p class="text-sm text-muted-foreground">Shown to teammates.</p>
    </header>
    <div class="grid gap-4 sm:grid-cols-2">
      <div class="field">
        <label class="label" for="name">Name</label>
        <input class="input" id="name" name="name" autocomplete="name">
      </div>
      <div class="field">
        <label class="label" for="email">Email</label>
        <input class="input" id="email" name="email" type="email" autocomplete="email">
      </div>
    </div>
  </section>
  <footer class="flex items-center justify-end gap-2">
    <button type="button" class="btn" data-variant="ghost">Cancel</button>
    <button type="submit" class="btn" data-variant="primary">Save changes</button>
  </footer>
</form>
```

- One primary action per form, at the end; destructive actions live in a separate danger-zone card.
- Two columns from `sm` up, one on phones; never put a label beside its input on phones.
- Guardrails: no submit button per section; do not disable submit to "prevent" invalid input, show
  the error instead.

## `choice-tiles`

Radio cards for two to five mutually exclusive options, where the choice deserves a description.

```html
<fieldset class="grid gap-3 sm:grid-cols-3">
  <legend class="mb-2 text-sm font-medium">Billing period</legend>
  <label class="card flex cursor-pointer items-start gap-3 p-4 has-[:checked]:ring-2 has-[:checked]:ring-primary">
    <input class="mt-1" type="radio" name="period" value="monthly" checked>
    <span>
      <span class="block text-sm font-medium">Monthly</span>
      <span class="block text-xs text-muted-foreground">Cancel anytime.</span>
    </span>
  </label>
  <label class="card flex cursor-pointer items-start gap-3 p-4 has-[:checked]:ring-2 has-[:checked]:ring-primary">
    <input class="mt-1" type="radio" name="period" value="yearly">
    <span>
      <span class="block text-sm font-medium">Yearly</span>
      <span class="block text-xs text-muted-foreground">Two months free.</span>
    </span>
  </label>
</fieldset>
```

- The whole tile is the label; the native radio stays visible for keyboard and screen-reader users.
- Selected state uses the ring utility on the card, never a new class or a colour token per option.
- Guardrails: same `name` for every tile; at most five; no tiles for independent checkboxes.
