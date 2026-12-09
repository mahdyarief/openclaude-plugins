---
name: basecoat-prototype
description: Scaffold and iterate on an interactive, no-build HTML prototype with Basecoat. Use for stakeholder walkthroughs, free-use mock apps, guided user scenarios, and prototypes that serve as implementation references.
---

# Basecoat HTML prototyping

Build a runnable prototype from user evidence. The prototype pairs the same HTML screens and mock API with two entry modes. **Free Use** allows open exploration with saved local changes. **Scenarios** give reviewers reproducible starting conditions and guide them through real screen actions.

1. Read [the review workflow](references/workflow.md). Choose one end-to-end flow with a clear reviewer decision. List the relevant requirement IDs, actor, success outcome, and open questions.
2. Start from [the starter](assets/starter/README.md). Run `python3 scripts/scaffold.py <new-directory> --name "<project name>" --locale <en-or-id> --style <preset>` (preset from `skills/basecoat/styles/presets.json`; defaults to `corporate`), or pass `--spec design.json` plus optional `--layout`/`--density` overrides to carry the spec into the prototype. Resolve the script from this skill directory when working elsewhere. In an existing prototype, adapt its router, fixtures and mock API in place and keep its requirements and design references.
3. Replace the demo slice with the agreed workflow. Keep fixtures, business decisions, and rendering separate. Use Basecoat's component references for markup when you need a component the starter lacks.
4. Let users explore the flow in Free Use, then define a seeded scenario over those same routes and actions. Read [the scenario contract](references/scenarios.md) when adding or modifying scenario definitions.
5. Keep [PROTOTYPE.md](assets/starter/PROTOTYPE.md) current as reviewers give feedback. Hand over a Free Use URL, a direct scenario URL, the requirement-to-code map, and the open decisions. Verify the browser flow, reload, reset, and isolation before sharing.

Use the existing Basecoat component workflow for an isolated markup or styling request. Use this scaffold when the interaction itself needs to be reviewed or handed off.
