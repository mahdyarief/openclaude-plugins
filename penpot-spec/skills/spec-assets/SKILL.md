---
name: spec-assets
description: Inventory local design assets and identify missing exports.
disable-model-invocation: true
---

# Spec Assets

Read snapshot.md. Map asset IDs to files and list missing fonts, icons and images. Only contact Penpot for an explicit export request.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs assets [board] --out <snapshot>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
