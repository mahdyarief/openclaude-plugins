# Run the Basecoat prototype

Serve this folder over HTTP. It uses native ES modules and Basecoat CSS from a CDN. It needs no package installation or build step.

```sh
python3 -m http.server 5599
```

Open [the prototype](http://localhost:5599/), [Free Use](http://localhost:5599/#/requests), or [the approval scenario](http://localhost:5599/?scenario=review-request).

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
| [PROTOTYPE.md](PROTOTYPE.md) | Requirements, review decisions and implementation map |

The store and scenario runner under `js/core/` can be reused as the project grows. Keep project data and rules in the app modules. The scaffold gives each project a unique ID. Keep that ID when moving or renaming the project so its Free Use data stays associated with it on the same origin. Each scenario link starts a fresh run. Reset clears saved sample requests for that project.

For an Indonesian project, update the English source copy and its entries in `js/messages.mjs` when adapting the starter. Mark translatable template labels with `data-copy` and use `message()` for dynamic labels.

## Check a change

Walk through the requirement in Free Use and in the scenario. Approve a request in Free Use and reload to confirm the status persists. Start the scenario and check that the request starts as Pending. Approve it, exit, and check that Free Use kept its own data. Use Reset and verify the original fixture returns. Open the scenario again and exercise Skip, Restart, and Exit. Check keyboard access and narrow-screen layout.
