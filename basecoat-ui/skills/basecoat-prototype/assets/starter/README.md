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
| `js/demo/views.mjs` | Routes and rendered controls |
| `js/demo/fixtures.mjs` | Initial data and snapshot validation |
| `js/demo/api.mjs` | Mock business rules, outcomes and success events |
| `js/demo/journeys.mjs` | Scenario catalog, fixture overrides and completion conditions |
| `js/main.mjs` | Project-specific wiring, storage key and seed version |
| [PROTOTYPE.md](PROTOTYPE.md) | Requirements, review decisions and implementation map |

The store and scenario runner under `js/core/` can be reused as the project grows. Keep project data and rules in the app modules and choose a unique storage key before serving several prototypes on the same origin. Each scenario link starts a fresh run. Reset in Free Use clears the saved sample requests for this prototype.

## Check a change

Walk through the requirement in Free Use and in the scenario. Approve a request in Free Use and reload to confirm the status persists. Start the scenario and check that the request starts as Pending. Approve it, exit, and check that Free Use kept its own data. Use Reset and verify the original fixture returns. Open the scenario again and exercise Skip, Restart, and Exit. Check keyboard access and narrow-screen layout.
