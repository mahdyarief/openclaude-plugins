# Prototype review and implementation handoff

## Capture what needs to be verified

Start from the user's brief, requirement baseline, meeting notes, or an existing codebase. For each screen or action, record the source, actor, trigger, expected visible response, and decision the reviewer needs to make. Keep questions open when sources disagree. Synthetic fixture values are fine for a demonstration when clearly marked. Roles, status transitions, validation rules, and permissions need an agreed source or an explicit assumption.

Use one runnable slice first. Show the states that matter to the requirement, such as empty results, blocked actions, validation failures or success. Grow the route list with each accepted slice.

## Make the mock useful to implementers

- **Routes and views.** Keep route IDs, visible labels and user actions stable. A view calls a mock API and presents its result.
- **Mock API.** Keep validation, allowed transitions, request/response shapes and success events in one place. Describe an API as proposed until an existing implementation or team decision confirms it.
- **Fixtures.** Keep seed data outside the API. Cite the input file or fixture generator when modeled on real data. Tag synthetic examples and scenario-specific overrides.
- **Visual system.** Use the same token names and component conventions throughout. Verify the smallest supported viewport and the reviewer's primary viewport.

Use the starter's `PROTOTYPE.md` to connect requirement IDs to routes, controls, mock API methods, events, files, and scenarios. When a review changes a decision, record the new behavior and its evidence there, update the affected requirement and slice, then replay the scenario. Call out assumptions, mock-only behavior, and codebase mappings that remain open.

## Patterns drawn from JOE Green

The reference prototype separates `js/pages/`, `js/api/`, and `js/mock/`, with routes and menu rules shared across the app. Its requirement baseline lives in `workflow/requirement.md`. Its guided-journey design describes a choice between persisted Free Use and seeded, linkable chapters driven by routes and app events. The starter applies these patterns to a generic work-request review. For a project with separate web and mobile apps, use the same scenario IDs and event meanings where a flow crosses both surfaces.
