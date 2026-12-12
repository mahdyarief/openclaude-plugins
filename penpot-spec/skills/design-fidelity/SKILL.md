---
name: design-fidelity
description: Implement an existing Penpot snapshot in code with visual fidelity.
disable-model-invocation: true
---

# Design Fidelity

Implement from the last approved snapshot. Read snapshot.md, implementation-rules.md and penpot-to-css.md. Use inspect for each relevant state. Follow visual-fidelity.md after implementation. A request to change the design belongs in Penpot first, following design-review.md.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs list --out <snapshot>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
