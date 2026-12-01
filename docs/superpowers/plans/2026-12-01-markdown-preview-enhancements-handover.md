# Handover: markdown-preview enhancements

Kamu melanjutkan pekerjaan di plugin `markdown-preview` (MCP server Node.js yang mengubah Markdown menjadi PDF/HTML/PNG lewat md2pdf) di repo `D:\Github\openclaude-plugins`. Kerjakan rencana peningkatan yang sudah ditulis, sampai selesai, dalam satu sesi.

## Periksa prasyarat dulu

Rencana ini dibangun di atas rencana sebelumnya, `docs/superpowers/plans/2026-12-01-markdown-preview-hardening.md`. Sebelum mengerjakan apa pun, pastikan:

1. Kotak-kotak di rencana hardening sudah dicentang (Tugas 7 boleh kosong; itu menunggu pemilik repo).
2. `markdown-preview/package.json` berversi 2.6.0 atau lebih.
3. `lib/render-pdf.js` mengekspor `themeKeyOf` dan `applyThemeDefaults`, dan opsi `pageNumbers` ada di `server.js`.
4. `git status` bersih untuk `markdown-preview/`, dan `node test-numbered-detection.js` lulus.

Kalau salah satu tidak terpenuhi, **berhenti dan laporkan** apa yang kurang. Jangan mengerjakan sisa rencana hardening sendiri dan jangan memulai rencana ini di atas keadaan setengah jadi.

## Yang harus dikerjakan

Rencananya ada di `docs/superpowers/plans/2026-12-01-markdown-preview-enhancements.md`. Baca seluruhnya dulu.

Kerjakan Fase A, B, C, D secara berurutan, lalu Fase E. Centang kotak di berkas rencana setiap kali satu langkah selesai.

Tujuannya: tema yang ada lebih mudah dipakai dengan benar (templat per tema, peringatan struktur), sumber bug "daftar tema tidak sinkron" ditutup (registri), lalu tiga tema baru ditambahkan.

**Fase E berbeda dari yang lain:** hasilnya temuan tertulis di bagian "Temuan" pada akhir berkas rencana, bukan kode produksi. Jangan mengimplementasikan halaman sampul, blok tanda tangan, atau DOCX; itu menunggu keputusan pemilik repo setelah membaca temuanmu.

## Hal yang sudah diketahui, supaya tidak dicari ulang

- md2pdf terpasang **global**: `<npm root -g>/@amitdevx/md2pdf`, entry CLI di `dist/cli/index.js`. Nama variabel CSS yang dibacanya ada di `dist/assets/css.d.ts`; nama lain diabaikan diam-diam.
- Margin halaman diberikan oleh renderer PDF, bukan oleh CSS tema. Latar halaman berwarna hanya mengisi area isi dan menyisakan bingkai putih, jadi tema baru memakai halaman putih.
- Blockquote dasar md2pdf punya padding `1em 1.5em` dan paragraf ber-margin-bawah 16px. Tema yang menggambar kotak atau garis kutipan harus menolkan keduanya.
- md2pdf membungkus daftar isi dengan `h2.toc-title` dan `hr.toc-separator`.
- md2pdf mem-parsing front matter YAML dan membuangnya dari isi; ia membaca kunci `publish` dan `theme`. Apakah `theme:` mengalahkan tema dari tool belum diuji; itu bagian Fase E1.
- `pandoc` pertama di PATH mesin ini melaporkan versi 1.12.4.2; ada pandoc lain di shim scoop. Itu bagian Fase E2.
- `node previews/build.cjs` merender semua tema dalam sekitar 2 menit dan butuh `pdftoppm` di PATH (sudah ada). Peringatan "Bad bounding box in Type 3 glyph" tidak berbahaya.
- Platformnya Windows 11 dengan Git Bash. Font yang pasti ada: Times New Roman, Segoe UI, Cambria, Constantia, Palatino Linotype, Book Antiqua, Consolas, Cascadia Mono. Inter dibundel oleh md2pdf.
- Catatan sesi sebelumnya ada di `.trail/learnings/`.
- Folder `graft/` di-gitignore; abaikan dan jangan di-commit.

## Aturan kerja

- Tanpa dependensi baru. Tes tetap satu berkas tanpa framework.
- **Fase B adalah refaktor murni.** Simpan `pdftotext` semua PDF preview sebelum mulai dan bandingkan sesudahnya; tidak boleh ada selisih. Kalau ada, itu bug di refaktormu, bukan perubahan yang boleh diterima.
- Semua contoh dokumen memakai nama orang dan lembaga fiktif.
- Untuk tema baru dan contoh dokumen, lihat hasilnya sungguhan: ubah setiap halaman PDF ke PNG dan periksa gambarnya, bukan hanya thumbnail halaman 1. Perbaiki yang terlihat salah sebelum menandai selesai.
- Di tempat rencana menyebut "jangan ditebak" (mis. margin `kontrak`), jangan mengisi angka dari ingatan.
- **Commit langsung di `main`, satu commit per tugas**, dengan gaya pesan seperti riwayat terakhir (`feat(markdown-preview): ...`, `refactor(markdown-preview): ...`). Jangan membuat branch. **Jangan push.**
- Jangan meng-commit berkas di luar pekerjaan ini, dan hapus berkas kerja sementara sebelum selesai.
- Kalau sebuah langkah tidak bisa dikerjakan seperti tertulis, berhenti di tugas itu, jelaskan temuanmu, lalu lanjut ke tugas berikutnya yang tidak bergantung padanya. Jangan mengganti rancangan secara diam-diam.

## Selesai bila

Bagian "Selesai Bila" di rencana terpenuhi: tes lulus dengan semua kasus baru, build preview keluar dengan kode 0 untuk 24 tema, Fase B tidak mengubah teks PDF satu pun dari 21 tema lama, `list_themes` menampilkan 24 tema, dan bagian "Temuan" Fase E terisi.

## Laporan akhir

Tulis dalam bahasa Indonesia, ringkas, dengan urutan ini:

1. Fase dan tugas mana yang selesai, mana yang dilewati atau terhenti, dan alasannya.
2. Bukti Fase B tidak mengubah keluaran: perintah pembandingnya dan hasilnya.
3. Untuk tiap tema baru: jumlah halaman contoh yang kamu periksa dan cacat yang kamu temukan lalu perbaiki.
4. Temuan Fase E dan rekomendasimu (lanjut atau tidak) untuk front matter dan DOCX.
5. Hasil akhir tes dan build preview, apa adanya.
6. Daftar commit yang kamu buat.
7. Hal yang kamu putuskan sendiri karena rencana tidak mengaturnya, dan hal yang belum sempat diverifikasi.

Pisahkan dengan jelas apa yang sudah kamu jalankan dan lihat sendiri dari apa yang hanya kamu simpulkan dari membaca kode.
