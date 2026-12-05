# Prototype and implementation reference

The starter uses a synthetic work-request workflow. Replace this baseline and its example requirements with the user's evidence before stakeholder review.

## Review scope

| ID | Actor and requirement | Evidence or decision |
| --- | --- | --- |
| DEMO-01 | Reviewer can open a request and see its current status and details. | Synthetic starter fixture in `js/demo/fixtures.mjs`. |
| DEMO-02 | Reviewer can approve a pending request. Successful approval displays Approved. | Demonstration rule in `js/demo/api.mjs`. |

## Requirement-to-code map

| ID | Screen and action | Mock contract | Implementation reference |
| --- | --- | --- | --- |
| DEMO-01 | `#/requests` → open a request at `#/requests/:id` | `list()` returns requests. `get(id)` returns one request or `undefined`. | List and detail templates in `index.html`. Rendering in `js/demo/views.mjs`. |
| DEMO-02 | Request detail → **Approve request** | `approve(id)` returns `{ ok: true, request }` or `{ ok: false, error }`. Success emits `{ event: "request:approved", id }` after the update. Missing and already approved requests are rejected. | `js/demo/api.mjs`. Browser walkthrough at `?scenario=review-request`, defined in `js/demo/journeys.mjs`. |

Request fields are `id`, `title`, `requester`, `description`, and `status`. The demonstration transitions `Pending → Approved`. The reviewer role is a scenario label. Authentication, permissions, server endpoints, and production error handling require decisions from the implementation team.

## Review decisions

| Date or source | Decision | Affected requirements and follow-up |
| --- | --- | --- |
| Starter example | Use a work-request queue to demonstrate approval. | Replace demo IDs and behavior with the agreed workflow. |

Keep Free Use persistence, seed overrides, the scenario guide, and reset controls in the prototype layer. Record confirmed product rules separately from these review controls and link the accepted codebase modules or API specification when available.
