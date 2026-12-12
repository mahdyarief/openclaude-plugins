# design-kit

Create and revise designs in Penpot. Reuse your existing Penpot MCP connection. One automatic router selects a workflow. The 21 other entries are available manually. No install hooks, account changes, project-wide rules or extra MCP server are required.

## Installation

For Codex, include both plugin paths in the marketplace checkout so future updates can resolve both packages.

```sh
codex plugin marketplace add mahdyarief/openclaude-plugins --sparse .agents/plugins --sparse design-kit --sparse penpot-spec
codex plugin add design-kit@mahdyarief
codex plugin add penpot-spec@mahdyarief
```

For Claude Code, skip the first command if the marketplace already exists.

```sh
claude plugin marketplace add mahdyarief/openclaude-plugins
claude plugin install design-kit@mahdyarief
claude plugin install penpot-spec@mahdyarief
```

Start a fresh session. If you have a standalone Penpot AI Kit, keep only one active router per client. Keep your current installation until you have reviewed any local customizations. Do not copy this plugin into a second skills directory.

## Use

Open the intended file and connect its Penpot tab. For a live design request use `$design-kit:penpot-router` in Codex or `/design-kit:penpot-router` in Claude Code. Try “Review the selected checkout screen in Penpot. Identify the most serious usability issue and leave the file unchanged.” For authorized edits, specify the change, scope and states. [Review and revision](references/review.md) explains what to verify.

| Intent | Skill names |
|---|---|
| Start here | penpot-router |
| Create editable designs | penpot-foundations, penpot-component-factory, penpot-build-screen, penpot-build-from-code, penpot-build-deck |
| Review quality | penpot-anti-slop, penpot-audit-accessibility, penpot-audit-tokens, penpot-design-to-code-review |
| Organize and document | penpot-migrate, penpot-rename-layers, penpot-design-md, penpot-document-handoff |
| Compare design and code inventories | penpot-sync |
| Review flows and writing | craft-critique, craft-states, mobile-app-design, ux-writing |
| Work on new visual directions | frontend-design, hallmark, oklch-skill |

Use one builder for each surface. Briefs and revisions stay in Penpot. After approval, use [penpot-spec](../penpot-spec/README.md) for spec-export or spec-sync. Offline design-fidelity and spec-verify use the approved snapshot. The design-kit penpot-sync inventory does not publish snapshots.

## Checks and sources

Run these from the plugin directory with Node.js 22+. The [palette guide](references/palette.md) covers local contrast checks. Optional Hallmark browser rendering needs a compatible browser and puppeteer-core. Do not send private designs to external services.

```sh
node --test tests/*.test.mjs
node scripts/design-palette.mjs --test
node scripts/dev/test-anti-slop.mjs
```

See [source revisions, modifications and licenses](THIRD_PARTY_NOTICES.md). The mobile guide was independently authored. All bundled skills are available from the checkout without downloading additional skill repositories.
