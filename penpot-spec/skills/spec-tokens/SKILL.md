---
name: spec-tokens
description: Inspect typography, colors and radii in a local snapshot.
disable-model-invocation: true
---

# Spec Tokens

Read snapshot.md. Distinguish observed frequencies from named tokens. Trace each value to its source layer.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs tokens --out <snapshot>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
