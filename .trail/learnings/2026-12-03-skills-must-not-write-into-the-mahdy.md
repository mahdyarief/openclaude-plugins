---
title: "Skills must not write into the plugin folder, and every fix needs a version bump plus regenerated example reports"
author: Mahdy
date: 2026-12-03
branch: main
cost: { minutes: 12, tokens: 100360 }
id: l-8c908e55
scope: repo
status: active
src: agent
touches:
  - thesis-check/.claude-plugin/plugin.json
  - thesis-check/CHANGELOG.md
  - thesis-check/docs/slr.md
  - thesis-check/examples/dsrm/contoh-selaras/report.md
  - thesis-check/examples/dsrm/contoh-tidak-selaras/report.md
  - thesis-check/skills/dsrm/SKILL.md
  - thesis-check/skills/dsrm/scripts/score.py
  - thesis-check/skills/slr/SKILL.md
  - thesis-check/skills/slr/scripts/slr.py
  - thesis-check/skills/topic/scripts/score.py
---

## Decided
- A skill must never tell Claude to write files inside its own plugin folder. Once installed, that folder is the plugin cache, and every update replaces it. User data (such as lecturer feedback in validasi.md) goes next to the user's own check.json. The repo copy in docs/ is fed by hand.
- Any fix that should reach installed users needs a version bump. The installed cache is keyed by version, so `claude plugin update` does nothing while the version stays the same.
- dsrm rejects quotes shorter than 4 words. A one- or two-word quote matches almost any manuscript, so passing the "found in manuscript" check proved nothing.

## Tried and ruled out
- Making `putus --sebagian` exit 0 on a partial write: ruled out. The JSON already lists the errors, and exit 1 still tells the agent to look at them. The docs were changed to name the exception instead.

## Watch out
- The example report.md files print the plugin version in their footer. Regenerate them after every version bump, or they no longer match a re-score.
- The 4-word minimum rejects older check.json files that use shorter quotes.

In the code: thesis-check/.claude-plugin/plugin.json (version), thesis-check/skills/dsrm/scripts/score.py (MIN_QUOTE_WORDS), thesis-check/skills/dsrm/SKILL.md (validasi.md location), examples regenerated with `python3 skills/dsrm/scripts/score.py examples/dsrm/<name>/check.json`. Update the installed copy: `claude plugin marketplace update mahdyarief && claude plugin update thesis-check@mahdyarief`.
