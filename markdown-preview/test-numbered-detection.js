// Regression test for renderer helpers in lib/render-pdf.js.
// Run: node test-numbered-detection.js
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const {
  hasManualHeadingNumbers,
  applyThemeDefaults,
  themeKeyOf,
  autoNumberCaptions,
  assertShellSafe,
} = require("./lib/render-pdf.js");

const numbered = [
  "## 1. Tesis ini tentang apa",
  "## 1.2 Latar Belakang",
  "### 1.2.1 Sub Pertama",
  "## I. Pendahuluan",
  "## BAB I PENDAHULUAN",
  "## 1) Tujuan",
  "#### 2.3.4 Metode",
  "## Bab 1 Pendahuluan",
  "## A. Latar Belakang",
  "## 1 Pendahuluan\n## 2 Metode",
  "## Pasal 1",
  "## Pasal 12 Ketentuan Penutup",
  "## PASAL 3\n## PASAL 4",
];

const unnumbered = [
  "## Latar Belakang",
  "## Tujuan Penelitian",
  "## 2026 Outlook",
  "## 3D Printing",
  "## 4.5 juta pengguna", // bare number without punctuation after digits
  "## BAB tentang metode",
  "## Pasal tentang sanksi",
  "## Pasal-Pasal Peralihan",
  "## 5 Alasan Memakai AI", // a single bare number is not enough
];

let failed = 0;
for (const h of numbered) {
  if (!hasManualHeadingNumbers(h)) {
    console.log(`FAIL  expected numbered:   ${h}`);
    failed++;
  }
}
for (const h of unnumbered) {
  if (hasManualHeadingNumbers(h)) {
    console.log(`FAIL  expected unnumbered: ${h}`);
    failed++;
  }
}

if (failed === 0) {
  console.log(`PASS  ${numbered.length + unnumbered.length} heading cases`);
}

// Theme keys: bare name, .css name and a path all map to the same entry.
for (const [input, expected] of [
  ["jurnal", "jurnal"],
  ["jurnal.css", "jurnal"],
  ["D:/x/themes/jurnal.css", "jurnal"],
  ["/x/themes/tugas-kuliah.CSS", "tugas-kuliah"],
]) {
  assert.strictEqual(themeKeyOf(input), expected, `themeKeyOf(${input})`);
}
console.log("PASS  theme keys");

// Theme page defaults: applied unless the caller set any margin of their own.
{
  assert.strictEqual(applyThemeDefaults("laporan-tugas", { margin: undefined }).marginLeft, "4cm");
  assert.strictEqual(applyThemeDefaults("laporan-tugas", { margin: "2cm" }).marginLeft, undefined);
  assert.strictEqual(applyThemeDefaults("tugas-kuliah", { marginTop: "1cm" }).tocPageBreak, true);
  assert.strictEqual(applyThemeDefaults("tugas-kuliah", { marginTop: "1cm" }).marginLeft, undefined);
  assert.deepStrictEqual(applyThemeDefaults("memo", { toc: true }), { toc: true });
  console.log("PASS  theme defaults");
}

// Registry: one entry per theme, and every plugin theme has a CSS file.
{
  const THEMES = require("./lib/themes.js");
  const cssFiles = fs
    .readdirSync(path.join(__dirname, "themes"))
    .filter((f) => f.endsWith(".css"))
    .map((f) => f.slice(0, -4));
  for (const name of cssFiles) assert.ok(THEMES[name], `missing registry entry: ${name}`);
  for (const name of Object.keys(THEMES)) {
    if (THEMES[name].builtin) continue;
    assert.ok(cssFiles.includes(name), `registry entry without CSS: ${name}`);
  }
  console.log("PASS  theme registry");
}

// list_themes: one entry per registry theme, with its template path.
{
  const { listThemes } = require("./lib/theme-list.js");
  const THEMES = require("./lib/themes.js");
  const text = listThemes();
  for (const name of Object.keys(THEMES)) {
    assert.ok(text.includes(`\n${name} — `), `list_themes missing: ${name}`);
  }
  assert.ok(text.includes("previews/samples/surat-dinas.md"));
  assert.ok(text.includes("previews/sample.md"));
  console.log(`PASS  list_themes (${Object.keys(THEMES).length} themes)`);
}

// Structure warnings: one positive and one negative case per rule.
{
  const { checkStructure } = require("./lib/render-pdf.js");

  // Mixed manual/automatic numbering in an auto-numbered theme.
  assert.ok(
    checkStructure("laporan-tugas", "## 1. Pendahuluan\n\n## Metode\n").some((w) => w.includes("Penomoran campuran")),
    "mixed numbering should warn"
  );
  assert.deepStrictEqual(checkStructure("laporan-tugas", "## Pendahuluan\n\n## Metode\n"), []);

  // Front matter sitting at chapter level.
  assert.ok(
    checkStructure("laporan-tugas", "## Abstrak\n").some((w) => w.includes("Pakai `#`")),
    "Abstrak at ## should warn"
  );
  assert.deepStrictEqual(checkStructure("laporan-tugas", "# Abstrak\n"), []);

  // Letterhead without an address paragraph.
  assert.ok(
    checkStructure("surat-dinas", "# Kop Surat\n\n> Nomor 1\n").some((w) => w.includes("alamat kop")),
    "missing address should warn"
  );
  assert.deepStrictEqual(checkStructure("surat-dinas", "# Kop Surat\n\nJalan Merdeka 17\n"), []);
  console.log("PASS  structure warnings");
}

// Page numbers: surat-dinas defaults to off, an explicit true wins.
{
  assert.strictEqual(applyThemeDefaults("surat-dinas", {}).pageNumbers, false);
  assert.strictEqual(applyThemeDefaults("surat-dinas", { pageNumbers: true }).pageNumbers, true);
  assert.strictEqual(applyThemeDefaults("memo", {}).pageNumbers, undefined);
  console.log("PASS  page number defaults");
}

// Captions: figures below the image, tables above, already-numbered untouched.
{
  const img = "![Diagram](diagram.png)";
  assert.strictEqual(autoNumberCaptions(img), `${img}  \nGambar 1.`);
  assert.strictEqual(autoNumberCaptions(`${img}\nteks`), `${img}  \nGambar 1.\n\nteks`);
  // Fenced code is left alone, and its "# 1." comments are not headings.
  const fenced = "```md\n![x](y.png)\n| A |\n|---|\n```";
  assert.strictEqual(autoNumberCaptions(fenced), fenced);
  assert.strictEqual(
    hasManualHeadingNumbers("## Persiapan\n\n```bash\n# 1. pasang\n# 2. jalankan\n```\n"),
    false
  );
  assert.strictEqual(
    autoNumberCaptions(`${img}\n\nGambar 1. Diagram alur`),
    `${img}\n\nGambar 1. Diagram alur`
  );
  assert.strictEqual(
    autoNumberCaptions(`Gambar 1. Diagram alur\n${img}`),
    `Gambar 1. Diagram alur\n${img}`
  );
  const table = "| A | B |\n|---|---|\n| 1 | 2 |";
  assert.strictEqual(
    autoNumberCaptions(table),
    `Tabel 1.\n${table}`
  );
  // Signature-table themes: every table but the last is captioned.
  assert.strictEqual(
    autoNumberCaptions(`${table}\n\nteks\n\n${table}`, { skipLastTable: true }),
    `Tabel 1.\n${table}\n\nteks\n\n${table}`
  );
  assert.strictEqual(autoNumberCaptions(table, { skipLastTable: true }), table);
  console.log("PASS  caption placement");
}

// Shell fallback only accepts arguments cmd.exe would not reinterpret.
{
  assert.throws(() => assertShellSafe(["<b>x</b>"]), /Windows shell/);
  assert.throws(() => assertShellSafe(["a&b"]), /Windows shell/);
  assert.doesNotThrow(() => assertShellSafe(["20mm"]));
  console.log("PASS  shell safety");
}

// Theme CSS may only declare variables md2pdf actually reads; unknown names
// are ignored silently, so a typo would leave the theme looking default.
{
  // shortcut: daftar disalin dari md2pdf 0.9.x, perbarui saat md2pdf naik versi mayor
  const allowed = new Set([
    "font-family-body",
    "font-family-heading",
    "font-family-mono",
    "font-size",
    "line-height",
    "color-bg",
    "color-text",
    "color-heading",
    "color-link",
    "color-link-visited",
    "color-code-bg",
    "color-code-text",
    "color-border",
    "color-blockquote-border",
    "color-hr",
    "color-text-muted",
    "color-tag-bg",
    "color-tag-text",
    "accent-color",
    "accent-text",
    "margin-top",
    "margin-bottom",
    "margin-left",
    "margin-right",
    "code-border-radius",
    "callout-border-radius",
    "blockquote-border-width",
    "table-header-bg",
    "table-stripe-bg",
  ].map((name) => `--md2pdf-${name}`));

  const themesDir = path.join(__dirname, "themes");
  const unknown = [];
  let declared = 0;
  for (const file of fs.readdirSync(themesDir).filter((f) => f.endsWith(".css"))) {
    const css = fs.readFileSync(path.join(themesDir, file), "utf8");
    for (const match of css.matchAll(/(--md2pdf-[a-z0-9-]+)\s*:/g)) {
      declared++;
      if (!allowed.has(match[1])) unknown.push(`${file}: ${match[1]}`);
    }
  }
  assert.deepStrictEqual(unknown, [], `unknown theme variables:\n${unknown.join("\n")}`);
  console.log(`PASS  theme variables (${declared} declarations)`);
}

// Title for {title}: first H1 unless the author set one in front matter.
{
  const { withTitle } = require("./lib/render-pdf.js");
  assert.strictEqual(withTitle("# Uji: A & B\n"), '---\ntitle: "Uji: A & B"\n---\n\n# Uji: A & B\n');
  assert.strictEqual(withTitle("---\ntheme: x\n---\n# J\n"), '---\ntitle: "J"\ntheme: x\n---\n# J\n');
  assert.strictEqual(withTitle("---\ntitle: T\n---\n# J\n"), "---\ntitle: T\n---\n# J\n");
  // A comment inside a code fence is not a title.
  const fenced = "teks\n\n```\n# komentar\n```\n";
  assert.strictEqual(withTitle(fenced), fenced);
  console.log("PASS  document title");
}

// Front-matter `theme:` must not override the theme chosen through the tool.
{
  const { withoutFrontMatterTheme } = require("./lib/render-pdf.js");
  assert.strictEqual(
    withoutFrontMatterTheme("---\ntitle: T\ntheme: github\nauthor: Budi\n---\n# J\n"),
    "---\ntitle: T\nauthor: Budi\n---\n# J\n"
  );
  // Nothing left in the block: drop it, or "---\n---" prints as two rules.
  assert.strictEqual(withoutFrontMatterTheme("---\ntheme: github\n---\n# J\n"), "# J\n");
  assert.strictEqual(withoutFrontMatterTheme("---\r\ntheme: x\r\ntitle: T\r\n---\r\n# J\r\n"), "---\ntitle: T\n---\n# J\r\n");
  // Untouched: no front matter, no theme key, a nested key, body text.
  for (const same of [
    "# J\n\ntheme: github\n",
    "---\ntitle: T\n---\n# J\n",
    "---\nmermaid:\n  theme: dark\n---\n# J\n",
    "---\ntitle: T\n---\n\ntheme: github\n",
  ]) {
    assert.strictEqual(withoutFrontMatterTheme(same), same);
  }
  console.log("PASS  front-matter theme");
}

// Cover page: only on request, only with a title, values escaped.
{
  const { frontMatterValues, coverHtml, checkStructure } = require("./lib/render-pdf.js");
  const doc = '---\nsampul: true\njudul: "Uji <A> & B"\npenulis: Budi; Siti\nnim: 123\ntahun: 2026\n---\n# Isi\n';
  const values = frontMatterValues(doc);
  assert.deepStrictEqual(values, { sampul: "true", judul: "Uji <A> & B", penulis: "Budi; Siti", nim: "123", tahun: "2026" });
  assert.deepStrictEqual(frontMatterValues("# Tanpa front matter\n\njudul: x\n"), {});
  const html = coverHtml(values);
  assert.ok(html.includes('<p class="sampul-judul">Uji &lt;A&gt; &amp; B</p>'), html);
  assert.ok(html.includes("<strong>Budi<br>Siti</strong><br>NIM 123"), html);
  assert.ok(html.includes('<p class="sampul-lembaga">2026</p>'), html);
  assert.ok(!html.includes("sampul-logo") && !html.includes("sampul-pembimbing"), html);
  assert.strictEqual(coverHtml({ judul: "Tanpa permintaan" }), null);
  assert.strictEqual(coverHtml({ sampul: "true" }), null);

  assert.deepStrictEqual(checkStructure("laporan-tugas", doc), []);
  assert.ok(checkStructure("laporan-tugas", "---\nsampul: true\n---\n# Isi\n").some((w) => w.includes("butuh kunci `judul`")));
  assert.ok(checkStructure("memo", doc).some((w) => w.includes("tidak punya halaman sampul")));
  console.log("PASS  cover page");
}

process.exit(failed === 0 ? 0 : 1);

