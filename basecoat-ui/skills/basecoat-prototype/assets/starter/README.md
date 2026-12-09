# Run the Basecoat prototype

Serve this folder over HTTP. It uses native ES modules and Basecoat CSS from a CDN. It needs no package installation or build step.

```sh
python3 -m http.server 5599
```

Open [the prototype](http://localhost:5599/), [Free Use](http://localhost:5599/#/requests), or [the approval scenario](http://localhost:5599/?scenario=review-request). Append `&play=1` to a chapter that has `act` steps for unattended playback, and open `?handoff` after the handoff chapter completes to continue from its snapshot.

## Scaffold from a spec

```sh
python3 scripts/scaffold.py ../my-prototype --spec design.json --name "Outlet operations"
```

`--spec` copies `design.json` into the prototype, takes `style.preset`, `layout`, and `density` from
it, records them in `js/project.mjs` and `PROTOTYPE.md`, and sets `data-density` on `<html>`.
`--style`, `--layout`, and `--density` override individual values and are validated against the
registries. A layout is a choice recorded for re-rendering; the starter still ships one shell, so
read `layouts/SKILL.md#<id>` before changing the page structure. See
[padding and density below](#density) for the live picker.

## Density

`comfortable`, `compact`, and `dense` map to `--proto-row-pad` and `--proto-gap` in
`prototype.css`; list rows, the page heading, and the card grid use those variables. The scaffold
writes the chosen level to `data-density`. With `?dev`, the style picker also offers density and
saves the choice in `localStorage`. `?density=dense` previews a level without changing the saved
choice.

## Adapt the starter

| File | What to change |
| --- | --- |
| `index.html`, `prototype.css` | Shell, view templates, theme tokens and responsive layout |
| `js/project.mjs`, `js/messages.mjs` | Project identity and language; Indonesian equivalents for the English starter copy |
| `js/demo/views.mjs` | Routes and rendered controls |
| `js/demo/fixtures.mjs` | Initial data and snapshot validation |
| `js/demo/api.mjs` | Mock business rules, outcomes and success events |
| `js/demo/journeys.mjs` | Scenario catalog, fixture overrides and completion conditions |
| `js/main.mjs` | Project-specific wiring and seed version |
| `js/style.mjs` | Preset, theme mode, and density resolution |
| `js/ui/` | Opt-in runtime kit: searchable select, promise confirm, dirty-form nav guard |
| [PROTOTYPE.md](PROTOTYPE.md) | Requirements, review decisions and implementation map |

The store and scenario runner under `js/core/` can be reused as the project grows. Keep project data and rules in the app modules. The scaffold gives each project a unique ID. Keep that ID when moving or renaming the project so its Free Use data stays associated with it on the same origin. Each scenario link starts a fresh run. Reset clears saved sample requests for that project.

## Runtime kit

Three opt-in ES modules under `js/ui/` add behavior without a build step or new component CSS.
Import only the ones the flow needs.

- `search-select.mjs` — `createSearchSelect(root, { name, options | load })`. Sync options and async
  `load(query)` share one path; the hidden input keeps native `FormData` submission; arrows, Enter,
  Escape, and stale-response protection are built in.
- `confirm.mjs` — `await confirmAction({ title, detail, confirmLabel, destructive })` resolves
  `true` only on confirm.
- `nav-guard.mjs` — `createNavGuard({ isDirty })` asks before a hash change or tab close, and
  restores the old URL when the user declines.

For an Indonesian project, update the English source copy and its entries in `js/messages.mjs` when adapting the starter. Mark translatable template labels with `data-copy` and use `message()` for dynamic labels.

## Check a change

Walk through the requirement in Free Use and in the scenario. Approve a request in Free Use and reload to confirm the status persists. Start the scenario and check that the request starts as Pending. Approve it, exit, and check that Free Use kept its own data. Use Reset and verify the original fixture returns. Open the scenario again and exercise Skip, Restart, and Exit. Check keyboard access and narrow-screen layout.

## Screenshots without dependencies

`skills/basecoat/scripts/shoot.mjs` drives a local Chrome over the DevTools protocol; no npm
package is needed. It captures the supported widths in light and dark and fails on a page or
console error.

```sh
node <plugin>/skills/basecoat/scripts/shoot.mjs http://localhost:5599/ --out shots --wait-for h1
```

`--sizes 1280,390`, `--themes light,dark`, `--height`, and `--timeout` adjust the run. Use it as a
smoke test before handoff: a page that throws or logs an error cannot pass, even if the screenshot
looks fine.
