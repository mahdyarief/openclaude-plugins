# Handover: markdown-preview hardening

Kamu melanjutkan pekerjaan di plugin `markdown-preview` (MCP server Node.js yang mengubah Markdown menjadi PDF/HTML/PNG lewat md2pdf) di repo `D:\Github\openclaude-plugins`. Kerjakan rencana implementasi yang sudah ditulis, sampai selesai, dalam satu sesi.

## Yang harus dikerjakan

Rencananya ada di `docs/superpowers/plans/2026-12-01-markdown-preview-hardening.md`. Baca seluruhnya dulu.

Kerjakan Tugas 1 sampai 10 secara berurutan, **kecuali Tugas 7** (margin surat-dinas): tugas itu menunggu angka dari pemilik repo, jadi lewati dan sebutkan di laporan akhir. Centang kotak di berkas rencana setiap kali satu langkah selesai, supaya kemajuannya terbaca.

Tujuan rencana ini: menutup empat bug renderer yang sudah terbukti dan kekurangan untuk dokumen formal, tanpa menambah fitur baru. Bagian "Di Luar Cakupan" di rencana memang sengaja tidak dikerjakan; jangan menyentuhnya.

## Keadaan saat ini

- Branch `main`, working tree bersih, sudah sinkron dengan `origin/main`.
- Titik awalnya v2.5.2 (commit `2c4b2a6`, perbaikan tema). Commit itu sudah menambahkan `THEME_DEFAULTS` dan `applyThemeDefaults()` di `markdown-preview/lib/render-pdf.js`; Tugas 5 memakainya.
- Tes yang ada (`node test-numbered-detection.js` di folder `markdown-preview/`) lulus. Jalankan dulu sebelum mulai, supaya kegagalan nanti jelas asalnya.

## Hal yang sudah diketahui, supaya tidak dicari ulang

- md2pdf terpasang **global**, bukan di `node_modules` plugin. Lokasinya `<npm root -g>/@amitdevx/md2pdf`, entry CLI di `dist/cli/index.js`, dan shim-nya `md2pdf.cmd` ada di PATH. `.mcp.json` menyetel `MD2PDF_PATH=md2pdf`.
- Nama variabel CSS yang dibaca md2pdf ada di `dist/assets/css.d.ts` di paket itu. Variabel dengan nama lain diabaikan diam-diam.
- Margin halaman diberikan oleh renderer PDF, bukan oleh CSS tema.
- `node previews/build.cjs` merender 21 tema dalam sekitar 2 menit dan butuh `pdftoppm` di PATH (sudah ada). Peringatan "Bad bounding box in Type 3 glyph" dari pdftoppm tidak berbahaya.
- Platformnya Windows 11 dengan Git Bash. Bug di Tugas 1 hanya muncul di Windows, jadi reproduksinya harus dijalankan di sini.
- Catatan sesi sebelumnya ada di `.trail/learnings/2026-12-01-tema-markdown-preview-hanya-boleh-memakai-mahdy.md`.
- Folder `markdown-preview/graft/` berisi kartu ringkasan kode buatan alat graft dan ikut di-commit di repo ini.

## Sebelum Tugas 1

Rencana mencatat satu hal yang belum diverifikasi: apakah jendela Chromium muncul saat render lewat MCP, karena `.mcp.json` tidak menyetel `HEADLESS_MODE`. Periksa dulu, karena Tugas 1 mengubah cara md2pdf dijalankan. Kalau ternyata jendela muncul, laporkan; jangan perbaiki kecuali perbaikannya memang bagian dari perubahan Tugas 1.

## Aturan kerja

- Tanpa dependensi baru. Tes tetap satu berkas tanpa framework.
- Perilaku default untuk pemanggil lama tidak boleh berubah, kecuali yang disebut eksplisit di Tugas 5 (surat-dinas tanpa nomor halaman).
- Setiap tugas punya langkah "Verifikasi". Jalankan sungguhan dan lihat hasilnya; jangan menandai selesai hanya karena kodenya sudah ditulis. Untuk perubahan yang terlihat, render PDF-nya lalu periksa dengan `pdftotext`, atau ubah ke PNG dan lihat gambarnya.
- **Commit langsung di `main`, satu commit per tugas**, dengan gaya pesan seperti commit terakhir (`fix(markdown-preview): ...`). Jangan membuat branch. **Jangan push**; pemilik repo yang melakukannya.
- Jangan meng-commit berkas di luar pekerjaan ini.
- Kalau sebuah langkah ternyata tidak bisa dikerjakan seperti tertulis, berhenti di tugas itu, jelaskan apa yang kamu temukan, lalu lanjut ke tugas berikutnya yang tidak bergantung padanya. Jangan mengganti rancangan secara diam-diam.

## Selesai bila

Bagian "Selesai Bila" di rencana terpenuhi: tes lulus dengan semua kasus baru, `node previews/build.cjs` keluar dengan kode 0 untuk 21 tema, dan empat reproduksi bug di Tugas 1–4 tidak lagi gagal.

## Laporan akhir

Tulis dalam bahasa Indonesia, ringkas, dengan urutan ini:

1. Tugas mana yang selesai, mana yang dilewati atau terhenti, dan alasannya.
2. Untuk setiap bug di Tugas 1–4: perintah yang kamu jalankan untuk membuktikan bug itu hilang, dan hasilnya.
3. Hasil akhir tes dan build preview, apa adanya (kalau ada yang gagal, tempelkan pesannya).
4. Daftar commit yang kamu buat.
5. Hal yang kamu putuskan sendiri karena rencana tidak mengaturnya, dan hal yang belum sempat diverifikasi.

Pisahkan dengan jelas apa yang sudah kamu jalankan dan lihat sendiri dari apa yang hanya kamu simpulkan dari membaca kode.
