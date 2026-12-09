# Handover: perbaikan styles (fase 3 bug + penutupan fase 4)

Tanggal: 2026-12-08. Dasar: review atas commit `b8d4f94` (fase 3) dan `cbc0cce` (gallery + 2.4.0).
Plan induk: [../plan/styles.md](../plan/styles.md). Tracker: [../progress.md](../progress.md).

## Sudah terverifikasi (jangan dikerjakan ulang)

- `node skills/basecoat/styles/check.mjs` → `OK: 10 themes checked, presets valid`.
- `scaffold.py <dir> --style clinical` menulis `"style": "clinical"` ke `js/project.mjs` dan handoff di `PROTOTYPE.md`; style tak dikenal → exit 2.
- `styles/gallery.html` ada (btn, badge, card, table, alert, tabs, progress, sidebar, chart); `plugin.json` = 2.4.0.

## Task 1: bug — theme tertimpa `prototype.css` (wajib)

**Gejala.** `skills/basecoat-prototype/assets/starter/index.html:13-16` memuat `bc-pack`, `bc-theme`, lalu `prototype.css`.
`prototype.css:1-11` punya blok `:root` dengan warna teal hard-coded (`--background`, `--foreground`, `--card`,
`--primary`, `--primary-foreground`, `--muted-foreground`, `--border`, `--ring`). Theme memakai `:root {}` dan `.dark {}`
(spesifisitas sama, 0,1,0), jadi `prototype.css` yang dimuat terakhir menang:
- warna semua preset tetap teal; picker/`?style=` hanya mengubah font + pack;
- dark mode rusak (card putih, background terang).

**Perbaikan.** Hapus seluruh blok `:root { ... }` di `prototype.css:1-11`. Theme file sudah menyediakan semua token itu
(light + dark). Jangan memindahkan nilai teal ke tempat lain dan jangan menambah `!important`.
Pastikan tidak ada aturan lain di `prototype.css` yang bergantung pada token yang tidak didefinisikan theme
(`grep -o "var(--[a-z-]*" prototype.css | sort -u` lalu cocokkan dengan `styles/themes/neutral.css`).

**Cek juga** apakah blok `:root` serupa ada di template lain yang disalin scaffold (mis. `assets/starter/README.md`
atau dokumen yang menyuruh agen menulis token di `prototype.css`). Jika ada, selaraskan.

**Bukti selesai.**
- `grep -nE "oklch\(|#[0-9a-fA-F]{3,6}\b|rgb\(" skills/basecoat-prototype/assets/starter/prototype.css` → kosong.
- Test browser baru (Task 3) lulus: `--primary` berbeda antar preset, dan `.dark` mengubah `--background`.

## Task 2: sinkronkan dokumen status (wajib)

- `docs/plan/styles.md:3`: ubah status jadi "Phase 1-3 implemented; phase 4 gallery + 2.4.0 done (cbc0cce);
  screenshot matrix pending" (atau "done" jika Task 4 dikerjakan).
- `docs/progress.md`: tambah baris Done untuk perbaikan Task 1 (tanggal commit + hash), pindahkan "gallery + version bump"
  ke Done dengan evidence `cbc0cce`; sisakan "screenshot matrix" di Pending jika Task 4 belum dikerjakan.
- Jangan hapus baris Done yang sudah ada (aturan di bagian "Cara pakai" progress.md).

## Task 3: regression test browser (wajib)

Harness sudah ada: `../scripts/test-basecoat-ui/prototype.test.mjs` (node:test + Playwright Chromium, dijalankan CI
`.github/workflows/test-basecoat-ui.yml`). Tambahkan test di file itu, ikuti pola yang ada (scaffold ke tmp dir, serve, buka):

1. Scaffold `--style clinical`, buka halaman, baca `getComputedStyle(document.documentElement).getPropertyValue('--primary')`.
2. Buka `?style=metro-explainer`, nilai `--primary` harus berbeda dari langkah 1.
3. Reload tanpa query → kembali ke preset yang tersimpan di localStorage (sesuai `getInitialStyle` di `js/style.mjs`).
4. Aktifkan dark mode (lihat bagaimana starter men-toggle `.dark` / `THEME_MODE_KEY` di `js/style.mjs`),
   `--background` harus berbeda dari light.

Test harus gagal di kode sebelum Task 1 dan lulus sesudahnya. Catat itu di laporan.
Jalankan: `cd ../scripts/test-basecoat-ui && npm ci && npx playwright install chromium && npm test`.
Catatan: Google Fonts / jsDelivr butuh jaringan; jika sandbox offline, laporkan, jangan skip test diam-diam.

## Task 4: screenshot matrix fase 4 (opsional, kerjakan jika waktu ada)

`styles.md` § Verification: 8 preset × light/dark × 1280/390 px dari `styles/gallery.html`.
Pakai Playwright yang sudah ada (jangan tambah dependency). Simpan script di `../scripts/test-basecoat-ui/`
(mis. `gallery-shots.mjs`), output ke folder yang di-`.gitignore` (bukan di repo). Laporkan path output
dan temuan visual (kontras buruk, teks terpotong) per preset. Jika ada temuan, catat, jangan perbaiki theme
tanpa menjalankan ulang `check.mjs`.

## Di luar scope

- Design-foundation fase 1-5 dan enrichment E1-E9.
- Command `/basecoat-ui:style` (opsional di plan).
- THIRD_PARTY_NOTICES tweakcn: baru perlu saat preset tweakcn benar-benar diimpor.

## Aturan repo yang berlaku

- `rules/lean.md` §4: theming hanya lewat nilai token di `styles/themes/*.css`; tidak ada CSS komponen,
  tidak ada `space-x/y`, tidak ada warna mentah di luar themes.
- Baca `.trail/learnings/` (atau `trail ask "prototype style theme"`) sebelum mulai.
- Commit terpisah per task, pesan berbahasa Inggris seperti histori yang ada. Jangan push tanpa diminta.
