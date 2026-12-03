---
title: "Plugin topik, SLR, dan DSRM digabung jadi thesis-check; paper-assist sengaja tetap terpisah"
author: Dy
date: 2026-12-03
branch: main
cost: { minutes: 1, tokens: 2690 }
id: l-bfdb944d
scope: repo
status: active
src: agent
touches:
  - thesis-check/skills/dsrm/criteria/dsrm.json
  - thesis-check/docs/dsrm-model-konseptual.md
---

## Decided
- topic-check, slr-assist and dsrm-checker merged into one plugin, thesis-check (topic, slr, dsrm). Same shape (stdlib script + Indonesian criteria), same audience, and they follow the thesis order: topic, then chapter 2, then chapters 1-3. Routing between them is always available.
- paper-assist stays separate: it writes papers through an MCP server and LaTeX workspace packs, has its own upstream repo and English docs, and a 0.x criteria change in dsrm should not force a paper-assist release. Its thesis check (front matter, abstract, layout) covers the formal aspects A1-A3 that dsrm does not judge; the dsrm instructions route there.
- A supervisor review that was probably written with AI was used as a source of new checks (basis label U26), not as a validation point in validasi.md.
- The R1-R5 rubric view in report.md regroups the same rows and is labelled uncalibrated. No pass mark of 70 is applied, because the tool's 0/50/100 scale is not the reviewer's scale.

## Tried and ruled out
- Merging everything into paper-assist: possible (its core is stdlib too), but it ties the release cycles together and pulls docx/pdf checking into a LaTeX-oriented plugin.
- Rewriting the criteria JSON or an example check.json with json.dump: it reflows the hand-kept one-row-per-line layout into a huge diff. Edit them as text.

## Watch out
- The thesis behind U26 was never run through dsrm, so it is unknown how many of its findings the old criteria already caught. Run it before the next criteria change.
- In the code: thesis-check/skills/dsrm/criteria/dsrm.json (rubric, P1 proposal_only, E9 test_proposal), thesis-check/docs/dsrm-model-konseptual.md section 14.
