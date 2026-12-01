---
title: Gambar lokal hanya tampil bila markdown dirender dari folder dokumennya
author: Mahdy
date: 2026-12-01
branch: main
id: l-2c4312bd
scope: repo
status: active
src: agent
touches:
  - ".claude-plugin/marketplace.json"
  - markdown-preview/lib/render-pdf.js
  - markdown-preview/lib/themes.js
  - markdown-preview/previews/build.cjs
  - markdown-preview/server.js
  - markdown-preview/test-numbered-detection.js
  - markdown-preview/themes/laporan-tugas.css
---

## Decided
Dokumen yang dibaca dari berkas dirender dari salinan tersembunyi di folder sumbernya, lalu salinan itu dihapus. md2pdf hanya melayani file:// dari folder berkas .md, induknya, dan tmpdir; markdown yang disalin ke folder sementara kehilangan semua gambar lokal (muncul ikon rusak 14x16, tanpa error).
Judul dokumen untuk {title} di header/footer dikirim lewat front matter `title`, diambil dari H1 pertama bila penulis tidak menyetelnya.

## Tried and ruled out
- Menamai berkas sementara dengan judul: karakter seperti `:` dan `&` harus dibuang, dan bentrok dengan kebutuhan menaruh berkas di folder sumber.
- Opsi CLI `--title`: ia menyiratkan `--add-title`, yang menyisipkan judul dan tanggal ke badan dokumen.
- Selector `img + p` untuk keterangan gambar: tidak pernah cocok, karena md2pdf membungkus gambar dalam <p>. Keterangan otomatis ditaruh di paragraf yang sama dan tema memakai `p:has(> img)`.

## Watch out
Masukan teks langsung (tanpa path) tetap tidak bisa memuat gambar lokal. Periksa gambar dengan `pdfimages -list`, bukan hanya `pdftotext`.

In the code: markdown-preview/lib/render-pdf.js (withTitle, renderPdf opsi sourceDir), markdown-preview/server.js (resolveSource), markdown-preview/themes/laporan-tugas.css.
