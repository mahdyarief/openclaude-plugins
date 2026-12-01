# markdown-preview: Rencana Implementasi Perbaikan Renderer dan Dokumen Formal

**Tujuan:** Menutup empat bug renderer yang sudah terbukti dan tiga kekurangan dokumen formal di plugin `markdown-preview`, tanpa menambah fitur baru.

**Titik awal:** v2.5.2 (perbaikan tema 2026-12-01, belum di-commit). Rencana ini menghasilkan v2.6.0 karena menambah satu opsi tool (`pageNumbers`).

**Urutan:** Tugas 1–4 adalah bug, kerjakan lebih dulu. Tugas 5–7 menyangkut dokumen formal. Tugas 8–10 adalah pengaman dan perapian. Setiap tugas berdiri sendiri dan bisa di-commit terpisah.

## Batasan Umum

- Semua path relatif terhadap `markdown-preview/`.
- Tanpa dependensi baru. Runtime tetap `@modelcontextprotocol/sdk` dan `@amitdevx/md2pdf`.
- Tes tetap satu berkas tanpa framework: `node test-numbered-detection.js`. Setiap tugas yang menambah logika menambah assert di berkas itu.
- Setiap fungsi yang dites diekspor dari `lib/render-pdf.js` lewat `module.exports` yang sudah ada.
- Verifikasi visual memakai `node previews/build.cjs` (±2 menit, butuh `pdftoppm` di PATH).
- Perilaku default untuk pemanggil lama tidak boleh berubah, kecuali yang disebut eksplisit di Tugas 5.

## Berkas yang Disentuh

| Berkas | Tugas |
|---|---|
| `lib/render-pdf.js` | 1, 2, 3, 4, 5, 6 |
| `lib/render-html.js`, `lib/render-png.js` | 4 |
| `server.js` | 1, 5, 9 |
| `test-numbered-detection.js` | 2, 3, 5, 6, 8 |
| `previews/build.cjs`, `previews/*` | 10 |
| `package.json`, `.claude-plugin/plugin.json` | 9 |

---

### Tugas 1: Jalankan md2pdf dan "open" tanpa shell di Windows

**Masalah:** Di Windows, `renderPdf` memanggil `cmd.exe /c md2pdf ...args`. `cmd.exe` menafsirkan `<`, `>`, `&`, `|` di dalam argumen, sehingga `footerTemplate: "<b>{title}</b>&nbsp;{pageNumber}"` gagal dengan `& was unexpected at this time`. Argumen datang dari pemanggil tool, jadi ini juga celah injeksi perintah. `openPath` di `server.js` punya masalah yang sama (`execFile("start", [target], { shell: true })`).

**Rancangan:** Di Windows, jangan jalankan shim `.cmd`; jalankan berkas JS md2pdf langsung dengan `process.execPath`, lewat `execFile` tanpa shell. Urutan pencarian entry di `resolveMd2pdfCmd()`:

1. `MD2PDF_PATH` bila menunjuk berkas `.js` yang ada.
2. `require.resolve("@amitdevx/md2pdf/package.json")` → `dist/cli/index.js` (sudah ada, pindahkan ke atas).
3. Shim global: cari `md2pdf.cmd` di tiap direktori `PATH`, lalu `<dir>/node_modules/@amitdevx/md2pdf/dist/cli/index.js`.
4. Bila semua gagal: tetap lewat `cmd.exe`, tetapi tolak lebih dulu argumen yang mengandung `[&|<>^%"]` dengan pesan error yang menyebut cara memperbaikinya (`npm install` di folder plugin).

`.mcp.json` menyetel `MD2PDF_PATH=md2pdf`; nilai itu bukan berkas `.js`, jadi jatuh ke langkah 2–3. Tidak perlu mengubah `.mcp.json`.

- [ ] Ubah `resolveMd2pdfCmd()` sesuai urutan di atas; kembalikan `{ cmd, extraArgs, viaShell }`.
- [ ] Satukan dua cabang spawn di `renderPdf` menjadi satu `execFile(cmd, args, { timeout: 180000, env })`; cabang `cmd.exe` hanya untuk `viaShell`.
- [ ] Tambah `assertShellSafe(args)` untuk jalur `viaShell`, ekspor, dan tes: `"<b>x</b>"` ditolak, `"20mm"` lolos.
- [ ] `server.js` `openPath`: di Windows pakai `execFile("explorer.exe", [target])`, tanpa `shell: true`.
- [ ] Verifikasi: render dengan `footerTemplate: "<b>{title}</b>&nbsp;{pageNumber}"` berhasil dan `pdftotext` menampilkan judul di footer.
- [ ] Verifikasi: `open: true` membuka PDF di path yang mengandung spasi.

### Tugas 2: Pengaturan tema memakai nama yang sudah dinormalisasi

**Masalah:** `MERMAID_THEMES`, `NO_TOC_THEMES`, dan `TOC_TITLES` dicari dengan `themeName` mentah. `theme: "jurnal.css"` atau path ke `themes/jurnal.css` kehilangan ketiganya; daftar isi muncul dan merusak layout dua kolom.

- [ ] Di `renderPdf`, ganti ketiga pencarian itu dari `themeName` ke `themeKey` (variabelnya sudah ada).
- [ ] Ekstrak `themeKeyOf(name)` dari baris `basename(...).replace(...)`, ekspor, dan tes: `"jurnal"`, `"jurnal.css"`, `"D:/x/themes/jurnal.css"` semuanya menghasilkan `"jurnal"`.
- [ ] Verifikasi: render `sample.md` dengan `theme: "jurnal.css"` identik dengan `theme: "jurnal"` (tanpa "Table of Contents" di `pdftotext`).

### Tugas 3: Keterangan gambar di bawah gambar

**Masalah:** `autoNumberCaptions` menaruh "Gambar N." di atas gambar. Konvensi dokumen formal Indonesia: keterangan tabel di atas, keterangan gambar di bawah.

- [ ] Di `autoNumberCaptions`, untuk baris gambar: dorong baris gambar dulu, lalu baris kosong, lalu `Gambar N.`. Tabel tidak berubah.
- [ ] Pengecekan "sudah bernomor" untuk gambar melihat baris tidak-kosong berikutnya, bukan baris sebelumnya. Pertahankan juga pengecekan baris sebelumnya supaya dokumen lama yang menaruh keterangan di atas tidak dinomori dua kali.
- [ ] Ekspor `autoNumberCaptions` dan tes tiga kasus: gambar tanpa keterangan, gambar dengan `Gambar 1.` di bawah, gambar dengan `Gambar 1.` di atas.
- [ ] Periksa `themes/laporan-tugas.css`: aturan `p:has(+ img)` mengikat keterangan di atas gambar. Tambahkan pasangannya untuk keterangan di bawah (`img + p`, `.mermaid + p`: spasi 1.0, rata tengah, `break-before: avoid`).
- [ ] Perbarui deskripsi `autoNumberCaptions` di `server.js`.

### Tugas 4: Bersihkan folder sementara

**Masalah:** Ketiga renderer membuat `mkdtemp` dan tidak pernah menghapusnya. Ada 79 folder `md-preview-*` tertinggal di `%TEMP%` mesin pengembang.

**Rancangan:** Bila `outputPath` diberikan, hasil berada di luar folder sementara, jadi folder itu aman dihapus. Bila tidak diberikan, hasil berada di dalamnya dan harus dibiarkan.

- [ ] `renderPdf`, `renderHtml`, `renderPng`: bungkus isi fungsi dengan `try { ... } finally { if (outputPath) await rm(tmpDir, { recursive: true, force: true }); }`.
- [ ] Verifikasi: hitung folder `md-preview-*` sebelum dan sesudah render dengan `outputPath`; jumlahnya tidak bertambah.
- [ ] Folder lama tidak dihapus otomatis oleh kode. Catat di ringkasan rilis bahwa folder `md-preview-*` di `%TEMP%` boleh dihapus manual.

### Tugas 5: Nomor halaman bisa dimatikan dan diatur posisinya

**Masalah:** `--page-numbers` selalu dikirim. Surat satu halaman di `surat-dinas` tetap bertuliskan "1".

**Rancangan:** Opsi baru `pageNumbers`: `false` mematikan, `true` atau tidak diisi memakai posisi bawaan md2pdf, string meneruskan posisi (`--page-numbers <position>`, mis. `top-right`). Default per tema lewat `THEME_DEFAULTS` yang sudah ada.

- [ ] `lib/render-pdf.js`: ganti `"--page-numbers"` tetap dengan `...(options.pageNumbers === false ? [] : ["--page-numbers", ...(typeof options.pageNumbers === "string" ? [options.pageNumbers] : [])])`.
- [ ] `THEME_DEFAULTS`: tambah `"surat-dinas": { pageNumbers: false }`. Ini satu-satunya perubahan perilaku default di rencana ini.
- [ ] `server.js`: tambah `pageNumbers` ke `inputSchema` (`type: ["boolean", "string"]`) dan teruskan di `dispatchTool`.
- [ ] Tes `applyThemeDefaults`: `surat-dinas` tanpa opsi → `pageNumbers === false`; dengan `pageNumbers: true` → tetap `true`.
- [ ] Verifikasi: `pdftotext` hasil `surat-dinas` tidak lagi memuat baris "1" sendirian.

### Tugas 6: Deteksi penomoran manual yang lebih lengkap

**Masalah:** `MANUAL_HEADING_RE` tidak mengenali `Bab 1` (angka arab), `A. Latar Belakang`, dan `1 Pendahuluan`. Dokumen seperti itu mendapat nomor ganda di tema bernomor otomatis.

- [ ] `BAB\s+[IVXLC]+\b` → `BAB\s+(?:[IVXLC]+|\d+)\b`.
- [ ] Tambah alternatif huruf tunggal: `[A-Z][.)]\s`.
- [ ] Nomor tanpa tanda baca (`1 Pendahuluan`): regex terpisah `^#{1,6}\s+\d{1,2}\s+[A-Z]`, dan hanya dihitung bila minimal dua heading cocok. Satu kecocokan saja tidak cukup, supaya judul seperti "5 Alasan Memakai AI" tidak mematikan penomoran.
- [ ] Tes baru (bernomor): `"## Bab 1 Pendahuluan"`, `"## A. Latar Belakang"`, dan dokumen dua baris `"## 1 Pendahuluan\n## 2 Metode"`.
- [ ] Tes baru (tidak bernomor): `"## 5 Alasan Memakai AI"` sendirian. Kasus lama (`2026 Outlook`, `3D Printing`, `4.5 juta pengguna`) harus tetap lulus.

### Tugas 7: Margin `surat-dinas` — menunggu keputusan

Angka margin pedoman tata naskah dinas belum dipastikan, jadi tidak ditebak.

- [ ] Pemilik repo memberi angka margin (atas/kanan/bawah/kiri) atau rujukan pedomannya.
- [ ] Tambahkan ke `THEME_DEFAULTS["surat-dinas"]` bersama `pageNumbers: false` dari Tugas 5.

### Tugas 8: Tes pengaman variabel tema

**Masalah:** md2pdf mengabaikan variabel yang tidak dikenalnya tanpa peringatan. `default.css` dan `catatan-buku.css` lama rusak karena itu dan tidak ada yang menangkapnya.

- [ ] Di `test-numbered-detection.js`: baca setiap `themes/*.css`, ambil semua nama yang dideklarasikan (`/(--md2pdf-[a-z0-9-]+)\s*:/g`), dan assert setiap nama ada di daftar yang diizinkan.
- [ ] Daftar yang diizinkan ditulis langsung di tes (29 nama dari `dist/assets/css.d.ts` md2pdf 0.9.x), dengan komentar `shortcut: daftar disalin dari md2pdf 0.9.x, perbarui saat md2pdf naik versi mayor`.
- [ ] Verifikasi tes benar-benar menangkap: tambahkan sementara `--md2pdf-code-bg: red;` ke satu tema, pastikan tes gagal, lalu hapus.

### Tugas 9: Metadata

- [ ] `server.js`: versi server dibaca dari `require("./package.json").version`, bukan `"2.1.0"` tetap.
- [ ] `server.js`: deskripsi `markdown_to_pdf` berhenti mendaftar tema satu per satu dan merujuk ke parameter `theme`.
- [ ] `package.json` dan `.claude-plugin/plugin.json` → `2.6.0`. Tambahkan `pageNumbers` ke daftar opsi di deskripsi `plugin.json`.

### Tugas 10: Thumbnail preview yang memperlihatkan temanya

**Masalah:** Thumbnail hanya halaman 1, yang pada tema ber-TOC sebagian besar berisi daftar isi.

- [ ] `previews/build.cjs`: render PDF seperti sekarang (dengan TOC), tetapi buat thumbnail dari render kedua dengan `toc: false` ke berkas sementara.
- [ ] Jalankan `node previews/build.cjs`; pastikan 21 tema `ok` dan periksa lembar kontak semua thumbnail.

---

## Selesai Bila

- [ ] `node test-numbered-detection.js` lulus dengan semua kasus baru.
- [ ] `node previews/build.cjs` keluar dengan kode 0 untuk 21 tema.
- [ ] Empat reproduksi bug (Tugas 1–4) tidak lagi gagal.
- [ ] Learning baru di `.trail/learnings/` untuk keputusan yang tidak terlihat dari kode: md2pdf dijalankan tanpa shell, dan alasan nomor tanpa tanda baca butuh dua kecocokan.

## Di Luar Cakupan

Fitur baru, hanya dikerjakan bila diminta:

- Halaman sampul dan blok tanda tangan untuk laporan dan surat dinas.
- PNG dan HTML yang mengikuti tema (sekarang lewat pandoc dengan CSS sendiri; PNG juga menuntut Python dan DrissionPage).
- Font yang dibundel supaya tampilan sama di macOS/Linux.
- Nomor halaman romawi untuk bagian awal laporan.

## Belum Diverifikasi

- Apakah jendela Chromium muncul saat render lewat MCP: `.mcp.json` tidak menyetel `HEADLESS_MODE`. Periksa sebelum Tugas 1, karena perubahan cara spawn menyentuh area yang sama.
- Perilaku di macOS/Linux: semua pengujian dilakukan di Windows.
