---
name: spec-export
description: Export a read-only snapshot of a Penpot page.
disable-model-invocation: true
---

# Spec Export

Read design-review.md and snapshot.md. Require explicit user approval of this final design. Confirm status shows the intended file and page. Choose an absent project folder. Inspect the result with validate. Ask for missing approval only if not already given.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs export --final --out <snapshot> --svg --assets`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
