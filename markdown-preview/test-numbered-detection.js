// Regression test for renderer helpers in lib/render-pdf.js.
// Run: node test-numbered-detection.js
const assert = require("node:assert");
const {
  hasManualHeadingNumbers,
  applyThemeDefaults,
  themeKeyOf,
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
];

const unnumbered = [
  "## Latar Belakang",
  "## Tujuan Penelitian",
  "## 2026 Outlook",
  "## 3D Printing",
  "## 4.5 juta pengguna", // bare number without punctuation after digits
  "## BAB tentang metode",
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

// Shell fallback only accepts arguments cmd.exe would not reinterpret.
{
  assert.throws(() => assertShellSafe(["<b>x</b>"]), /Windows shell/);
  assert.throws(() => assertShellSafe(["a&b"]), /Windows shell/);
  assert.doesNotThrow(() => assertShellSafe(["20mm"]));
  console.log("PASS  shell safety");
}

process.exit(failed === 0 ? 0 : 1);
