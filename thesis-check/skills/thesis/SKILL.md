---
name: thesis
description: >
  Front door for an Information Systems thesis or article: find where the
  user is (topic, literature review, proposal chapters 1 to 3, formatting,
  review before submission) and run the right tool from thesis-check,
  paper-assist or academic-research-skills. Use when the user asks what to do
  next with their thesis, wants their thesis or proposal checked without
  naming a tool, or says "cek tesis", "cek proposal saya", "bantu tesis",
  "tesis saya sampai mana", "thesis check", "langkah tesis berikutnya".
argument-hint: "[path naskah atau tema] (opsional)"
---

# Thesis: one entry for the whole thesis workflow

You route; you do not check. Each stage has its own tool, and that tool's
own instructions decide everything after the hand-off. Reply in the user's
language.

## 1. Find the stage

Decide from what the user gives (a theme, a protocol folder, a manuscript)
and, for a manuscript, from its chapters. Ask one question only when it is
still unclear.

| Stage | Sign | Tool |
|---|---|---|
| 1. Topic | Only a theme or a few candidate topics | `/thesis-check:topic` |
| 2. Literature (Bab 2) | Needs a systematic review, or the gap is untraceable | `/thesis-check:slr`; for a very large screening set, ARS `sr-screener` |
| 3. Proposal or article alignment (Bab 1 to 3, or a full article) | A manuscript that states DSRM or design science | `/thesis-check:dsrm` |
| 4. Formal thesis check | Front matter, abstracts, captions, citation style, layout | paper-assist `research_os` with `document_kind: "thesis"` (skill `research-workflow`, loop C); read the `thesis` block of `reporting-checks.json` |
| 5. Review before the supervisor or a journal | Stages 3 and 4 have no blocking finding | ARS `/ars-citation-check`, then `/ars-reviewer` (simulated review panel) |
| Writing or revising text | The user wants a section drafted or revised | paper-assist `write-section`, `refine-section`; after a review, ARS `/ars-revision-coach` |

Work runs from top to bottom: a later stage built on a broken earlier stage
is wasted. When the user asks for a later stage while an earlier one is
missing (no RQs yet, but asks for a review), say which stage comes first and
why, then do what the user chooses.

## 2. Full check of a proposal or thesis

When the user asks to "check my thesis" with a manuscript:

1. Run stage 3 (`dsrm`). Its verdict decides what comes next.
2. If the verdict is "Tidak selaras", stop and present its repair plan. A
   formal check or a simulated review is not useful yet.
3. Otherwise run stage 4 (paper-assist formal check) on the same manuscript.
4. Present one summary in this order:
   - DSRM verdict, score, the weakest rubric item (R1 to R5), and the three
     most important repairs, from `report.md`;
   - formal findings (A1 to A3), from paper-assist;
   - the next step: the earliest stage with a blocking finding.
5. Offer stage 5 only when nothing is blocking.

Never merge numbers from different tools into one score: each tool's scale
is different, and none is calibrated to a lecturer's grade.

## 3. Missing tools

paper-assist and academic-research-skills are installed with this plugin as
dependencies. Some clients do not install dependencies. If a tool from
section 1 is unavailable, say which plugin provides it and give the install
line (`/plugin install <name>@mahdyarief`), then continue with the stages that
are available.
