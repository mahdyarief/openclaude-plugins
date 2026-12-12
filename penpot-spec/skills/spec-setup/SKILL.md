---
name: spec-setup
description: Check the official Penpot MCP connection for snapshot export.
disable-model-invocation: true
---

# Spec Setup

Run doctor first. Reuse the existing endpoint. Run status only for online work. Never print secrets. If the user wants design changes, follow design-review.md in Penpot before export.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs setup`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
