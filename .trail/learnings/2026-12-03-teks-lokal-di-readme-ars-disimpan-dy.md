---
title: Teks lokal di README ARS disimpan di file terpisah supaya tidak hilang saat sinkronisasi upstream
author: Dy
date: 2026-12-03
branch: main
cost: { minutes: 8, tokens: 25583 }
id: l-42213e9c
scope: repo
status: active
src: agent
touches:
  - academic-research-skills/README.md
  - academic-research-skills/RELATED-PLUGINS.md
  - paper-assist/README.md
  - scripts/sync-ars.mjs
  - thesis-check/README.md
  - README.md
---

## Decided
- Local text in the ARS README lives in its own file and is re-inserted by the sync script, because the weekly sync replaces the whole ARS folder with upstream's tree and a direct README edit would be lost.

## Tried and ruled out
- Keeping the whole README.md in the sync keep-list: ruled out because the README would then never get upstream's updates (its changelog changes every release).

## Watch out
- To change the bundle section, edit the separate file, not README.md, otherwise the next sync drops the change.
- In the code: `academic-research-skills/RELATED-PLUGINS.md`, inserted before `## Usage` (or appended) by `scripts/sync-ars.mjs`; check with `node scripts/sync-ars.mjs --force` and `git diff academic-research-skills/README.md` (should be empty).
