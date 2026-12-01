---
title: Heading bernomor tanpa tanda baca baru dianggap manual bila ada dua kecocokan
author: Mahdy
date: 2026-12-01
branch: main
cost: { minutes: 10, tokens: 2100 }
id: l-7d2e5f61
scope: repo
status: active
src: agent
---

## Decided
`hasManualHeadingNumbers()` menerima `## 1 Pendahuluan` sebagai heading bernomor, tetapi hanya bila dokumen punya minimal dua heading berpola `^#{1,6}\s+\d{1,2}\s+[A-Z]`. Satu kecocokan saja tidak mematikan penomoran otomatis tema, karena judul seperti `## 5 Alasan Memakai AI` juga cocok dengan pola itu.

Pola bertanda baca (`1.`, `1.2`, `I.`, `BAB I`, `BAB 1`, `A.`, `1)`) tetap dihitung satu kecocokan, dengan pengecualian lama: bila teks setelah nomor dimulai huruf kecil (`4.5 juta pengguna`), itu kuantitas, bukan heading.

## Tried and ruled out
Menghitung satu kecocokan nomor tanpa tanda baca membuat judul bergaya daftar kehilangan penomoran BAB/1.1 yang seharusnya otomatis.

## Watch out
Regex `[A-Z][.)]\s` memakai flag `/i`, jadi `a.` juga dikenali; itu disengaja untuk dokumen berhuruf kecil, tetapi satu kecocokan tetap harus lolos cek huruf besar pada teks setelahnya.

In the code: `MANUAL_HEADING_RE`, `BARE_NUMBERED_HEADING_RE`, `QUANTITY_TAIL_RE` di `markdown-preview/lib/render-pdf.js`; kasus tesnya di `markdown-preview/test-numbered-detection.js`.
