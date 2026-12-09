# Design evals

Seven fixed briefs, one per common page shape. Each brief is a complete `design.json`; running the
gate over all of them proves the registries, rules, and tones can express real requests, not only
the happy path.

| Brief | Shape it proves |
|---|---|
| `hospital-queue` | Calm clinical queue, master-detail, compact |
| `retail-bi` | Wide analytics overview, comfortable |
| `workspace-settings` | Settings form under a sidebar |
| `executive-wall` | Command center on a monitor |
| `monthly-report` | Reading column, present mode |
| `onboarding-wizard` | Focused setup with a metro-line signature |
| `warehouse-print` | A4 print sheet with an over-capacity band |

```bash
for brief in skills/basecoat/evals/briefs/*.json; do
  node skills/basecoat/scripts/check-spec.mjs "$brief" --out /tmp/DESIGN.md
done
```

Variety is checked separately: `variation.mjs` on any brief must produce variants that differ on at
least two axes. `scripts/test-basecoat-ui/evals.test.mjs` runs both checks in CI.

When a registry gains a value or a rule, add or adjust the brief that exercises it, then rerun the
suite. A brief that needs a new id is a signal that the registry is missing a real-world shape.
