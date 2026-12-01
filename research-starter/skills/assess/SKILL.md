---
name: assess
description: >
  Assess and recommend research themes or topics with an academic, traceable
  method (FINER scored on evidence, must-have gates, weighted decision matrix,
  sensitivity check, PICOC question). Use when the user gives a research theme
  or candidate topics and asks whether it is worth pursuing, which one to pick,
  to compare topics, for a research feasibility check, or says "research
  starter", "nilai topik penelitian", "pilih topik", "kelayakan topik".
  For Information Systems, Informatics, Technology, AI and related digital fields.
---

# Research Starter: assess a research topic

You score candidate research topics against FINER and report a decision. The
arithmetic is done by `scripts/score.py`, never by you. Reply in the user's
language. The sub-criteria text is Indonesian; translate when you present it.

Files in this skill directory:

- `criteria/digital.json`: sub-criteria (ids, gate flag, `ask_user` flag), parameters with defaults, improvement strategies.
- `scripts/score.py`: validates parameters and scores, computes the matrix, decision and sensitivity check.

## Scope

Covers Information Systems, Informatics, Technology, AI and related digital
fields. For another field, say that the sub-criteria were written for digital
fields, ask whether to proceed with them as they are, and note it in the report.
Do not invent a new criteria file unless the user asks for one.

## Rules

1. **Parameters first.** Show the defaults from `criteria/digital.json` and ask whether to change any. A changed value needs a stated basis: B1 equal weights, B2 derived from a reference document (grading rubric, grant rules, journal scope), B3 direct allocation of 100 points, B4 AHP pairwise comparison; for thresholds A1 scale anchor, A2 calibration against known past topics, A3 panel agreement, A4 relative ranking. Once the first score is given, parameters are frozen. A later change is a revision: record why, and report results under both the old and new values.
2. **Scores follow evidence.**
   - 0: not met, or no evidence.
   - 1: partly met, or only an assumption. This is the ceiling for anything you did not look up.
   - 2: met, with secondary evidence (summary, third-party report, estimate), or with the user's statement alone.
   - 3: met, with primary evidence you actually opened: an official document, checked data, or a document the user gave you (letter, email, file). A statement without a document stays at 2.
3. **Never invent a source.** Every score of 2 or 3 carries `evidence` and `source` (URL, file path, or exactly `user statement, <date>` for something the user only told you; the script rejects a 3 with that source). Mark anything unchecked as unverified.
4. **Ask, do not guess.** Sub-criteria with `"ask_user": true` depend on facts only the researcher has (interest, team skills, data access, deadline, budget, stakeholder confirmation, target journal). Ask the user. With no answer, the score is at most 1.
5. **Gates are not negotiable.** A sub-criterion with `"gate": true` scored 0 eliminates the candidate regardless of its total.
6. **The decision comes from the rules.** Report what the script returns. Your own preference does not change it; you may add it separately, labelled as opinion.
7. **You are one rater.** Say so, and suggest the user and teammates score independently and average.
8. **The output is advice.** The researcher decides.

## Workflow

1. **Collect input**: theme or candidate topics, field, constraints (duration, team size, budget, target publication), resources (data access, team skills, access to domain experts), and any reference document for weights.
2. **Lock parameters** (rule 1).
3. **Candidates**: turn a theme into at most three candidate research questions, each with problem, proposed artifact and context. Confirm them with the user.
4. **Gather evidence** for every sub-criterion: search literature, regulations and public data; read primary sources where it matters. Ask the user the `ask_user` items in one batch.
5. **Write the assessment** to `research-starter/<slug>/assessment.json` in the user's project (schema below).
6. **Run** `python <this skill's directory>/scripts/score.py research-starter/<slug>/assessment.json` from the user's project. It writes `report.md` (decision matrix) and `kertas-kerja.md` (the worksheet: every sub-criterion with score, evidence and source) next to the assessment. Both are regenerated on every run, so never edit them by hand; change `assessment.json` and rerun. If it reports errors, fix the assessment and rerun; do not work around the validator.
7. **Report**: the decision matrix, each candidate's decision, strengths, weaknesses with the improvement strategy, the sensitivity result (say plainly when a weight shift changes the decision or the ranking), and the items only the user can confirm. Lead with the recommended candidate and its weakest criterion.
8. **Sharpen the chosen candidate with PICOC** (Population, Intervention, Comparison, Outcome, Context) and state the final research question: "For [P] in [Context], does [I], compared with [C], produce [O]?" Put both in `assessment.json` as `picoc` and `research_question`, then rerun the script; it renders them in `report.md`.

## assessment.json

```json
{
  "field": "digital",
  "theme": "…",
  "context": { "duration": "…", "team": "…", "budget": "…", "target_publication": "…" },
  "parameters": {
    "W_F": { "value": 30, "basis": "B2: rubrik penilaian, implementasi 40%" }
  },
  "locked_at": "YYYY-MM-DD",
  "rater": "…",
  "revisions": [{ "date": "YYYY-MM-DD", "kind": "skor | parameter", "what": "…", "why": "…" }],
  "picoc": { "population": "…", "intervention": "…", "comparison": "…", "outcome": "…", "context": "…" },
  "research_question": "…",
  "candidates": [
    {
      "id": "A",
      "title": "…",
      "question": "…",
      "scores": {
        "F1": { "score": 2, "evidence": "…", "source": "https://…" },
        "F2": { "score": 1, "evidence": "asumsi, belum diperiksa" }
      }
    }
  ]
}
```

`parameters` lists only the values that differ from the defaults. Every
sub-criterion id in the criteria file needs a score for every candidate.

## Limits to state when results will be cited

The 0–3 scale, thresholds, weight bounds and parameter rules are this
framework's design and have not been validated empirically. Sub-criteria whose
basis is `A` are adaptations for digital fields, not taken from the FINER
sources. A low score can mean the evidence has not been gathered yet, not that
the topic is poor; scores may be updated when new evidence arrives, parameters
may not.
