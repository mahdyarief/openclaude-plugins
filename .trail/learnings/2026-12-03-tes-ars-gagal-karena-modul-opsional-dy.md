---
title: Tes ARS gagal karena modul opsional tidak terpasang; bandingkan dengan versi sebelumnya
author: Dy
date: 2026-12-03
branch: feat/thesis-check-bundle
cost: { minutes: 1, tokens: 1071 }
id: l-7f4f6508
scope: repo
status: active
src: agent
touches:
  - scripts/sync-ars.mjs
---

## Decided
- An ARS upgrade is judged by comparing its test counts with the previous version on the same machine, not by a zero-failure run, because most of the suite needs optional modules that are not installed here.

## Watch out
- Without pytest, ruamel.yaml and pypdf, unittest over the ARS scripts shows about 60 failures and 150-200 errors on both 3.23.1 and 3.24.5. That is the baseline, not a regression.
- In the code: `scripts/sync-ars.mjs`, `academic-research-skills/scripts/`. `cd academic-research-skills && python3 -m unittest discover -s scripts -p 'test_*.py'`; old version for comparison via `git worktree add --detach <dir> <old-commit>`. 3.23.1: 60 failures / 204 errors of 2245; 3.24.5: 59 / 154 of 2326.
