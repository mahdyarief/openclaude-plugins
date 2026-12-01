# Handover: markdown-preview enhancements, Fase D dan E

> **Status 2026-12-01: selesai, tidak ada yang perlu dilanjutkan.** Fase D dan E tuntas, berikut pekerjaan susulan yang diminta pemilik repo (lihat "Pekerjaan susulan" di berkas rencana). Brief di bawah disimpan sebagai catatan; bagian "Keadaan saat ini" menggambarkan titik awal sesi, bukan keadaan sekarang.

Kamu melanjutkan pekerjaan di plugin `markdown-preview` (MCP server Node.js yang mengubah Markdown menjadi PDF/HTML/PNG lewat md2pdf) di repo `D:\Github\openclaude-plugins`. Fase A, B, dan C dari rencana peningkatan sudah selesai dan di-push (v2.7.1). Kerjakan sisanya, Fase D lalu Fase E, sampai selesai dalam satu sesi.

## Yang harus dikerjakan

Rencananya ada di `docs/superpowers/plans/2026-12-01-markdown-preview-enhancements.md`. Baca seluruhnya dulu, terutama bagian "Keadaan per 2026-12-01": bagian itu mencatat perubahan v2.7.1 yang menggeser beberapa asumsi rencana awal.

- **Fase D:** tiga tema baru (`kontrak`, `apa7`, `cv`), lalu rilis 2.8.0 dengan 24 tema.
- **Fase E:** dua penyelidikan (front matter, DOCX). Hasilnya temuan tertulis di bagian "Temuan" pada akhir berkas rencana, bukan kode produksi. Jangan mengimplementasikan halaman sampul, blok tanda tangan, atau DOCX; itu menunggu keputusan pemilik repo setelah membaca temuanmu.

Centang kotak di berkas rencana setiap kali satu langkah selesai.

## Keadaan saat ini

- Branch `main`. `origin/main` ada di `4bd6021`; commit sesudahnya belum di-push.
- **D1 (`kontrak`) dan D2 (`apa7`) sudah di-commit** oleh agen sebelumnya yang dihentikan di tengah jalan: `7d6d7a3` dan `1ee25ef`. Hasilnya belum diperiksa siapa pun. Sebelum melanjutkan, periksa keduanya terhadap spesifikasi tugasnya: render contohnya, lihat setiap halaman sebagai gambar, dan perbaiki yang salah dalam commit terpisah.
- **D3 (`cv`) setengah jadi di working tree, belum di-commit:** `themes/cv.css`, `previews/samples/cv.md`, `previews/cv.pdf`, `previews/cv.png`, dan perubahan di `lib/themes.js`, `previews/README.md`, serta berkas rencana. Perlakukan sebagai draf: periksa, selesaikan, lalu commit.
- Jalankan `node test-numbered-detection.js` (di folder `markdown-preview/`) dulu untuk tahu titik awalnya; tes harus lulus penuh di akhir.
- `markdown-preview/.ignore` adalah berkas buatan alat lain; abaikan dan jangan di-commit.

## Hal yang sudah diketahui, supaya tidak dicari ulang

- md2pdf terpasang **global**: `<npm root -g>/@amitdevx/md2pdf`, entry CLI di `dist/cli/index.js`. Nama variabel CSS yang dibacanya ada di `dist/assets/css.d.ts`; nama lain diabaikan diam-diam, dan tes menolak nama yang tidak dikenal.
- Margin halaman diberikan oleh renderer PDF, bukan oleh CSS tema; nilai bawaan per tema ditaruh di `defaults` pada registri `lib/themes.js`. Latar halaman berwarna hanya mengisi area isi dan menyisakan bingkai putih, jadi tema baru memakai halaman putih.
- Blockquote dasar md2pdf punya padding `1em 1.5em` dan paragraf ber-margin-bawah 16px. Tema yang menggambar kotak atau garis kutipan harus menolkan keduanya.
- md2pdf membungkus daftar isi dengan `h2.toc-title` dan `hr.toc-separator`, dan membungkus gambar dalam `<p>`.
- `previews/build.cjs` merender semua kunci registri dari `previews/samples/<tema>.md` (atau `previews/sample.md` bila tidak ada). Sekitar 2 menit, butuh `pdftoppm` di PATH (sudah ada). Peringatan "Bad bounding box in Type 3 glyph" tidak berbahaya.
- `pandoc` pertama di PATH mesin ini melaporkan versi 1.12.4.2; ada pandoc lain di shim scoop. Itu bagian Fase E2.
- Platformnya Windows 11 dengan Git Bash. Font yang pasti ada: Times New Roman, Segoe UI, Cambria, Constantia, Palatino Linotype, Book Antiqua, Consolas, Cascadia Mono. Inter dibundel oleh md2pdf.
- Di shell mesin ini, heredoc yang memuat backslash ganda bisa berubah isinya. Untuk menulis kode yang memuat regex atau `\n`, pakai alat tulis/sunting berkas, bukan heredoc.
- Catatan sesi sebelumnya ada di `.trail/learnings/`.

## Aturan kerja

- Tanpa dependensi baru. Tes tetap satu berkas tanpa framework.
- Perilaku 21 tema lama tidak boleh berubah. Kalau perubahan di `MANUAL_HEADING_RE` (Tugas D1) memengaruhi kasus tes yang ada, itu bug di perubahanmu.
- Semua contoh dokumen memakai nama orang dan lembaga fiktif.
- Untuk tiap tema baru, lihat hasilnya sungguhan: ubah **setiap halaman** PDF contoh ke PNG dan periksa gambarnya, bukan hanya thumbnail halaman 1. Perbaiki yang terlihat salah sebelum menandai selesai.
- Di tempat rencana menyebut "jangan ditebak" (mis. margin `kontrak`), jangan mengisi angka dari ingatan.
- **Commit langsung di `main`, satu commit per tugas** (D1, D2, D3, D4, lalu satu commit untuk temuan Fase E), dengan gaya pesan seperti riwayat terakhir (`feat(markdown-preview): ...`). Jangan membuat branch. **Jangan push.**
- Jangan meng-commit berkas di luar pekerjaan ini, dan hapus berkas kerja sementara sebelum selesai.
- Kalau sebuah langkah tidak bisa dikerjakan seperti tertulis, berhenti di tugas itu, jelaskan temuanmu, lalu lanjut ke tugas berikutnya yang tidak bergantung padanya. Jangan mengganti rancangan secara diam-diam.

## Selesai bila

Tes lulus penuh dengan kasus baru (`Pasal N`), `node previews/build.cjs` keluar dengan kode 0 untuk 24 tema, `list_themes` menampilkan 24 tema dengan konvensi dan templatnya, versi 2.8.0 di `package.json` dan `plugin.json`, dan bagian "Temuan" Fase E terisi.

## Laporan akhir

Tulis dalam bahasa Indonesia, ringkas, dengan urutan ini:

1. Tugas mana yang selesai, mana yang dilewati atau terhenti, dan alasannya.
2. Untuk tiap tema baru: jumlah halaman contoh yang kamu periksa, apa yang kamu ubah dari draf CSS, dan cacat yang kamu temukan lalu perbaiki.
3. Temuan Fase E dan rekomendasimu (lanjut atau tidak) untuk front matter dan DOCX. Sebutkan dengan jelas jawaban atas pertanyaan: apakah `theme:` di front matter mengalahkan tema yang dipilih lewat tool.
4. Hasil akhir tes dan build preview, apa adanya.
5. Daftar commit yang kamu buat.
6. Hal yang kamu putuskan sendiri karena rencana tidak mengaturnya, dan hal yang belum sempat diverifikasi.

Pisahkan dengan jelas apa yang sudah kamu jalankan dan lihat sendiri dari apa yang hanya kamu simpulkan dari membaca kode.
