# Basecoat UI plugin

Basecoat UI is a no-build HTML prototyping framework and component reference for Codex,
Claude and OpenClaude. Use the starter to review an interactive workflow with stakeholders and
hand agreed behavior to the implementation team.

## What is inside

| Path | Contents |
|---|---|
| `skills/basecoat/` | Core protocol, 58 component references, rules (including `rules/lean.md` for lean single-file HTML), design system, install guide |
| `skills/basecoat-prototype/` | Scaffold, reviewer workflow, Free Use and guided scenario runtime |
| `skills/basecoat-dashboard/` | Page blueprints, block patterns, audit checklist |
| `skills/basecoat-charts/` | ApexCharts and SVG chart blueprints |
| `commands/` | `/basecoat-ui:find <intent>`, `/basecoat-ui:component <name>` and `/basecoat-ui:style [preset]` |

## Start a prototype

From `basecoat-ui/`, generate a project with its own name and language:

```sh
python3 skills/basecoat-prototype/scripts/scaffold.py ./my-prototype --name "Approval review" --locale en
python3 -m http.server 5599 --directory ./my-prototype
```

Use `--locale id` for an Indonesian starter. The scaffold assigns a stable project ID so
each generated project's Free Use data stays separate, even when the previews share an origin.

Open [the starter](http://localhost:5599/) to explore the sample request queue in **Free Use**.
Changes persist in that browser and can be reset from the header.
[The approval scenario](http://localhost:5599/?scenario=review-request) starts from its seed and
advances through actions in the same screens. Reviewers can skip, restart, or exit.

Use the [basecoat-prototype skill](skills/basecoat-prototype/SKILL.md) to turn a brief into a clickable
flow. The generated [PROTOTYPE.md](skills/basecoat-prototype/assets/starter/PROTOTYPE.md) links
requirements and review decisions to routes, actions, mock API behavior, and scenarios.

## Run the browser checks

From the repository root, install the test dependencies and run Chromium:

```sh
cd scripts/test-basecoat-ui
npm ci
npx playwright install chromium
npm test
```

The suite generates two starter projects and serves them on one origin. It checks desktop
and mobile scenarios, reload, reset, and storage isolation. For a failed browser test,
open its trace with `npx playwright show-trace <path-to-trace.zip>`. GitHub Actions runs
the same suite when the plugin or test harness changes. Playwright lives outside the plugin
folder so local plugin installs stay small.

## Install

This plugin ships in the `mahdyarief` marketplace. Add the marketplace, then install:

```
/plugin marketplace add mahdyarief/openclaude-plugins
/plugin install basecoat-ui@mahdyarief
```

Or add it to `~/.openclaude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "mahdyarief": {
      "source": { "source": "github", "repo": "mahdyarief/openclaude-plugins" }
    }
  },
  "enabledPlugins": { "basecoat-ui@mahdyarief": true }
}
```

With Codex CLI, run from the `openclaude-plugins` repository root:

```sh
codex plugin marketplace add .
codex plugin add basecoat-ui@mahdyarief
```

## Use

- Ask for UI in the Basecoat or shadcn style; the skill triggers on its own.
- Ask for a Basecoat prototype with a Free Use preview and a scenario tied to the user's requirements.
- `/basecoat-ui:find confirm a destructive action`
- `/basecoat-ui:component alert-dialog`
- `/basecoat-ui:style clinical`

## CDN quick start

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/basecoat-css@1.3.0/dist/basecoat.cdn.min.css">
<script src="https://cdn.jsdelivr.net/npm/basecoat-css@1.3.0/dist/js/all.min.js" defer></script>
```

The CDN bundle carries only the Tailwind utilities Basecoat uses, so prefer semantic tokens
such as `var(--primary)` over utilities like `bg-primary`.

## Attribution

Component references, rules, and dashboard blueprints are derived from Basecoat UI MCP by
Žygimantas Jasiulionis / Intellmedia, MIT licensed. See `LICENSE` and `THIRD_PARTY_NOTICES.md`.
Basecoat CSS itself is by Steve Marrero and contributors, MIT licensed.
