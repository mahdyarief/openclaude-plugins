# Free Use and scenario contract

**Free Use.** Open a normal hash route. The store restores a versioned snapshot from localStorage and writes after successful mock mutations. The storage key is derived from the scaffold's project ID. Reset clears that one snapshot after confirmation. Keep the ID stable across revisions and increase the seed version when the snapshot shape changes. The starter reports unavailable storage and lets the user continue in memory. Browser tabs do not sync.

**Scenario.** Use `?scenario=<id>` to open a chapter directly. Opening or reloading the URL starts on the chapter's `startRoute` with a fresh fixture and the first step. Specific fixtures go in the chapter definition or in a named fixture it references. The store clones the supplied fixture.

Group chapters by journey in `js/demo/journeys.mjs`. A chapter declares `id`, `title`, `goal`, `role`, optional `seed`, `startRoute`, and a non-empty `steps` list. Every step has an instruction and a completion condition.

```js
{
  target: "request-approve",                 // data-tour on the existing control
  instruction: "Approve the request.",
  done: { event: "request:approved", id: "demo-101" },
}
```

For navigation use `done: { route: "/requests/demo-101" }`. Omit `target` for a text-only prompt. Use exact route values and emit success events after committing the mocked change. A failed form submission must leave the instruction on the same step. Keep the guide usable when a target is absent, for example after the reviewer takes another route. Skip, restart, and exit are prototype controls. The guide neither stores progress nor writes to Free Use storage.

## Playback (`act`)

A chapter becomes an unattended demo when each step names the control to press:

```js
{
  target: "request-approve",
  instruction: "Approve the request.",
  done: { event: "request:approved", id: "demo-101" },
  act: { click: "request-approve" },   // a data-tour value in the rendered page
}
```

Open `?scenario=<id>&play=1`. After each render the runner presses the named control and lets the
normal completion condition advance the step. If the control is missing, hidden, disabled,
`aria-disabled`, or inside `[inert]`, the step is skipped instead — playback never presses a
different control. A step without `act` pauses and waits for a human, so a chapter can mix both.
Run playback once end to end after adding steps; a passing run leaves the chapter complete with no
interaction beyond opening the URL.

## Cross-surface handoff

Declare `handoff: { label: "Continue in the field app" }` on a chapter. When the chapter completes,
the runner writes `{ chapter, role, route, state, label }` to `localStorage` under the project's
handoff key. Open `?handoff` in another tab or a phone-sized session on the same origin: the store
is seeded from that snapshot (Free Use persistence stays off), the route is restored, and the guide
shows the label.

- The snapshot is mock data in the reviewer's browser; there is no server and no cross-device sync.
- One snapshot per project; a later completed chapter replaces it. Reset does not clear it.
- Treat the route and state as fixture content: validate the state before accepting the handoff, and
  do not put credentials or real records in it.

Before sharing a new chapter, open its direct URL in a clean session and do each real action, including the relevant failure case. Verify Skip and Exit, replay from a fresh fixture, and open Free Use again to confirm the scenario has left its data intact.
