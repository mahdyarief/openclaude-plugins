# Prompt untuk agen penerima

Salin blok di bawah apa adanya.

```text
Kamu melanjutkan pekerjaan di repo /home/dy/code/openclaude-plugins (plugin basecoat-ui).
Baca dulu: basecoat-ui/docs/handover/styles-fix-plan.md (plan lengkap), lalu
basecoat-ui/docs/plan/styles.md dan .trail/learnings/ yang relevan.

Tujuan: preset style di prototype starter benar-benar mengubah warna (light dan dark),
dibuktikan dengan regression test, dan dokumen status sinkron.

Kerjakan berurutan:
1. Task 3 dulu (test browser baru di scripts/test-basecoat-ui/prototype.test.mjs).
   Jalankan dan pastikan test itu GAGAL di kode saat ini. Simpan output gagalnya.
2. Task 1: hapus blok :root hard-coded di
   basecoat-ui/skills/basecoat-prototype/assets/starter/prototype.css. Jangan pindahkan
   warna ke tempat lain, jangan pakai !important.
3. Jalankan ulang seluruh `npm test` di scripts/test-basecoat-ui dan
   `node basecoat-ui/skills/basecoat/styles/check.mjs`. Semua harus lulus.
4. Task 2: sinkronkan docs/plan/styles.md dan docs/progress.md.
5. Task 4 (screenshot matrix) hanya jika 1-4 selesai dan lulus.

Batasan:
- Jangan tambah dependency. Jangan ubah file theme kecuali check.mjs gagal.
- Ikuti rules/lean.md §4 (token-only theming, tanpa CSS komponen, tanpa warna mentah di luar themes).
- Commit per task, pesan berbahasa Inggris, jangan push.
- Kalau jaringan (jsDelivr/Google Fonts) tidak tersedia sehingga test browser tidak bisa jalan,
  berhenti dan laporkan. Jangan skip atau melemahkan test.

Laporan akhir (bahasa Indonesia, singkat):
- output test gagal sebelum fix dan lulus sesudah fix,
- daftar file yang diubah + hash commit,
- task yang dilewati dan alasannya,
- temuan visual dari screenshot matrix jika dikerjakan.
```
