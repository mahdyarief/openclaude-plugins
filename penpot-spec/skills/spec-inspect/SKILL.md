---
name: spec-inspect
description: Find boards, layers and text in an offline Penpot snapshot.
disable-model-invocation: true
---

# Spec Inspect

Use list to resolve the board slug and search <text> for matching layers. Read snapshot.md. Report the layer path, bounds, text and layout fields from the tree.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs inspect <board> --out <snapshot>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
