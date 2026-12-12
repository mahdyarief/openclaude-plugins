---
name: spec-verify
description: Compare a rendered screen against its offline reference PNG.
disable-model-invocation: true
---

# Spec Verify

Read visual-fidelity.md. Use an existing screenshot via --actual <png> instead of --url and --wait for authenticated or interactive states. Report measurements, missing evidence and report paths without editing code.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs verify <board> --out <snapshot> --url <url> --wait <selector>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
