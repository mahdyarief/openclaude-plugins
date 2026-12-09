# Basecoat UI plan progress

Tanggal memakai tanggal commit implementasi (`git log --date=short`). Status: `done` / `in_progress` / `pending`.

## Done

| Tanggal | Task | Plan | Evidence |
| --- | --- | --- | --- |
| 2026-12-08 | Prioritas 1-5: referensi komponen/blok/rules (data-table/filters, search-select, steps, upload, confirm, badge status, breadcrumb, image preview, density/print, page title/loading) | [implementation.md](plan/implementation.md) | `942d6f5` |
| 2026-12-08 | Styles fase 1-2: 10 theme CSS, check.mjs, presets.json, styles README, wiring docs | [styles.md](plan/styles.md) | `8792d71` |
| 2026-12-08 | Styles fase 3: scaffold `--style`, salin styles, `?style=` + localStorage, dev picker, font tokens, handoff style | [styles.md](plan/styles.md) | `b8d4f94` |
| 2026-12-08 | Fix: hapus blok `:root` hard-coded di prototype.css agar theme tokens tidak tertimpa | [styles.md](plan/styles.md) | `f08914e` |
| 2026-12-08 | Plan enrichment (runtime kit, tokens, density, playback, CDP) dicatat | [enrichment-features.md](plan/enrichment-features.md) | `e2984e5` |
| 2026-12-08 | Sync status plan docs (axis 1/styles phase 3) | [design-foundation.md](plan/design-foundation.md), [implementation.md](plan/implementation.md) | `4bbff5f` |
| 2026-12-08 | Progress tracker dibuat | [progress.md](progress.md) | `ae56f95` |
| 2026-12-08 | Styles fase 4: gallery + version bump 2.4.0 | [styles.md](plan/styles.md) | `cbc0cce` |
| 2026-12-08 | Styles: regression test browser token preset + dark mode (gagal sebelum fix, lulus sesudahnya) | [styles.md](plan/styles.md) | `1041150` |
| 2026-12-09 | Styles fase 4: screenshot matrix 8 preset × light/dark × 1280/390, perbaikan tabs + artefak heredoc gallery | [styles.md](plan/styles.md) | `ebe07f7` |
| 2026-12-09 | Styles: perbaikan kontras destructive (neutral identik 1.00:1) + sidebar ring neutral di semua tema | [styles.md](plan/styles.md) | `8328e92` |
| 2026-12-09 | Styles: gate check.mjs diperketat (parse oklch/rgb/hex/var, pasangan destructive/popover/sidebar/link, integritas presets, version.json) | [styles.md](plan/styles.md) | `18209db` |
| 2026-12-09 | Styles: matriks screenshot jadi gate (exit 1), check.mjs + shots dijalankan di CI | [styles.md](plan/styles.md) | `8a6effb` |
| 2026-12-09 | Styles: galeri menampilkan token form/popover/dialog dan menerima `?style=` | [styles.md](plan/styles.md) | `8a6effb` |
| 2026-12-09 | Styles: command `/basecoat-ui:style` | [styles.md](plan/styles.md) | `2374368` |
| 2026-12-09 | Styles: satu sumber versi Basecoat (`version.json`) + tes menunggu stylesheet, bukan networkidle | [styles.md](plan/styles.md) | `885923a`, `cae82d4` |
| 2026-12-09 | Enhancement backlog plan: S1-S7 + M1-M4 dengan kriteria selesai dan urutan | [enhancements.md](plan/enhancements.md) | `b786411` |

## Pending (design foundation)

| Task | Plan | Catatan |
| --- | --- | --- |
| DF fase 1: design.json schema + check-spec.mjs | [design-foundation.md](plan/design-foundation.md) | styles axis sudah selesai |
| DF fase 1: intent.mode + token extension (E1) + DESIGN.md generator (E8) | [design-foundation.md](plan/design-foundation.md), [enrichment-features.md](plan/enrichment-features.md) | - |
| DF fase 2: lint-html.mjs + allowlist + screenshot (CDP) | [design-foundation.md](plan/design-foundation.md), [enrichment-features.md](plan/enrichment-features.md) | - |
| DF fase 3: layout/density/block registries (E2/E3/E7) | [design-foundation.md](plan/design-foundation.md), [enrichment-features.md](plan/enrichment-features.md) | - |
| DF fase 4: signatures + rules.json + variation mode | [design-foundation.md](plan/design-foundation.md) | termasuk capacity-band |
| DF fase 5: starter flags + evals | [design-foundation.md](plan/design-foundation.md) | - |

## Pending (enrichment features)

| ID | Task | Plan | Catatan |
| --- | --- | --- | --- |
| E1 | Extended tokens + sidebar-tone | [enrichment-features.md](plan/enrichment-features.md) | - |
| E2 | Block patterns (summary line, usage bar, choice tiles, details, expand row) | [enrichment-features.md](plan/enrichment-features.md) | - |
| E3 | Density table + operate content rules | [enrichment-features.md](plan/enrichment-features.md) | - |
| E4 | CDP driver + screenshot script | [enrichment-features.md](plan/enrichment-features.md) | - |
| E5 | Runtime kit (search-select, confirm, nav-guard) | [enrichment-features.md](plan/enrichment-features.md) | - |
| E6 | Scenario playback + cross-surface handoff | [enrichment-features.md](plan/enrichment-features.md) | - |
| E7 | Layouts mobile-scanner/print-sheet + print rules | [enrichment-features.md](plan/enrichment-features.md) | - |
| E8 | DESIGN.md generator | [enrichment-features.md](plan/enrichment-features.md) | - |
| E9 | lint-allow.json exception format | [enrichment-features.md](plan/enrichment-features.md) | - |

## Pending (enhancement backlog)

| ID | Task | Plan | Kriteria selesai (ringkas) |
| --- | --- | --- | --- |
| S1 | Petakan `--font-heading` di `@theme inline` + token docs | [enhancements.md](plan/enhancements.md) | muncul di `customization.md` dan `design-system.md` |
| S2 | `check.mjs` gagal bila pin versi template != `version.json` | [enhancements.md](plan/enhancements.md) | ubah `version.json` saja -> exit non-zero |
| S3 | Screenshot dialog terbuka (`--dialogs`, light 1280) | [enhancements.md](plan/enhancements.md) | 8 PNG dialog open |
| S4 | Putuskan nasib tema `neutral` dan `green` | [enhancements.md](plan/enhancements.md) | tiap tema punya preset atau paragraf di README |
| S5 | Tes `?style=` galeri di CI | [enhancements.md](plan/enhancements.md) | `npm test` gagal bila parameter diabaikan |
| S6 | Baseline hash dHash manifest + toleransi | [enhancements.md](plan/enhancements.md) | ubah satu token -> gagal dengan nama gambar |
| S7 | Cache CDN + retry di matriks | [enhancements.md](plan/enhancements.md) | run kedua lulus tanpa jaringan |
| M1 | Extended tokens (`--body`, `--table-header(-foreground)`, `--table-stripe`, `--chart-6`, `sidebar-tone`) | [enhancements.md](plan/enhancements.md) | pasangan kontras baru lulus gate |
| M2 | `lint-html.mjs` + `lint-allow.json` | [enhancements.md](plan/enhancements.md) | fixture `space-x`/hex mentah gagal, print lulus via allow |
| M3 | Screenshot prototype hasil scaffold per preset | [enhancements.md](plan/enhancements.md) | error konsol / scroll samping menggagalkan run |
| M4 | `design.json` + `check-spec.mjs` + `DESIGN.md` | [enhancements.md](plan/enhancements.md) | preset tak dikenal ditolak dengan nama field |

## Cara pakai

- Saat plan dipecah jadi task implementasi, tambahkan baris baru (atau ubah status baris pending) dengan tanggal hari implementasi.
- Isi `Evidence` dengan hash commit/PR setelah selesai; biarkan `-` saat belum selesai.
- Jangan hapus baris selesai; tambah baris baru untuk task lanjutan.
