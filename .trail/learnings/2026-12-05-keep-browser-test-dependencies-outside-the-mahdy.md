---
title: Keep browser test dependencies outside the installable plugin
author: Mahdy
date: 2026-12-05
branch: main
id: l-b1883c69
scope: repo
status: active
src: agent
touches:
  - basecoat-ui/README.md
  - scripts/test-basecoat-ui/prototype.test.mjs
  - .github/workflows/test-basecoat-ui.yml
---

## Decided

Keep the browser test runner at repository level. The starter only needs Python to scaffold and can be served as static files. Developer verification needs a browser and Node.

## Tried and ruled out

Installing Playwright inside the plugin directory added roughly 19 MB to a Codex local install. The cache copied the test node_modules even though Git ignored it. Moving the test harness outside the plugin brought the fresh install back to about 516 KB.

## Watch out

Keep the end-to-end tests generating real projects through the packaged scaffold so they cover the supported entry point. Test two generated projects on one origin because browser storage is shared across paths on that origin.

In the code:
- scripts/test-basecoat-ui/prototype.test.mjs runs Chromium against generated fixtures.
- .github/workflows/test-basecoat-ui.yml installs the browser and runs the harness.
- basecoat-ui/README.md documents how to run the checks.
