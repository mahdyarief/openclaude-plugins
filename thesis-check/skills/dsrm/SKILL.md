---
name: dsrm
description: >
  Check whether an Information Systems article or thesis proposal that uses the
  Design Science Research Methodology (DSRM) is aligned end to end: business
  imperative, problem, state of the art, objectives, research questions,
  artifact, demonstration, evaluation and contribution. Every finding carries a
  verbatim quote, claims are compared with their evidence, and the score is
  computed by a script. Use when the user gives a manuscript, draft, article or
  proposal and asks to check its DSRM alignment, or says "dsrm check", "cek
  DSRM", "cek keselarasan artikel", "periksa naskah DSRM", "nilai proposal tesis", "review proposal
  DSRM", "apakah RQ saya selaras".
---

# DSRM Checker: check a manuscript's alignment

You judge each row in `criteria/dsrm.json` against the manuscript and record it
with a verbatim quote. The arithmetic and the verdict come from
`scripts/score.py`, never from you. Reply in the user's language. The criteria
text is Indonesian; translate when you present it.

Files in this skill directory:

- `criteria/dsrm.json`: the rows (nodes N, links E, reporting L), the eight criteria they roll up to, claim types, evidence levels, contribution types.
- `scripts/score.py`: validates the check, verifies that every quote occurs in the manuscript, computes the score and verdict, writes `report.md`.

The reasoning behind the model is in `docs/dsrm-model-konseptual.md` at the plugin root. Sibling skills in this plugin: `topic` (FINER topic assessment) and `slr` (systematic literature review).

## Rules

1. **Read the whole manuscript before judging.** A link (E row) connects two places in the text; you cannot judge it from one section.
2. **Quote, do not paraphrase.** `terpenuhi` and `sebagian` need a `quote` copied character for character from the extracted text, and a `location` (section or page). Join non-adjacent fragments with `...`. The script rejects a quote it cannot find, and one shorter than 4 words, since a short phrase matches almost any manuscript.
3. **Never fill a gap.** If the manuscript does not say it, the status is `tidak_ada`, even when the missing content is easy to guess.
4. **Status meaning.**
   - `terpenuhi`: the row's test is fully met by what the manuscript says.
   - `sebagian`: present but incomplete or vague. Say what is missing.
   - `tidak_ada`: absent.
   - `tidak_berlaku`: only for E12, when the evaluation found nothing to fix. Record why in `reason`.
5. **Links are judged separately from nodes.** A manuscript can have research questions (N5 met) and an evaluation (N10 met) while no result answers the questions (E8 not met).
6. **Claims are checked against evidence.** For an article, list every claim made in the abstract, results, conclusion and contribution statements. Classify each with a type from `claims` in the criteria file, and give the evidence level (`level` 0 to 3, see `levels`) for `kinerja` and `dampak`, or `supported` true or false for the other types. `basis` says what in the manuscript you based this on. A number without a comparator is level 1, however good it looks.
7. **Stay inside the criteria.** AI, analytics, business intelligence, data governance, data security and personal data protection are not criteria: whether a manuscript covers them is its own scope. They matter only through the ordinary rows (does the artifact deliver what the title and objectives promise) and through claims (a compliance claim is checked under rule 6).
8. **Contribution type.** Set `contribution_type` from what the manuscript itself states is new. If it states nothing new, use `tidak_dinyatakan`. Do not judge novelty against literature outside the manuscript.
9. **Entry point.** Note in `entry_point` whether the research starts from a problem, an objective, an existing artifact, or a client request. Do not penalise the order.
10. **The verdict comes from the script.** Report what it returns. Your own view may be added separately, labelled as opinion.

## Workflow

1. **Collect input**: the manuscript path. Decide `kind` (`artikel`, or `proposal` when it has only chapters 1 to 3 and no results). Ask only if the manuscript does not make it clear.
2. **Extract the text** to `thesis-check/dsrm/<slug>/naskah.txt` in the user's project. Copy a Markdown or text file as is. For PDF or DOCX use whatever reader is available (a document-reading tool, `pdftotext`, `pandoc`). If nothing can read it, ask the user for a text or Markdown export; do not check from memory or from the title.
3. **Weights**: default is equal weight for the eight criteria. Change one only when the user gives a basis (a lecturer's rubric, a target journal's rubric); record the basis.
4. **Judge every row** in `criteria/dsrm.json`. For a proposal use `test_proposal` where a row has one; rows marked `proposal_na` are set by the script, and so are rows marked `proposal_only` (P1) for an article. Do not supply E10: the script derives it from the claims. A proposal's promised benefits are judged under E9: a benefit the evaluation plan does not measure is a weakness there.
5. **Write** `thesis-check/dsrm/<slug>/check.json` (schema below).
6. **Run** `python <this skill's directory>/scripts/score.py thesis-check/dsrm/<slug>/check.json` (`python3` on Linux/macOS when `python` is not found; `python` or `py` on Windows). It writes `report.md` next to it. The report is regenerated on every run, so never edit it by hand; change `check.json` and rerun. If the script reports errors, fix the check; do not work around the validator.
7. **Report**: the verdict and score, any broken gate, the next step, and the repair plan in DSRM stage order (both generated in `report.md`), then the weak rows with their quotes. `report.md` also shows the rows regrouped by the thesis-proposal rubric R1 to R5; present it as a pointer to the weakest rubric item, never as a predicted grade. State the limits below.
8. **Formal aspects** (writing conventions, references, author identity, front matter) are not part of this check. For a thesis, offer the paper-assist thesis check (`research_os` with `document_kind: "thesis"`, the `thesis` block of `reporting-checks.json`) and report its findings separately. When the chain is aligned, the next step before a supervisor or journal is ARS `/ars-citation-check` and `/ars-reviewer`; `/thesis-check:thesis` runs the whole sequence.
9. **Offer to help with the first repair.** The plan starts at the earliest broken stage because later stages depend on it. Say what that stage needs, and offer the matching help: rewriting the problem, objectives and research questions from facts the user supplies; building the RQ, objective and stage table; drafting the evaluation plan. Where another installed skill fits better, name it: a topic that is itself weak goes to `/thesis-check:topic`, a missing or untraceable state of the art goes to `/thesis-check:slr`. Never invent the missing facts (KPI values, data, results) to make a row pass. After the user revises the manuscript, run the check again.

## check.json

```json
{
  "title": "…",
  "manuscript_text": "naskah.txt",
  "kind": "artikel",
  "entry_point": "berawal dari masalah",
  "contribution_type": "perbaikan",
  "weights": { "K6": { "value": 2, "basis": "rubrik dosen, evaluasi 20%" } },
  "rows": {
    "N1": { "status": "terpenuhi", "quote": "…", "location": "Pendahuluan, paragraf 2" },
    "N3": { "status": "sebagian", "quote": "…", "location": "Bab 2", "weakness": "…", "fix": "…" },
    "E8": { "status": "tidak_ada", "weakness": "…", "fix": "…" }
  },
  "claims": [
    { "type": "kinerja", "quote": "…", "location": "Hasil", "level": 1, "basis": "tidak ada baseline" },
    { "type": "kepatuhan", "quote": "…", "location": "Kesimpulan", "supported": false, "basis": "tidak ada daftar kontrol" }
  ]
}
```

`weights` lists only the criteria that differ from the default. `sebagian` and
`tidak_ada` need `weakness` and `fix`; make `fix` concrete, with an example
sentence when that helps. `claims` is empty for a proposal.

## Limits to state in every report

- This is a review aid from a single pass, not an assessment validated against human reviewers.
- Only the manuscript is read: novelty against outside literature and the correctness of the numbers are not checked.
- Equal weights are the default; the evidence thresholds per claim type are this tool's design.

When the user later gets a lecturer's or reviewer's assessment of the same
manuscript, offer to record where it agrees and disagrees with the report in
`validasi.md` next to the user's `check.json`, never inside this plugin's
directory, which is replaced on every update. Suggest sending it to the plugin
repository's `docs/validasi.md`, so the criteria can be corrected. Ask who wrote it: a
review written with AI help is a source of new checks, not a human validation
point.
