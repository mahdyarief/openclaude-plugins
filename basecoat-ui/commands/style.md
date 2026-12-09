---
name: style
description: Pick a Basecoat style preset or print its CDN setup
argument-hint: <preset-id>
---

Read `${CLAUDE_PLUGIN_ROOT}/skills/basecoat/styles/presets.json` and
`${CLAUDE_PLUGIN_ROOT}/skills/basecoat/styles/README.md` before answering.

Without arguments, print one table: **Preset | Mood | Use for | Pack + theme**, then ask which
one fits the page being built. Do not recommend more than one preset per intent.

With `<preset-id>`, print exactly three lines for that preset:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/basecoat-css@<version>/dist/basecoat-<pack>.cdn.min.css">
<link rel="stylesheet" href="./themes/<theme>.css">
<link rel="stylesheet" href="<fonts.href>">
```

Read `<version>` from `${CLAUDE_PLUGIN_ROOT}/skills/basecoat/styles/version.json`; never guess it.
Then add the three `--font-*` custom properties from the preset's `fonts` object.

If the argument is not a preset id, list the valid ids and stop. Never invent a preset, pack,
theme or font family.
