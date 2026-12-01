// Single source of truth for theme behaviour. Columns left out use the
// defaults in lib/render-pdf.js: TOC on, md2pdf's TOC title, the "default"
// Mermaid theme, no automatic numbering, no page defaults.
//
// autoNumbered lists the theme's own ::before selectors; when the document
// already numbers its headings, those selectors are neutralised.
// defaults are page options the theme needs but CSS cannot express.
// cover: front matter `sampul: true` adds a cover page (see coverHtml in lib/render-pdf.js).
// signatureTable: the last table is signature columns, so automatic captions skip it.

const ID_REPORT_MARGINS = {
  marginTop: "4cm",
  marginRight: "3cm",
  marginBottom: "3cm",
  marginLeft: "4cm",
};

const THEMES = {
  academic: {
    description: "thesis or report in Palatino, small-caps headings, booktabs tables",
    conventions: ["# judul monograf", "## bab small-caps", "paragraf pertama memakai drop cap"],
    mermaid: "neutral",
    tocTitle: "Contents",
  },
  apa7: {
    description: "APA 7th edition manuscript: Times New Roman 12pt, double-spaced, title page, hanging-indent references",
    conventions: ["H1 judul; paragraf setelahnya penulis dan afiliasi (satu baris tiap butir)", "## pertama mulai di halaman baru", "## tebal di tengah, ### tebal kiri, #### tebal miring", "blockquote menjadi kutipan blok", "daftar terakhir menjadi daftar pustaka"],
    toc: false,
    mermaid: "neutral",
    defaults: { margin: "2.54cm", pageNumbers: "top-right" },
  },
  artikel: {
    description: "magazine long-form essay",
    conventions: ["paragraf setelah H1 adalah standfirst", "blockquote menjadi kutipan tarik", "H2 tampil sebagai kicker kapital"],
    toc: false,
    mermaid: "base",
  },
  "catatan-buku": {
    description: "reading notes in a notebook style",
    conventions: ["blockquote menjadi panel kutipan", "H2 bergaris atas"],
    mermaid: "neutral",
    tocTitle: "Daftar Isi",
  },
  cv: {
    description: "compact resume: sans 10pt, small-caps section heads, 1-2 pages, print-safe",
    conventions: ["H1 nama, paragraf setelahnya baris kontak", "## kepala bagian", "### jabatan atau gelar", "paragraf miring tepat setelah ### menjadi baris periode/tempat"],
    toc: false,
    mermaid: "neutral",
    defaults: { margin: "15mm", pageNumbers: false },
  },
  default: {
    description: "clean general-purpose documentation",
    conventions: ["Markdown umum", "daftar isi aktif"],
    mermaid: "default",
  },
  jurnal: {
    description: "two-column journal or conference paper",
    conventions: ["dua kolom", "H2/H3 bernomor I., A. otomatis", "tulis heading tanpa nomor manual"],
    toc: false,
    mermaid: "neutral",
    autoNumbered: ["h2:not(.toc-title)::before", "h3::before"],
  },
  kontrak: {
    description: "Indonesian agreement or decree: Times 12pt, spasi 1.5, Pasal otomatis, kolom tanda tangan",
    conventions: ["H1 judul, paragraf setelahnya nomor dokumen", "## menjadi Pasal N otomatis; tulis judul pasal tanpa nomor", "daftar bernomor menjadi ayat (1), (2)", "### kepala bagian tanpa nomor (MENIMBANG, MEMUTUSKAN)", "tabel terakhir menjadi kolom tanda tangan"],
    toc: false,
    mermaid: "neutral",
    autoNumbered: ["h2::before"],
    signatureTable: true,
  },
  "laporan-tugas": {
    description: "Indonesian academic report: Times 12pt, spasi 1.5, BAB otomatis, tiap BAB halaman baru",
    conventions: ["# untuk Abstrak/Daftar Pustaka/Lampiran", "## untuk BAB", "### dan #### untuk subbab", "front matter `sampul: true` dengan judul, penulis, nim, dst. membuat halaman sampul"],
    cover: true,
    mermaid: "neutral",
    tocTitle: "Daftar Isi",
    autoNumbered: ["h2:not(.toc-title)::before", "h3::before", "h4::before"],
    defaults: { ...ID_REPORT_MARGINS },
  },
  memo: {
    description: "executive briefing with a summary panel",
    conventions: ["blockquote pertama menjadi ringkasan eksekutif", "angka tabel tabular"],
    toc: false,
    mermaid: "base",
  },
  naskah: {
    description: "plain Courier double-spaced submission manuscript",
    conventions: ["H1 judul, baris berikutnya byline", "--- menjadi pemisah adegan"],
    toc: false,
    mermaid: "neutral",
  },
  notulen: {
    description: "compact meeting minutes",
    conventions: ["bullet menjadi kotak keputusan", "tabel tindak lanjut"],
    toc: false,
    mermaid: "neutral",
  },
  "paper-jict": {
    description: "Indonesian journal paper: two-column 10pt, numbered sections, full-width tables",
    conventions: ["dua kolom", "abstrak merentang kedua kolom", "tulis heading tanpa nomor manual"],
    toc: false,
    mermaid: "neutral",
    tocTitle: "Daftar Isi",
    autoNumbered: ["h2:not(.toc-title)::before", "h3::before"],
  },
  proposal: {
    description: "research or grant proposal with a boxed summary",
    conventions: ["blockquote pertama menjadi ringkasan berkotak", "## bernomor otomatis"],
    mermaid: "base",
    tocTitle: "Daftar Isi",
    autoNumbered: ["h2:not(.toc-title)::before", "h3::before"],
  },
  "surat-dinas": {
    description: "Indonesian official letter: H1 is the letterhead",
    conventions: ["H1 menjadi kop surat", "baris setelah H1 menjadi alamat", "blockquote pertama berisi Nomor/Lampiran/Perihal", "blockquote setelah isi menjadi blok tanda tangan"],
    toc: false,
    mermaid: "neutral",
    defaults: { pageNumbers: false },
  },
  teknis: {
    description: "technical documentation and SOP",
    conventions: ["##/### bernomor otomatis", "blockquote menjadi NOTE"],
    mermaid: "default",
    tocTitle: "Contents",
    autoNumbered: ["h2:not(.toc-title)::before", "h3::before"],
  },
  tufte: {
    description: "lecture notes with blockquotes as margin sidenotes",
    conventions: ["blockquote menjadi catatan pinggir"],
    toc: false,
    mermaid: "neutral",
  },
  "tugas-kuliah": {
    description: "Indonesian campus report: Times 12pt, spasi 1.5, BAB I / 1.1 otomatis",
    conventions: ["# per BAB", "## dan ### untuk subbab", "tulis heading tanpa nomor manual", "front matter `sampul: true` dengan judul, penulis, nim, dst. membuat halaman sampul"],
    cover: true,
    mermaid: "neutral",
    tocTitle: "Daftar Isi",
    autoNumbered: ["h1::before", "h2:not(.toc-title)::before", "h3::before"],
    defaults: { ...ID_REPORT_MARGINS, tocPageBreak: true },
  },
  zine: {
    description: "brutalist essay or opinion piece",
    conventions: ["H1 besar", "blockquote pertama menjadi kotak tesis", "H2 tampil sebagai slab hitam"],
    toc: false,
    mermaid: "neutral",
  },

  // md2pdf built-in themes: no plugin CSS file, no plugin-specific conventions.
  github: { builtin: true, description: "md2pdf built-in, GitHub documentation style", conventions: [], mermaid: "base" },
  "obsidian-light": { builtin: true, description: "md2pdf built-in, light note-taking style", conventions: [], mermaid: "default" },
  "obsidian-dark": { builtin: true, description: "md2pdf built-in, dark note-taking style (white page in print)", conventions: [], mermaid: "dark" },
  dracula: { builtin: true, description: "md2pdf built-in, Dracula palette (white page in print)", conventions: [], mermaid: "dark" },
  nord: { builtin: true, description: "md2pdf built-in, Nord palette", conventions: [], mermaid: "neutral" },
};

module.exports = THEMES;
