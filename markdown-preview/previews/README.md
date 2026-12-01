# Theme Previews

Each theme is rendered from [`sample.md`](sample.md), or from its own file in [`samples/`](samples/) when the theme has a convention of its own. Click a thumbnail for the full PDF.

## Plugin themes

| | | |
|---|---|---|
| [![academic](academic.png)](academic.pdf)<br>**academic** — thesis / report | [![jurnal](jurnal.png)](jurnal.pdf)<br>**jurnal** — two-column paper | [![tugas-kuliah](tugas-kuliah.png)](tugas-kuliah.pdf)<br>**tugas-kuliah** — laporan kampus |
| [![artikel](artikel.png)](artikel.pdf)<br>**artikel** — magazine long-form | [![catatan-buku](catatan-buku.png)](catatan-buku.pdf)<br>**catatan-buku** — notes | [![default](default.png)](default.pdf)<br>**default** |
| [![tufte](tufte.png)](tufte.pdf)<br>**tufte** — lecture notes, sidenotes | [![proposal](proposal.png)](proposal.pdf)<br>**proposal** — research / grant | [![naskah](naskah.png)](naskah.pdf)<br>**naskah** — submission manuscript |
| [![surat-dinas](surat-dinas.png)](surat-dinas.pdf)<br>**surat-dinas** — official letter | [![memo](memo.png)](memo.pdf)<br>**memo** — executive briefing | [![teknis](teknis.png)](teknis.pdf)<br>**teknis** — technical docs / SOP |
| [![notulen](notulen.png)](notulen.pdf)<br>**notulen** — meeting minutes | [![zine](zine.png)](zine.pdf)<br>**zine** — brutalist essay | [![paper-jict](paper-jict.png)](paper-jict.pdf)<br>**paper-jict** — Indonesian journal paper (two-column) |
| [![laporan-tugas](laporan-tugas.png)](laporan-tugas.pdf)<br>**laporan-tugas** — Indonesian report (BAB, 1.5 spacing) | [![kontrak](kontrak.png)](kontrak.pdf)<br>**kontrak** — agreement / decree (Pasal, signature columns) | [![apa7](apa7.png)](apa7.pdf)<br>**apa7** — APA 7 manuscript (double-spaced, title page) |
| [![cv](cv.png)](cv.pdf)<br>**cv** — compact resume | | |

## md2pdf built-in themes

| | | |
|---|---|---|
| [![github](github.png)](github.pdf)<br>**github** | [![obsidian-light](obsidian-light.png)](obsidian-light.pdf)<br>**obsidian-light** | [![obsidian-dark](obsidian-dark.png)](obsidian-dark.pdf)<br>**obsidian-dark** |
| [![dracula](dracula.png)](dracula.pdf)<br>**dracula** | [![nord](nord.png)](nord.pdf)<br>**nord** | |

The built-in "dark" themes use a white page in print by design; only accents change.

## Templates per theme

Samples double as ready-to-use templates:

- [surat-dinas](samples/surat-dinas.md) — official letter
- [notulen](samples/notulen.md) — meeting minutes
- [memo](samples/memo.md) — executive briefing
- [teknis](samples/teknis.md) — SOP / technical note
- [proposal](samples/proposal.md) — grant proposal
- [laporan-tugas](samples/laporan-tugas.md) — Indonesian academic report
- [tugas-kuliah](samples/tugas-kuliah.md) — Indonesian campus report
- [naskah](samples/naskah.md) — short-story manuscript
- [artikel](samples/artikel.md) — magazine long-form
- [zine](samples/zine.md) — opinion essay
- [tufte](samples/tufte.md) — lecture notes with sidenotes
- [catatan-buku](samples/catatan-buku.md) — reading notes
- [kontrak](samples/kontrak.md) — cooperation agreement with signature columns
- [apa7](samples/apa7.md) — APA 7 student paper
- [cv](samples/cv.md) — one-page resume

## Cover page

`laporan-tugas` and `tugas-kuliah` add a cover page when the front matter asks for one. Only `sampul` and `judul` are required; a `;` inside a value starts a new line.

```yaml
---
sampul: true
judul: Judul Laporan
jenis: Laporan Praktik Kerja Lapangan
logo: logo.png            # relative to the document
penulis: Nama Satu; Nama Dua
nim: 2026010147
pembimbing: Dr. Nama Pembimbing
prodi: Program Studi
fakultas: Fakultas
institusi: Universitas
kota: Kota
tahun: 2026
---
```

The cover is unnumbered and the body starts at page 1. A logo only loads when the document is passed as a file path.

## Regenerate

```bash
node previews/build.cjs
```

Thumbnails need poppler's `pdftoppm` on `PATH`; without it only PDFs are rebuilt.
