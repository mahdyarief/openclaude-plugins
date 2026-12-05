---
title: Keep feedback collection out of the default prototype workflow
author: Mahdy
date: 2026-12-05
branch: main
id: l-9ea7b6fc
scope: repo
status: active
src: agent
touches:
  - basecoat-ui/README.md
  - basecoat-ui/skills/basecoat-prototype/SKILL.md
  - basecoat-ui/skills/basecoat-prototype/assets/starter/PROTOTYPE.md
---

## Decided

Keep the Basecoat HTML starter focused on opening a preview, exploring the mock app, and walking through user scenarios. The user dropped feedback capture from the enhancement scope because it added friction for reviewers.

## Tried and ruled out

A clipboard action still leaves reviewers to transfer their message. Prefilled GitHub Issues require a GitHub account, and a hosted form introduces another screen and service to configure. Those steps do not fit the current prototype review workflow.

## Watch out

Keep requirement and decision traceability with the prototype. Treat a reviewer-facing submission flow as a separate feature only if a concrete workflow calls for it.

In the code:
- basecoat-ui/README.md describes the preview workflow.
- basecoat-ui/skills/basecoat-prototype/SKILL.md routes prototype creation and review.
- basecoat-ui/skills/basecoat-prototype/assets/starter/PROTOTYPE.md links approved decisions to implementation.
