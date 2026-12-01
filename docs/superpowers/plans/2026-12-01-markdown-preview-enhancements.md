# markdown-preview: Rencana Implementasi Peningkatan (templat, registri tema, tema baru)

**Tujuan:** Membuat tema yang ada lebih mudah dipakai dengan benar, menutup sumber bug "daftar tema tidak sinkron", lalu menambah tiga tema yang belum tercakup.

**Prasyarat:** Rencana `2026-12-01-markdown-preview-hardening.md` sudah selesai dan di-commit (v2.6.0). Rencana ini memakai hasil-hasilnya: `themeKeyOf()`, `applyThemeDefaults()`, opsi `pageNumbers`, dan tes variabel tema. Jangan mulai sebelum itu beres.

**Urutan dan versi:**

| Fase | Isi | Versi |
|---|---|---|
| A | Contoh dokumen per tema | 2.6.1 |
| B | Registri tema + tool `list_themes` | 2.7.0 |
| C | Peringatan struktur dokumen | 2.7.0 |
| D | Tema baru: `kontrak`, `apa7`, `cv` | 2.8.0 |
| E | Dua penyelidikan (front matter, DOCX), tanpa kode produksi | — |

Fase A berdiri sendiri. C bergantung pada B. D bergantung pada A dan B. E bisa kapan saja.

## Keadaan per 2026-12-01 (v2.7.1, commit `4bd6021`, sudah di-push)

Fase A, B, dan C selesai. Yang tersisa: **Fase D dan Fase E**.

Sesudah Fase C ada satu putaran perbaikan (v2.7.1) yang mengubah hal-hal yang dipakai Fase D dan E:

- **Tema bawaan md2pdf ditandai `builtin: true` di `lib/themes.js`.** `server.js`, `previews/build.cjs`, dan tes membaca penanda itu; tidak ada lagi daftar lima nama yang disalin. `previews/build.cjs` merender semua kunci registri, jadi tema baru ikut dirender begitu didaftarkan.
- **Tes tidak lagi mengunci jumlah tema** (`=== 21` dihapus). Tes hanya menuntut setiap `themes/*.css` punya entri registri dan sebaliknya.
- **Gambar lokal:** md2pdf hanya memuat gambar dari folder berkas `.md`. `renderPdf` menerima `options.sourceDir` dan merender dari salinan tersembunyi di folder itu; `server.js` mengisinya saat masukan berupa `path`. Contoh dokumen yang memuat gambar harus dirender dengan `sourceDir`, dan gambar diperiksa dengan `pdfimages -list` (gambar yang diblokir muncul sebagai ikon 14x16 tanpa error).
- **Judul dokumen:** `withTitle()` menyisipkan `title:` (dari H1 pertama) ke front matter sebelum render, kecuali penulis sudah menyetelnya. Fase E1 harus memperhitungkan ini.
- **Keterangan gambar otomatis** ditulis di paragraf yang sama dengan gambarnya; tema menengahkannya dengan `p:has(> img)`. Selector `img + p` tidak pernah cocok karena md2pdf membungkus gambar dalam `<p>`.
- **Deteksi nomor manual dan `autoNumberCaptions` mengabaikan blok kode** lewat `linesOutsideFences()`. `checkStructure` belum memakainya.
- `pageNumbers` menerima string `"true"`/`"false"`.

Sisa pekerjaan Fase D yang sudah ada di working tree, **belum di-commit dan belum diverifikasi**: `themes/apa7.css`, `themes/cv.css`, `themes/kontrak.css`. Belum ada entri registri, contoh dokumen, maupun preview. Selama ketiganya belum terdaftar, `node test-numbered-detection.js` gagal dengan `missing registry entry: apa7`; itu keadaan yang diharapkan, bukan regresi. Perlakukan ketiga CSS itu sebagai draf: periksa terhadap spesifikasi tugasnya, jangan dianggap benar.

## Batasan Umum

- Semua path relatif terhadap `markdown-preview/`.
- Tanpa dependensi baru.
- Tes tetap di `test-numbered-detection.js`, tanpa framework.
- Fase B adalah refaktor murni: keluaran PDF semua tema yang ada tidak boleh berubah.
- Semua contoh dokumen memakai nama orang dan lembaga fiktif.
- Commit langsung di `main`, satu commit per tugas. Jangan push.

---

## Fase A: Contoh dokumen per tema

**Masalah:** Semua preview dirender dari satu `previews/sample.md` (makalah penelitian). Preview `surat-dinas` bukan surat, `notulen` bukan notulen, jadi preview tidak memperlihatkan konvensi temanya dan tidak bisa dijadikan templat.

### Tugas A1: `build.cjs` memakai contoh khusus bila ada

- [x] `previews/build.cjs`: untuk tiap tema, pakai `previews/samples/<tema>.md` bila ada, selain itu `previews/sample.md`.
- [x] Verifikasi: tanpa berkas di `samples/`, hasil build identik dengan sebelumnya.

### Tugas A2: Tulis contoh untuk tema yang punya konvensi sendiri

Setiap contoh harus memakai semua konvensi yang disebut di komentar kepala CSS temanya, dan muat dalam 1–2 halaman.

- [x] `surat-dinas.md` — kop (H1), alamat, blok Nomor/Lampiran/Perihal (blockquote pertama), isi, penutup dan penanda tangan di kanan.
- [x] `notulen.md` — agenda, keputusan, daftar tindak lanjut (bullet menjadi kotak centang).
- [x] `memo.md` — ringkasan eksekutif (blockquote pertama), rekomendasi, tabel angka.
- [x] `teknis.md` — SOP dengan langkah bernomor, blok kode, catatan (blockquote menjadi NOTE).
- [x] `proposal.md` — ringkasan dalam kotak, bagian bernomor, tabel anggaran.
- [x] `laporan-tugas.md` — `#` untuk Abstrak dan Daftar Pustaka, `##` untuk BAB, `###`/`####` untuk subbab, tabel dan gambar berketerangan.
- [x] `tugas-kuliah.md` — `#` per BAB, `##`/`###` untuk subbab.
- [x] `naskah.md` — cerita pendek atau esai, dengan pemisah adegan (`---`).
- [x] `artikel.md` dan `zine.md` — esai dengan paragraf pembuka, kutipan tarik, subjudul.
- [x] `tufte.md` — catatan kuliah dengan catatan pinggir (blockquote).
- [x] `catatan-buku.md` — catatan baca dengan kutipan dan daftar poin.
- [x] `academic`, `jurnal`, `paper-jict`, `default`, dan lima tema bawaan md2pdf tetap memakai `sample.md`.

### Tugas A3: Preview dan dokumentasi

- [x] Jalankan `node previews/build.cjs`; periksa lembar kontak semua thumbnail.
- [x] `previews/README.md`: tambah kolom atau baris tautan "templat" ke `samples/<tema>.md` untuk tema yang punya.
- [x] Bila sebuah contoh memperlihatkan cacat tema (mis. penutup surat tidak rata kanan), perbaiki di CSS tema dalam commit terpisah dan sebutkan di laporan.

---

## Fase B: Registri tema

**Masalah:** Info tiap tema tersebar di `MERMAID_THEMES`, `NO_TOC_THEMES`, `TOC_TITLES`, `AUTO_NUMBERED_THEMES`, `THEME_DEFAULTS` (semua di `lib/render-pdf.js`) dan satu kalimat deskripsi panjang di `server.js`. Dua bug sebelumnya (`paper-jict` ber-TOC, kunci ganda `laporan-tugas`) berasal dari daftar-daftar ini tidak sinkron.

### Tugas B1: Satu tabel di `lib/themes.js`

```js
// Satu entri per tema. Kolom yang tidak diisi memakai nilai bawaan.
module.exports = {
  "laporan-tugas": {
    description: "Laporan akademik Indonesia: Times 12pt, spasi 1.5, BAB otomatis, tiap BAB halaman baru.",
    conventions: ["# untuk Abstrak/Daftar Pustaka/Lampiran", "## untuk BAB", "### dan #### untuk subbab"],
    toc: true,                       // bawaan: true
    tocTitle: "Daftar Isi",          // bawaan: judul md2pdf
    mermaid: "neutral",              // bawaan: "default"
    autoNumbered: ["h2:not(.toc-title)::before", "h3::before", "h4::before"],
    defaults: { marginTop: "4cm", marginRight: "3cm", marginBottom: "3cm", marginLeft: "4cm" },
  },
  // ...
};
```

- [x] Buat `lib/themes.js` berisi 16 tema plugin dan 5 tema bawaan md2pdf, nilainya disalin persis dari kelima daftar lama.
- [x] `description` dan `conventions` diambil dari kalimat di `server.js` dan komentar kepala tiap CSS.
- [x] `lib/render-pdf.js`: hapus kelima daftar; baca dari registri lewat `themeKeyOf()`. Tema yang tidak terdaftar (CSS kustom lewat path) memakai nilai bawaan.
- [x] Tes: setiap `themes/*.css` punya entri registri, dan setiap entri non-bawaan punya berkas CSS.
- [x] Verifikasi refaktor: sebelum mengubah apa pun, simpan `pdftotext` semua 21 PDF preview; setelah selesai, bandingkan. Tidak boleh ada selisih.

### Tugas B2: `server.js` membaca registri

- [x] Deskripsi parameter `theme` disusun dari registri (nama + deskripsi singkat), bukan kalimat tetap.
- [x] Kalimat "Defaults to true except for themes ..." di parameter `toc` disusun dari registri.

### Tugas B3: Tool `list_themes`

- [x] Tool baru tanpa parameter. Mengembalikan teks: tiap tema dengan deskripsi, konvensi, dan path templatnya (`previews/samples/<tema>.md`) bila ada.
- [x] `plugin.json`: perbarui deskripsi ("Exposes 4 tools").
- [x] Verifikasi: panggil `dispatchTool("list_themes", {})` dari skrip dan periksa 21 tema muncul.

`list_themes` tidak butuh `source`/`path`; `dispatchTool` sekarang memanggil `resolveSource` sebelum `switch`, jadi pindahkan pemanggilan itu ke dalam tiga cabang yang membutuhkannya.

---

## Fase C: Peringatan struktur dokumen

**Masalah:** Tema formal bergantung pada posisi elemen. Dokumen yang tidak mengikuti pola dirender tanpa error tetapi hasilnya salah, dan pemanggil tidak tahu sebabnya.

**Rancangan:** `checkStructure(themeKey, markdown)` mengembalikan daftar peringatan (string). Peringatan ditambahkan ke teks hasil tool di bawah path PDF. Tidak pernah menggagalkan render. Mulai dengan tiga aturan saja:

- [x] **Penomoran campuran** (semua tema `autoNumbered`): sebagian heading bernomor manual dan sebagian tidak → "penomoran otomatis dimatikan; heading tanpa nomor akan tampil tanpa nomor".
- [x] **Bagian non-bab di level BAB** (`laporan-tugas`): `##` berjudul Abstrak, Kata Pengantar, Daftar Pustaka, atau Lampiran → "pakai `#` supaya tidak dinomori sebagai BAB".
- [x] **Kop tanpa alamat** (`surat-dinas`): H1 tidak langsung diikuti paragraf → "baris setelah judul dipakai sebagai alamat kop".
- [x] Ekspor `checkStructure`; tes satu kasus positif dan satu negatif per aturan.
- [x] `server.js`: tambahkan blok "Peringatan:" ke hasil `markdown_to_pdf` bila daftar tidak kosong.
- [x] Aturan baru hanya ditambah bila ada dokumen nyata yang salah render karenanya.

---

## Fase D: Tema baru

Setiap tema baru berarti: `themes/<nama>.css`, entri registri, `previews/samples/<nama>.md`, preview, dan baris di `previews/README.md`. Tes variabel tema dari rencana sebelumnya otomatis berlaku.

### Tugas D1: `kontrak` — surat perjanjian / surat keputusan

- [x] Serif 12pt, rata kanan-kiri, spasi 1.5. H1 judul di tengah, kapital; paragraf setelahnya nomor dokumen.
- [x] `##` menjadi "Pasal N" otomatis di tengah, di atas judul pasal. Daftar bernomor di dalam pasal tampil sebagai ayat `(1)`, `(2)`.
- [x] `###` untuk kepala bagian tanpa nomor (MENIMBANG, MENGINGAT, MEMUTUSKAN), kapital, di tengah.
- [x] Tabel terakhir dokumen menjadi kolom tanda tangan: tanpa garis, rata tengah, baris tinggi untuk ruang tanda tangan.
- [x] Registri: tanpa TOC, `autoNumbered: ["h2::before"]`.
- [x] Deteksi penomoran manual: tambah `Pasal\s+\d+` ke `MANUAL_HEADING_RE`, dengan tes.
- [x] Margin memakai bawaan. Tidak ada angka pedoman yang dipastikan; jangan ditebak.

### Tugas D2: `apa7` — naskah gaya APA edisi 7

- [x] Times New Roman 12pt, spasi ganda, rata kiri, indentasi paragraf 0,5 inci.
- [x] H1 judul tebal di tengah; paragraf sesudahnya (penulis, afiliasi) di tengah. `##` pertama mulai di halaman baru, sehingga H1 dan baris penulis menjadi halaman judul.
- [x] Level heading: `##` tebal di tengah, `###` tebal rata kiri, `####` tebal miring rata kiri.
- [x] Tabel hanya garis horizontal. Blockquote menjadi kutipan blok menjorok 0,5 inci, tanpa miring.
- [x] Daftar terakhir dokumen menjadi daftar pustaka: tanpa penanda, hanging indent 0,5 inci.
- [x] Registri: tanpa TOC, `defaults: { margin: "2.54cm", pageNumbers: "top-right" }`.

### Tugas D3: `cv` — riwayat hidup

- [x] Sans 10pt, rapat, target 1–2 halaman.
- [x] H1 nama besar; paragraf sesudahnya baris kontak. `##` kepala bagian: kapital kecil dengan garis tipis. `###` jabatan atau gelar; paragraf miring tepat sesudahnya menjadi baris periode/tempat berwarna redup.
- [x] Daftar poin rapat. Tanpa warna latar, supaya aman dicetak.
- [x] Registri: tanpa TOC, `defaults: { margin: "15mm", pageNumbers: false }`.

### Tugas D4: Rilis

- [x] `node previews/build.cjs` → 24 tema `ok`. Periksa semua halaman ketiga tema baru, bukan hanya thumbnail.
- [x] `plugin.json`: "24 themes (19 plugin themes + 5 md2pdf built-ins)". Versi 2.8.0 di `plugin.json` dan `package.json`. Deskripsi di `.claude-plugin/marketplace.json` (akar repo) sengaja tidak menyebut jumlah tema; tidak perlu diubah.

---

## Fase E: Penyelidikan (hasilnya temuan tertulis, bukan kode)

Masing-masing dibatasi setengah hari. Hasilnya ditulis sebagai bagian "Temuan" di akhir berkas ini, disertai rekomendasi lanjut atau tidak.

### E1: Front matter untuk halaman sampul dan blok tanda tangan

Yang sudah diketahui: md2pdf mem-parsing front matter YAML dan membuangnya dari isi. Ia membaca kunci `publish`, `theme`, dan `title` (judul dokumen yang dicetak `{title}` di header/footer). Sejak v2.7.1 plugin sendiri menyisipkan `title:` lewat `withTitle()` di `lib/render-pdf.js`, jadi setiap dokumen yang dirender kini punya front matter.

- [x] Pastikan apakah `theme:` di front matter mengalahkan tema yang diminta lewat tool. Kode md2pdf mengisyaratkan ya. Kalau benar, itu bug bagi plugin ini (dokumen ber-`theme: github` mengabaikan tema yang dipilih) dan perlu ditangani terpisah.
- [x] Tentukan cara plugin membaca kunci lain (judul, penulis, NIM, pembimbing, nomor surat, penanda tangan) tanpa dependensi baru.
- [x] Rancang keluaran: HTML sampul yang disisipkan sebelum isi untuk `laporan-tugas`/`tugas-kuliah`, dan blok tanda tangan untuk `surat-dinas`/`kontrak`.

### E2: Keluaran DOCX

Yang sudah diketahui: `pandoc` pertama di PATH mesin pengembang melaporkan versi 1.12.4.2, yang sangat lama; ada pandoc lain di shim scoop.

- [x] Pastikan pandoc mana yang dipakai plugin dan versinya; tentukan versi minimum.
- [x] Uji `sample.md` → DOCX dengan satu dokumen acuan (`--reference-doc`) untuk gaya laporan Indonesia. Nilai hasilnya pada tabel, rumus, dan Mermaid.
- [x] Putuskan bersama pemilik repo: layak dikerjakan atau tidak. **Keputusan pemilik repo (2026-12-01): tidak dikerjakan; plugin cukup Markdown ke PDF.** Tampilan DOCX tidak akan mengikuti tema CSS; butuh satu dokumen acuan Word per keluarga tema.

---

## Selesai Bila

- [x] `node test-numbered-detection.js` lulus dengan semua kasus baru.
- [x] `node previews/build.cjs` keluar dengan kode 0 untuk 24 tema.
- [x] Fase B tidak mengubah teks PDF satu pun dari 21 tema lama (dilaporkan agen pelaksana Fase B; tidak diperiksa ulang).
- [x] `list_themes` menampilkan 24 tema dengan konvensi dan templatnya.
- [x] Bagian "Temuan" Fase E terisi.

## Di Luar Cakupan

- Implementasi halaman sampul, blok tanda tangan, dan DOCX (menunggu hasil Fase E).
- PNG dan HTML yang mengikuti tema.
- Penggabungan tema yang tumpang tindih (`laporan-tugas`/`tugas-kuliah`, `jurnal`/`paper-jict`): mengubah nama tema memutus pemanggil lama.
- Font yang dibundel untuk macOS/Linux.

---

## Pekerjaan susulan (2026-12-01, v2.9.0)

Dikerjakan atas permintaan pemilik repo setelah Fase D dan E. Semuanya diuji dengan merender, bukan hanya dengan tes.

- **`theme:` di front matter diabaikan** (v2.8.1): lihat Temuan E1 butir 1.
- **Dependensi di folder data plugin.** Titik masuk server MCP adalah `launch.cjs`. Ia memasang dependensi ke `${CLAUDE_PLUGIN_DATA}` dengan `npm ci` saat pertama jalan dan hanya memasang ulang bila `package-lock.json` berubah, jadi pembaruan plugin tidak memasang ulang apa pun. `package-lock.json` kini di-commit. `package.json` tidak lagi memuat `version`, supaya ia dan lockfile tidak berubah tiap rilis; versi hanya ada di `.claude-plugin/plugin.json`.
- **md2pdf milik plugin sendiri yang dipakai.** Pencarian lama (`require.resolve("@amitdevx/md2pdf/package.json")`) selalu gagal karena `exports` md2pdf menyembunyikan `package.json`, sehingga plugin diam-diam bergantung pada md2pdf global. Instalasi global tidak lagi diperlukan.
- **Halaman sampul** untuk `laporan-tugas` dan `tugas-kuliah`: front matter `sampul: true` + `judul` (dan `jenis`, `logo`, `penulis`, `nim`, `pembimbing`, `prodi`, `fakultas`, `institusi`, `kota`, `tahun`) menghasilkan sampul lewat `--cover-page`. Tanpa `sampul: true` tidak ada yang berubah. Front matter dibaca dengan parser `kunci: nilai` satu tingkat, bukan `gray-matter`, karena semua kunci sampul berupa nilai tunggal.
- **`kontrak` + `autoNumberCaptions`**: tabel tanda tangan tidak lagi diberi "Tabel N." (`signatureTable: true` di registri).
- **Diperiksa, tanpa perubahan:** `tugas-kuliah` dengan `toc: false` tidak menghasilkan halaman kosong; tiga tema baru dengan gambar lokal, Mermaid, rumus, dan teks panjang.

Tidak dikerjakan: DOCX (keputusan pemilik repo) dan blok tanda tangan dari front matter (konvensinya sudah ada di isi dokumen).

---

## Temuan Fase E (2026-12-01)

Semua uji dijalankan di mesin pengembang (Windows 11, md2pdf 0.9.11 global, Node 25.5). Tiap butir diberi tanda **[diuji]** bila hasilnya dilihat langsung dari keluaran, atau **[dibaca]** bila hanya disimpulkan dari kode atau ingatan.

### E1: Front matter

**1. `theme:` di front matter mengalahkan tema dari tool. Ya, ini bug.** [diuji]

Dokumen yang sama dirender lewat `renderPdf(..., { theme: "kontrak" })` dengan lima front matter berbeda:

| Front matter | Hasil |
|---|---|
| tanpa `theme` | Times New Roman, "Pasal 1" muncul: tema `kontrak` dipakai |
| `theme: github` | Segoe UI, tanpa "Pasal 1": tema `github` yang dipakai, `kontrak` diabaikan tanpa peringatan |
| `theme: dracula` | Inter/Segoe UI: tema `dracula` yang dipakai |
| `theme: tidak-ada` | render gagal: `Theme Load Error ... Theme not found: tidak-ada` |
| `theme: ../x.css` | diabaikan, `kontrak` dipakai (md2pdf hanya menerima nilai `[a-zA-Z0-9_-]+`) |

Akibatnya: dokumen dari Obsidian atau alat lain yang kebetulan punya kunci `theme` akan salah tema, atau gagal dirender bila nilainya bukan nama tema bawaan md2pdf. Nama tema plugin (`kontrak`, `jurnal`, ...) di front matter juga gagal, karena md2pdf mencarinya di daftar bawaannya sendiri.

**Diperbaiki di v2.8.1** atas permintaan pemilik repo: `withoutFrontMatterTheme()` di `lib/render-pdf.js` membuang baris `theme:` dari salinan yang dirender. Kelima kasus di atas dirender ulang dan semuanya memakai `kontrak`; `title:` buatan penulis tetap dipakai. Batasnya: hanya `theme: nilai` satu baris yang dibuang.

Perbaikan yang disarankan semula: buang baris `theme:` dari front matter salinan markdown sebelum render, di tempat yang sama dengan `withTitle()`. Kalau pemilik repo ingin front matter boleh memilih tema, plugin yang harus membacanya lalu meneruskannya ke `resolveTheme()`, dengan aturan "argumen tool menang".

**2. Membaca kunci lain tanpa dependensi baru.** [diuji]

- md2pdf membuang front matter dari isi dan tidak menolak kunci yang tidak dikenalnya (`author`, `nim` ikut dalam uji di atas tanpa error). Ia tidak menyubstitusi apa pun ke isi: teks `{{author}}` tetap tercetak apa adanya.
- `gray-matter` dan `js-yaml` sudah terpasang sebagai dependensi langsung md2pdf. `createRequire(<folder md2pdf>/package.json)("gray-matter")` berhasil dimuat dari instalasi global dan mem-parsing YAML bersarang (daftar penulis dengan `nama` dan `nim`). `lib/render-pdf.js` sudah menemukan folder md2pdf di `resolveMd2pdfCmd()`, jadi tidak perlu dependensi baru.
- Alternatifnya parser `kunci: nilai` satu tingkat dengan regex (seperti yang sudah dipakai `withTitle()`). Cukup untuk judul, NIM, pembimbing, nomor surat; tidak cukup untuk daftar penulis.

Saran: pakai `gray-matter` milik md2pdf. Risikonya: bergantung pada dependensi transitif; kalau md2pdf berhenti memakainya, pembacaan front matter plugin ikut rusak. Jalur shell (`cmd.exe` tanpa entry JS) tidak punya folder paket yang diketahui, jadi di sana fitur ini harus dimatikan dengan rapi. [dibaca]

**3. Rancangan keluaran.**

Dua mekanisme diuji untuk halaman sampul:

- **HTML mentah di awal dokumen** [diuji]: lolos dari md2pdf, termasuk atribut `class` dan `style` (kelas uji diberi 40pt lewat CSS tema dan terlihat di hasil). Kekurangannya: sampul ikut dinomori sebagai halaman 1, dan `<div class="md2pdf-page-break">` ditambah pemisah halaman bawaan tema (`laporan-tugas` memulai H1 di halaman baru) menghasilkan satu halaman kosong.
- **Opsi `--cover-page <berkas.md>` milik md2pdf** [diuji, satu kasus, lewat CLI langsung]: sampul dirender dengan tema yang sama, **tanpa nomor halaman**, dan penomoran isi mulai dari 1. Tidak ada halaman kosong.

Saran rancangan:

- **Sampul (`laporan-tugas`, `tugas-kuliah`)**: plugin membaca front matter (`judul`, `penulis`, `nim`, `pembimbing`, `prodi`, `institusi`, `tahun`), menulis markdown sampul sementara, dan meneruskannya lewat `--cover-page`. Tema menata sampul dengan kelas sendiri (mis. `.sampul`). Tanpa kunci-kunci itu, tidak ada sampul dan perilaku lama tidak berubah.
- **Blok tanda tangan (`surat-dinas`, `kontrak`)**: jangan dibuat dari front matter. Kedua tema sudah punya konvensi di isi dokumen (blockquote penutup di `surat-dinas`, tabel terakhir di `kontrak`), dan penulis tetap melihat apa yang akan tercetak. Front matter hanya akan menjadi cara kedua untuk hal yang sama.

Belum diuji: `--cover-page` bersama `--toc`, `--toc-page-break`, `--outline`, margin per tema, dan `sourceDir` (gambar logo di sampul); tampilan sampul yang ditata sungguhan.

**Rekomendasi E1: lanjut, dalam dua langkah.** Pertama perbaiki bug `theme:` (kecil, berdiri sendiri, layak dirilis sebagai 2.8.1). Kedua, sampul lewat `--cover-page` untuk dua tema laporan. Blok tanda tangan dari front matter: tidak dikerjakan.

### E2: Keluaran DOCX

**1. Pandoc yang dipakai.** [diuji]

Di mesin ini ada tiga pandoc, dan yang dipakai bergantung pada siapa yang memanggil:

| Pemanggil | Yang jalan | Versi |
|---|---|---|
| Git Bash, `pandoc` | skrip shim npm `pandoc-bin` di `nvm/nodejs/pandoc` | 1.12.4.2 |
| Node `execFile("pandoc")`, yaitu plugin ini | `nvm/nodejs/pandoc.exe` | **3.6.4** |
| `scoop/shims/pandoc.exe` | scoop | 3.10 |

Plugin memanggil `process.env.PANDOC_PATH || "pandoc"` dan `.mcp.json` menyetel `PANDOC_PATH=pandoc`, jadi plugin memakai 3.6.4, bukan 1.12 yang terlihat di shell. Versi 1.12 hanya menyesatkan saat menguji dari Git Bash.

Versi minimum: opsi `--reference-doc` ada sejak pandoc 2.0 (sebelumnya `--reference-docx`) [dibaca, dari ingatan; tidak dicek ke catatan rilis]. Shim 1.12.4.2 ternyata menerima `--reference-doc` dan menghasilkan berkas DOCX [diuji, isinya tidak diperiksa]. Saran: syaratkan pandoc 3.x dan laporkan versi yang ditemukan saat gagal, daripada mendukung 2.x yang tidak pernah diuji.

**2. Uji `sample.md` → DOCX.** [diuji dengan pandoc 3.6.4]

Dokumen acuan dibuat dari `reference.docx` bawaan pandoc dengan menyunting `word/styles.xml`: semua font menjadi Times New Roman, ukuran dasar 12pt, gaya Body Text spasi 1.5 dan rata kanan-kiri, warna heading hitam. Hasilnya dibuka di Word, diekspor ke PDF, dan dilihat sebagai gambar (2 halaman).

| Unsur | Hasil |
|---|---|
| Gaya dari dokumen acuan | Terpakai: Times New Roman, spasi 1.5, rata kanan-kiri |
| Tabel | Menjadi tabel Word asli (1 tabel), bisa disunting. Tampil dengan gaya tabel bawaan pandoc: tanpa garis tepi, lebar mengikuti isi, bukan selebar halaman |
| Rumus | Tiga rumus sebaris menjadi persamaan Word asli (OMML, Cambria Math), bisa disunting. `sample.md` tidak punya rumus blok, jadi itu belum teruji |
| Mermaid | **Tidak dirender.** Sumbernya tercetak sebagai teks kode (`graph LR ...`) |
| Blok kode | Tersorot warna, gaya Source Code |
| Blockquote, daftar bernomor | Benar (gaya Block Text, penomoran Word) |
| Heading | Gaya Heading 1–3 Word, tetapi tanpa penomoran BAB/1.1 dan dengan ukuran bawaan pandoc |

Yang tidak ikut sama sekali, karena berasal dari CSS tema atau opsi md2pdf: penomoran otomatis heading, margin 4/3/3/4 cm, daftar isi, nomor halaman, keterangan Gambar/Tabel otomatis, dan semua konvensi posisi (kop surat, kolom tanda tangan, halaman judul). Margin, nomor halaman, dan penomoran heading bisa dibawa oleh dokumen acuan [dibaca; tidak diuji]. Gambar tidak teruji karena `sample.md` tidak memuat gambar.

**3. Keputusan: DOCX tidak dikerjakan** (pemilik repo, 2026-12-01: cukup Markdown ke PDF). Catatan di bawah disimpan sebagai alasan bila pertanyaannya muncul lagi.

DOCX dari pandoc layak sebagai "draf yang bisa disunting di Word", bukan sebagai padanan tema. Biaya yang terlihat dari uji ini:

- Satu dokumen acuan Word per keluarga tema, dibuat dan dirawat dengan tangan (penomoran BAB dan margin harus disetel di Word, bukan di CSS).
- Mermaid butuh jalur pra-render ke gambar. md2pdf hanya merendernya di dalam PDF, jadi ini pekerjaan baru yang terbesar.
- Kunci kata `docx` sudah ada di `plugin.json`, tetapi plugin belum punya tool DOCX.

**Rekomendasi E2: jangan dikerjakan sekarang.** Kerjakan hanya bila ada kebutuhan nyata menyunting hasil di Word (mis. dosen meminta berkas `.docx`). Kalau jadi dikerjakan, mulai dari lingkup terkecil: satu tool `markdown_to_docx`, satu dokumen acuan untuk laporan Indonesia, Mermaid dibiarkan sebagai kode dengan peringatan di hasil tool, dan tanpa janji bahwa tampilannya mengikuti tema.
