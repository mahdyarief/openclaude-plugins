# Changelog

## 0.2.2 — 2026-12-04

- `dsrm`, `topic`, `slr`: the run step names the Python command per OS (`python3` on Linux/macOS when `python` is missing; `python` or `py` on Windows), so the first call does not fail on a `python3`-only system.

## 0.2.1 — 2026-12-03

- `dsrm`: a quote shorter than 4 words is rejected, since a short phrase matches almost any manuscript. Lecturer feedback goes to `validasi.md` next to `check.json`, not into the plugin directory, which updates replace.
- `slr`: `sahkan` without `--id` or `--semua`, or with an unknown id, is an error instead of a silent no-op. A malformed `putus --batch` gives a JSON error, not a traceback. Wrapped RIS titles and abstracts are kept whole. BibTeX export keeps keys unique.
- `topic`: a candidate without an id is reported instead of crashing; candidates whose ids clean to the same file name no longer overwrite each other's study.

## 0.2.0 — 2026-12-03

- One bundle: `paper-assist` and `academic-research-skills` are installed as dependencies.
- New skill `thesis`: the front door that finds the thesis stage and runs the right tool, from topic to simulated review.
- `dsrm` routes the formal thesis check to paper-assist `research_os` and the pre-submission review to ARS `/ars-citation-check` and `/ars-reviewer`.

## 0.1.0 — 2026-12-03

- Merged `topic-check` 0.4.2, `slr-assist` 1.0.0 and `dsrm-checker` 0.1.0 into skills `topic`, `slr` and `dsrm`.
- `dsrm` criteria sharpened from a supervisor review (basis U26): problem not shaped as its solution (N2), one question per RQ (N5), traceable search and fair comparison criteria (N3), explicit design requirements (N6), artifact boundary (N8), artifact addresses the main cause (E6), validity threats, sample size and thresholds (N10), measurable success for design RQs (E8), promised benefits checked in proposals (E9), new proposal-only feasibility row P1.
- `dsrm` report shows the rows regrouped by the thesis-proposal rubric R1 to R5, labelled uncalibrated.
