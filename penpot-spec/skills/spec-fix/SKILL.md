---
name: spec-fix
description: Correct measured visual differences in an implementation.
disable-model-invocation: true
---

# Spec Fix

Read implementation-rules.md and visual-fidelity.md. For implementation drift, locate the first divergent parent with browser computed styles, edit the application source, rerun verification and compare counts. Repeat while improving. Stop on unchanged results and report remaining blockers. Do not replace the reference. If the desired design changed, follow design-review.md instead.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs verify <board> --out <snapshot> --url <url> --wait <selector>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
