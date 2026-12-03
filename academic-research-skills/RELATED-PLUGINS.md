## Related plugins in the mahdyarief marketplace

This copy of ARS is installed together with two other plugins as one thesis bundle. Install the bundle with `/plugin install thesis-check@mahdyarief`; it pulls in ARS and paper-assist as dependencies.

| Plugin | Role in the bundle | Used from ARS |
|---|---|---|
| [thesis-check](../thesis-check) | Front door (`/thesis-check:thesis`): topic assessment, systematic review (Kitchenham + PRISMA 2020), DSRM alignment of an Information Systems thesis or article | Run it before ARS: a manuscript whose problem, research questions and evaluation are not aligned is not ready for `/ars-reviewer` |
| [paper-assist](../paper-assist) | Writing in a LaTeX workspace and the formal thesis check (`research_os`) | Run its formal check before `/ars-citation-check` and `/ars-reviewer` |

Order for a thesis: thesis-check (topic, chapter 2, chapters 1 to 3) → paper-assist (formal check) → ARS (`/ars-citation-check`, `/ars-reviewer`).

This section is kept by the marketplace's `scripts/sync-ars.mjs` and is not part of upstream ARS.

---

