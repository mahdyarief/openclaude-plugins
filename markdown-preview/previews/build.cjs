// Regenerate theme previews: node previews/build.cjs
// Renders sample.md with every theme to previews/<theme>.pdf, plus a thumbnail
// (<theme>.png) made from a second render without a TOC when poppler's
// pdftoppm is on PATH.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

process.env.HEADLESS_MODE = "1";
const { renderPdf } = require("../lib/render-pdf.js");

const DIR = __dirname;
const pluginThemes = fs
  .readdirSync(path.join(DIR, "..", "themes"))
  .filter((f) => f.endsWith(".css"))
  .map((f) => f.slice(0, -4));
const builtinThemes = ["github", "obsidian-light", "obsidian-dark", "dracula", "nord"];
const themes = [...pluginThemes, ...builtinThemes];

// A theme with its own convention gets a dedicated sample; everything else
// keeps the shared research-paper sample.
function sampleFor(theme) {
  const own = path.join(DIR, "samples", `${theme}.md`);
  return fs.existsSync(own) ? own : path.join(DIR, "sample.md");
}

function hasPdftoppm() {
  try {
    execFileSync("pdftoppm", ["-v"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

(async () => {
  const thumbs = hasPdftoppm();
  let failed = 0;
  for (const theme of themes) {
    const md = fs.readFileSync(sampleFor(theme), "utf8");
    const pdf = path.join(DIR, `${theme}.pdf`);
    const thumbPdf = path.join(os.tmpdir(), `md-preview-thumb-${process.pid}-${theme}.pdf`);
    try {
      await renderPdf(md, pdf, { theme });
      if (thumbs) {
        // Page 1 of a TOC document is mostly the table of contents, so the
        // thumbnail comes from a TOC-free render.
        await renderPdf(md, thumbPdf, { theme, toc: false });
        execFileSync("pdftoppm", ["-png", "-r", "50", "-f", "1", "-l", "1", "-singlefile", thumbPdf, path.join(DIR, theme)]);
      }
      console.log(`ok    ${theme}`);
    } catch (e) {
      failed++;
      console.error(`fail  ${theme}: ${e.message}`);
    } finally {
      fs.rmSync(thumbPdf, { force: true });
    }
  }
  if (!thumbs) console.warn("pdftoppm not found: thumbnails skipped");
  process.exit(failed ? 1 : 0);
})();
