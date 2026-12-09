# Workspace Settings Blueprints

Settings pages are a small page with a lot of form. They use `sidebar-app` (or `topnav-wide` when
the product has fewer than five sections), `density: comfortable` or `compact`, and no signature.

## `settings-profile`

Profile and workspace preferences: one topic per card, a persistent save action, and a danger zone
that is separated from everyday editing.

Slots:

1. Page title row — title, one-line description, no primary action yet.
2. Section nav — `nav-tabs` for up to five topics (Profile, Members, Billing, API keys, Danger).
3. Active panel — one or more `form-sectioned` cards.
4. Sticky footer (optional) — Cancel + Save changes, enabled only when the form is dirty.

```html
<main class="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
  <header class="flex flex-col gap-1">
    <h1 class="text-xl font-semibold tracking-tight">Workspace settings</h1>
    <p class="text-sm text-muted-foreground">Manage who can access Kemang and how they sign in.</p>
  </header>

  <div class="tabs flex flex-col gap-6" data-state="active" data-fsm-recipe="tabs">
    <nav role="tablist" class="tabs-list inline-flex w-fit items-center rounded-lg bg-muted p-1 text-muted-foreground" aria-label="Settings sections">
      <button type="button" role="tab" id="tab-profile" aria-controls="panel-profile" aria-selected="true"
              class="tabs-trigger rounded-md px-3 py-1 text-sm font-medium" data-state="active">Profile</button>
      <button type="button" role="tab" id="tab-members" aria-controls="panel-members" aria-selected="false"
              class="tabs-trigger rounded-md px-3 py-1 text-sm font-medium" data-state="inactive">Members</button>
    </nav>

    <section role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" class="tabs-content">
      <form class="grid gap-6" novalidate>
        <!-- form-sectioned: Profile -->
        <!-- form-sectioned: Preferences -->
        <footer class="flex items-center justify-end gap-2">
          <button type="reset" class="btn" data-variant="ghost">Cancel</button>
          <button type="submit" class="btn" data-variant="primary">Save changes</button>
        </footer>
      </form>
    </section>
  </div>
</main>
```

Blocks: `form-sectioned`, `choice-tiles`, `nav-tabs`, `summary-line` (workspace id and plan).

Guardrails:

- One save action for the whole page; per-section saves only inside a dialog when editing one item.
- The danger zone is its own card with `data-variant="destructive"` on the action and a confirmation
  dialog; never next to Save.
- Email and password fields keep their `autocomplete` values; a profile form is not a sign-up form.
- Settings never own a KPI row or a chart; if the page needs usage numbers, use `usage-bar`.
