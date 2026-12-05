---
title: Use the same prototype screens for free exploration and guided scenarios
author: Mahdy
date: 2026-12-05
branch: main
id: l-87dff4fa
scope: repo
status: active
src: agent
touches:
  - basecoat-ui/README.md
  - basecoat-ui/skills/basecoat/SKILL.md
---

## Decided

Share screens and mock business rules between Free Use and guided scenarios. Reviewers exploring on their own and reviewers following a controlled walkthrough should see the same behavior. Free Use owns the saved snapshot. Each scenario starts from a fresh copy of its fixture so it can be repeated without changing any saved review data.

## Tried and ruled out

The example project's guided-journey plan defines the intended behavior. Its live entry page only lists chapters, so copying that page would leave a starter with controls that cannot run the scenarios.

## Watch out

Advance on navigation or confirmed mock API success. A click may fail validation and should not count as completion. Keep the mapping from requirements and review decisions to screens, mock API contracts, and scenarios with each generated prototype.

In the code:
- basecoat-ui/README.md describes the generated prototype and both reviewer modes.
- basecoat-ui/skills/basecoat/SKILL.md routes full workflow reviews to the prototype skill.
- basecoat-ui/skills/basecoat-prototype/assets/starter/js/main.mjs connects both modes to the same view and API modules.
- basecoat-ui/skills/basecoat-prototype/assets/starter/PROTOTYPE.md carries the handoff.
