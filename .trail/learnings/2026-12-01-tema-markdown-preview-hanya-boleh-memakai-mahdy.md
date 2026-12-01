---
title: Tema markdown-preview hanya boleh memakai nama variabel yang benar-benar dibaca md2pdf
author: Mahdy
date: 2026-12-01
branch: main
cost: { minutes: 1, tokens: 1855 }
id: l-9e8f6d43
scope: repo
status: active
src: agent
---

## Decided
Variabel di `markdown-preview/themes/*.css` harus cocok dengan daftar di CSS dasar md2pdf. Nama yang tidak dikenal diabaikan diam-diam, jadi tema tampak seperti bawaan tanpa error apa pun (dulu terjadi di `themes/default.css` dan `themes/catatan-buku.css`).

## Tried and ruled out
Warna latar halaman penuh sampai tepi kertas tidak bisa dari CSS tema: margin halaman diberikan oleh opsi margin PDF Chromium di `lib/render-pdf.js`, bukan @page, sehingga latar hanya mengisi area isi dan menyisakan bingkai putih.

## Watch out
Tema dua kolom harus masuk `NO_TOC_THEMES` di `lib/render-pdf.js`, kalau tidak daftar isi ikut mengalir ke dua kolom dan merusak halaman pertama.

In the code: nama valid ada di `<npm root -g>/@amitdevx/md2pdf/dist/assets/css.d.ts` (mis. --md2pdf-color-text-muted, --md2pdf-color-code-bg, --md2pdf-font-size, --md2pdf-font-family-mono). Pemisah TOC adalah `hr.toc-separator`.

Tambahan 2026-12-01: margin per tema (laporan-tugas, tugas-kuliah: 4/3/3/4 cm) ada di `THEME_DEFAULTS` di `lib/render-pdf.js` dan hanya berlaku bila pemanggil tidak memberi margin sendiri. Latar krem `tufte` dan `catatan-buku` sengaja dijadikan putih karena alasan bingkai di atas. Blockquote dasar md2pdf punya padding 1em dan p ber-margin-bawah 16px; tema yang menggambar kotak/garis kutipan harus menolkan keduanya.
