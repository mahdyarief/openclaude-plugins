---
name: spec-sync
description: Refresh a local snapshot from a connected Penpot page.
disable-model-invocation: true
---

# Spec Sync

Read design-review.md and snapshot.md. For design revisions, work in Penpot first. Only run sync after user approval of the revised final design. Confirm source IDs using status. Use --refresh for changes to fonts, linked resources or rendering. Report changes and backup path.

Read named guides relative to `../../references/` from this skill. Resolve the CLI relative to this skill and pass absolute project paths. Replace placeholders before execution.

`node ../../scripts/cli.mjs sync --final --out <snapshot>`

Exit 1 means an error. Exit 2 means measured visual differences. Report actual results. Never write into the plugin directory.
