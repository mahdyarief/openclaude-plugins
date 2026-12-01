const { writeFile, mkdtemp, readFile, rm } = require("node:fs/promises");
const { execFile } = require("node:child_process");
const { tmpdir } = require("node:os");
const { join, basename } = require("node:path");

const { existsSync, readdirSync, statSync } = require("node:fs");
const { createRequire } = require("node:module");
const path = require("node:path");

const PLUGIN_ROOT = path.resolve(__dirname, "..");
const THEMES_DIR = path.join(PLUGIN_ROOT, "themes");

// md2pdf / playwright-core reads MD2PDF_BROWSER as the executablePath of the
// Chromium it launches. We point it at Playwright's bundled
// chrome-headless-shell.exe so the PDF is rendered with no browser window
// visible (no blinking/headed window). Set HEADLESS_MODE=1 or HEADLESS_ON=1
// to force headless rendering.
const HEADLESS_SHELL = path.join(PLUGIN_ROOT, "node_modules", ".bin", "chrome-headless-shell.exe");

// Resolve the md2pdf CLI entry. On Windows the npm shim is a .cmd batch file
// that can only be run through cmd.exe, which interprets & | < > ^ inside
// arguments. Prefer running the ESM entry directly with node, which needs no
// shell on any platform. The shim is only a last resort, and then arguments
// are checked by assertShellSafe.
//
// Order:
//   1. MD2PDF_PATH pointing at an existing .js entry.
//   2. The package installed next to this plugin.
//   3. A global install: the md2pdf shim on PATH, then its package layout.
//   4. cmd.exe with the shim, guarded by assertShellSafe.
function findGlobalCliEntry() {
  for (const dir of (process.env.PATH || "").split(path.delimiter)) {
    if (!dir) continue;
    const hasShim = existsSync(path.join(dir, "md2pdf.cmd")) || existsSync(path.join(dir, "md2pdf"));
    if (!hasShim) continue;
    const entry = path.join(dir, "node_modules", "@amitdevx", "md2pdf", "dist", "cli", "index.js");
    if (existsSync(entry)) return entry;
  }
  return null;
}

function resolveMd2pdfCmd() {
  const fromEnv = process.env.MD2PDF_PATH;
  if (fromEnv && fromEnv.toLowerCase().endsWith(".js") && existsSync(fromEnv)) {
    return { cmd: process.execPath, extraArgs: [fromEnv], viaShell: false };
  }
  try {
    const require = createRequire(__filename);
    const pkgDir = path.dirname(require.resolve("@amitdevx/md2pdf/package.json"));
    const cliEntry = path.join(pkgDir, "dist", "cli", "index.js");
    if (existsSync(cliEntry)) return { cmd: process.execPath, extraArgs: [cliEntry], viaShell: false };
  } catch {
    // fall through to the global install
  }
  const globalEntry = findGlobalCliEntry();
  if (globalEntry) return { cmd: process.execPath, extraArgs: [globalEntry], viaShell: false };

  if (process.platform === "win32") {
    // No JS entry found: the .cmd shim must go through cmd.exe.
    return { cmd: "cmd.exe", extraArgs: ["/c", fromEnv || "md2pdf"], viaShell: true };
  }
  return { cmd: fromEnv || "md2pdf", extraArgs: [], viaShell: false };
}

const { cmd: MD2PDF_CMD, extraArgs: MD2PDF_EXTRA_ARGS, viaShell: MD2PDF_VIA_SHELL } = resolveMd2pdfCmd();

// Characters cmd.exe interprets even inside quotes. Only the shell fallback
// path is affected, and there a caller-supplied template could inject commands.
const SHELL_UNSAFE_RE = /[&|<>^%"]/;

function assertShellSafe(args) {
  for (const arg of args) {
    if (SHELL_UNSAFE_RE.test(`${arg}`)) {
      throw new Error(
        `md2pdf argument contains a character the Windows shell interprets: ${JSON.stringify(`${arg}`)}. ` +
          `Install md2pdf inside the plugin ("npm install" in the plugin folder) or point MD2PDF_PATH at its dist/cli/index.js so md2pdf can run without a shell.`
      );
    }
  }
  return args;
}

// Scan the Playwright cache for an installed chrome-headless-shell.exe and
// return the newest one. Returns null when none is found.
function findHeadlessShell() {
  if (process.env.HEADLESS_BROWSER_PATH) return process.env.HEADLESS_BROWSER_PATH;

  const cache = process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, "ms-playwright")
    : null;
  if (cache && existsSync(cache)) {
    try {
      const dirs = readdirSync(cache)
        .filter((d) => /^chromium_headless_shell-\d+$/.test(d))
        .map((d) => path.join(cache, d, "chrome-headless-shell-win64", "chrome-headless-shell.exe"));
      const found = dirs.filter(existsSync).sort((a, b) => {
        const [va, vb] = [a, b].map((p) => {
          try { return statSync(p).mtimeMs; } catch { return 0; }
        });
        return vb - va;
      });
      if (found.length) return found[0];
    } catch { /* ignore */ }
  }
  return null;
}

// Resolve headless Chromium executable. md2pdf launches Chrome via
// playwright-core without --headless by default. We provide an explicit
// headless shell path via MD2PDF_BROWSER so rendering happens invisibly
// (no blinking window).
function resolveHeadlessBrowser() {
  if (
    process.env.HEADLESS_MODE !== "1" &&
    process.env.HEADLESS_ON !== "1"
  ) {
    return null;
  }
  if (process.env.MD2PDF_BROWSER) return process.env.MD2PDF_BROWSER;

  return findHeadlessShell();
}

const HEADLESS_BROWSER = resolveHeadlessBrowser();

// Default theme: clean, print-optimized with Inter + JetBrains Mono.
const DEFAULT_THEME = "default";

// Mermaid theme per md2pdf theme (matches amitdevx/md2pdf theme mapping).
const MERMAID_THEMES = {
  default: "default",
  github: "base",
  "obsidian-light": "default",
  "obsidian-dark": "dark",
  dracula: "dark",
  nord: "neutral",
  academic: "neutral",
  "catatan-buku": "neutral",
  jurnal: "neutral",
  "paper-jict": "neutral",
  "tugas-kuliah": "neutral",
  "laporan-tugas": "neutral",
  artikel: "base",
  tufte: "neutral",
  proposal: "base",
  naskah: "neutral",
  "surat-dinas": "neutral",
  memo: "base",
  teknis: "default",
  notulen: "neutral",
  zine: "neutral",
};

// A table of contents breaks the layout of these document types.
const NO_TOC_THEMES = new Set(["jurnal", "paper-jict", "artikel", "tufte", "naskah", "surat-dinas", "memo", "notulen", "zine"]);

// Themes that number headings themselves through CSS counters + ::before.
// When the document already carries its own numbers, both appear ("I. 1. ...").
const AUTO_NUMBERED_THEMES = {
  jurnal: ['h2:not(.toc-title)::before', "h3::before"],
  "paper-jict": ['h2:not(.toc-title)::before', "h3::before"],
  "tugas-kuliah": ["h1::before", "h2:not(.toc-title)::before", "h3::before"],
  teknis: ["h2:not(.toc-title)::before", "h3::before"],
  proposal: ["h2:not(.toc-title)::before", "h3::before"],
  "laporan-tugas": ["h2:not(.toc-title)::before", "h3::before", "h4::before"],
};

// A heading whose text already starts with its own number: "1.", "1.2",
// "1.2.1", "I.", "BAB I", "BAB 1", "A.", "1)". Requires punctuation or a
// dotted level so a heading such as "2026 Outlook" or "3D Printing" is not
// mistaken for one.
const MANUAL_HEADING_RE =
  /^#{1,6}\s+(BAB\s+(?:[IVXLC]+|\d+)\b|[IVXLC]+[.)]\s|[A-Z][.)]\s|\d+(?:\.\d+)+[.)]?\s|\d+[.)]\s)(.*)$/i;

// "1 Pendahuluan" has no punctuation, so it is only accepted when at least two
// headings of the document look like that. One match alone could be a title
// such as "5 Alasan Memakai AI".
const BARE_NUMBERED_HEADING_RE = /^#{1,6}\s+\d{1,2}\s+[A-Z]/;

// A quantity reads like a number but continues with a lowercase word
// ("4.5 juta pengguna"); a real heading continues with a title word.
const QUANTITY_TAIL_RE = /^[a-z]/;

function hasManualHeadingNumbers(markdown) {
  const matches = [];
  let bareNumbered = 0;
  for (const line of markdown.split(/\r?\n/)) {
    const m = MANUAL_HEADING_RE.exec(line);
    if (m) matches.push(m[2] || "");
    if (BARE_NUMBERED_HEADING_RE.test(line)) bareNumbered++;
  }
  // Two or more numbered headings is conclusive on its own.
  if (matches.length >= 2) return true;
  if (matches.length === 1) {
    if (!QUANTITY_TAIL_RE.test(matches[0].trim())) return true;
  }
  return bareNumbered >= 2;
}

// Neutralise the theme's own counter-based numbering so a document that
// numbers its headings by hand does not end up double-numbered.
async function suppressAutoNumbering(themePath, selectors, tmpDir) {
  const css = await readFile(themePath, "utf-8");
  const rules = selectors
    .map((sel) => `${sel} { content: none !important; }`)
    .join("\n");
  const overridePath = join(tmpDir, "theme-no-auto-numbering.css");
  await writeFile(overridePath, `${css}\n\n/* headings already numbered by the author */\n${rules}\n`, "utf-8");
  return overridePath;
}

const TOC_TITLES = {
  "tugas-kuliah": "Daftar Isi",
  "paper-jict": "Daftar Isi",
  "laporan-tugas": "Daftar Isi",
  "catatan-buku": "Daftar Isi",
  academic: "Contents",
  proposal: "Daftar Isi",
  teknis: "Contents",
};

// Page setup a theme needs but CSS cannot express (margins belong to the PDF
// renderer). Applied only where the caller gave no value of their own.
// Indonesian academic standard: atas 4, kanan 3, bawah 3, kiri 4 cm.
const ID_REPORT_MARGINS = { marginTop: "4cm", marginRight: "3cm", marginBottom: "3cm", marginLeft: "4cm" };
const THEME_DEFAULTS = {
  "laporan-tugas": ID_REPORT_MARGINS,
  "tugas-kuliah": { ...ID_REPORT_MARGINS, tocPageBreak: true },
  // A one-page official letter must not carry a stray "1" in the footer.
  "surat-dinas": { pageNumbers: false },
};
const MARGIN_KEYS = ["margin", "marginTop", "marginRight", "marginBottom", "marginLeft"];

function applyThemeDefaults(themeKey, options) {
  const set = (v) => v !== undefined && v !== null && `${v}`.trim() !== "";
  const hasMargin = MARGIN_KEYS.some((k) => set(options[k]));
  const out = { ...options };
  for (const [k, v] of Object.entries(THEME_DEFAULTS[themeKey] || {})) {
    if (MARGIN_KEYS.includes(k) ? !hasMargin : !set(out[k])) out[k] = v;
  }
  return out;
}

// Bare theme name used for the lookup maps: "jurnal", "jurnal.css" and
// "D:/x/themes/jurnal.css" all become "jurnal".
function themeKeyOf(name) {
  return basename(`${name ?? ""}`.trim()).replace(/\.css$/i, "");
}

// Playwright fills these CSS classes (not brace tokens) in header/footer
// templates. The tool documents {title} etc., so map them before passing the
// template to md2pdf.
const TEMPLATE_TOKENS = {
  "{title}": '<span class="title"></span>',
  "{pageNumber}": '<span class="pageNumber"></span>',
  "{totalPages}": '<span class="totalPages"></span>',
  "{date}": '<span class="date"></span>',
};

function expandTemplateTokens(template) {
  return `${template}`.replace(
    /\{(title|pageNumber|totalPages|date)\}/g,
    (token) => TEMPLATE_TOKENS[token]
  );
}

// Resolve a theme string to an md2pdf CLI --theme value.
// Supports: built-in md2pdf themes, plugin-shipped custom themes (themes/<name>.css),
// relative .css paths resolved against the plugin root, and absolute .css paths.
function resolveTheme(theme) {
  if (!theme || typeof theme !== "string") return DEFAULT_THEME;
  const trimmed = theme.trim();

  // Absolute path to a CSS file -> pass straight through to md2pdf.
  if (path.isAbsolute(trimmed) && trimmed.toLowerCase().endsWith(".css")) {
    return trimmed;
  }

  // Plugin-shipped custom theme: themes/<name>.css
  const bare = trimmed.replace(/\.css$/i, "");
  const pluginTheme = path.join(THEMES_DIR, `${bare}.css`);
  if (existsSync(pluginTheme)) return pluginTheme;

  // Relative .css path resolved against the plugin root.
  if (trimmed.toLowerCase().endsWith(".css")) {
    const rootTheme = path.join(PLUGIN_ROOT, trimmed);
    if (existsSync(rootTheme)) return rootTheme;
  }

  // Fall back to a built-in md2pdf theme name or pass-through.
  return trimmed;
}

// md2pdf serializes images as bare <img> and tables as bare <table>; it never
// emits <figure>/<figcaption>/<caption>, so pure-CSS caption counters are
// impossible. This opt-in pre-pass injects "Gambar N." below each image and
// "Tabel N." above each table (Indonesian formal convention: table captions
// above, figure captions below), producing auto-numbered captions without
// touching the user's source. Already-numbered captions are left untouched to
// avoid double numbering.
function autoNumberCaptions(md) {
  const lines = md.split(/\r?\n/);
  let fig = 0;
  let tab = 0;
  const out = [];
  const imgRe = /^\s*!\[[^\]]*\]\([^)]+\)$/;
  const tableRe = /^\s*\|.*\|\s*$/;
  const alreadyFig = /^Gambar\s+\d+[.)]/i;
  const alreadyTab = /^Tabel\s+\d+[.)]/i;
  const nextNonEmpty = (from) => {
    for (let j = from; j < lines.length; j++) {
      if (lines[j].trim() !== "") return lines[j].trim();
    }
    return "";
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (imgRe.test(line)) {
      // A caption may sit above (older documents) or below (current default).
      const captionAbove = i > 0 && alreadyFig.test(lines[i - 1].trim());
      const captionBelow = alreadyFig.test(nextNonEmpty(i + 1));
      if (!captionAbove && !captionBelow) {
        fig++;
        out.push(line, "", `Gambar ${fig}.`);
      } else {
        out.push(line);
      }
      continue;
    }
    if (
      tableRe.test(line) &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]) &&
      !(i > 0 && alreadyTab.test(lines[i - 1].trim()))
    ) {
      tab++;
      out.push(`Tabel ${tab}.`);
    }
    out.push(line);
  }
  return out.join("\n");
}

async function renderPdf(markdown, outputPath, options = {}) {
  const tmpDir = await mkdtemp(join(tmpdir(), "md-preview-pdf-"));
  try {
  const mdPath = join(tmpDir, "input.md");
  const pdfPath = outputPath || join(tmpDir, "output.pdf");

  // md2pdf emits bare <img> and <table> elements: no <figure>/<figcaption> and
  // no <caption>, so CSS counters alone cannot number figures or tables.
  // Opt-in pre-processing adds "Gambar N." / "Tabel N." caption lines.
  if (options.autoNumberCaptions === true) {
    markdown = autoNumberCaptions(markdown);
  }

  await writeFile(mdPath, markdown, "utf-8");

  const themeName = (typeof options.theme === "string" && options.theme.trim()) || DEFAULT_THEME;
  let theme = resolveTheme(themeName);

  // Look up by bare theme name so "jurnal", "jurnal.css" and a path to
  // themes/jurnal.css all map to the same entry.
  const themeKey = themeKeyOf(themeName);
  options = applyThemeDefaults(themeKey, options);

  // Avoid double numbering: themes that add their own counters are neutralised
  // when the markdown headings already carry numbers.
  const autoSelectors = AUTO_NUMBERED_THEMES[themeKey];
  if (autoSelectors && existsSync(theme) && hasManualHeadingNumbers(markdown)) {
    theme = await suppressAutoNumbering(theme, autoSelectors, tmpDir);
  }
  const mermaidTheme =
    options.mermaidTheme || MERMAID_THEMES[themeKey] || MERMAID_THEMES.default;
  const toc = options.toc ?? !NO_TOC_THEMES.has(themeKey);

  // Generic pass-through for scalar CLI flags. Key = option name as accepted
  // by markdown_to_pdf callers; value = md2pdf CLI flag.
  const scalarFlags = [
    ["tocDepth", "--toc-depth"],
    ["paper", "--paper"],
    ["margin", "--margin"],
    ["marginTop", "--margin-top"],
    ["marginBottom", "--margin-bottom"],
    ["marginLeft", "--margin-left"],
    ["marginRight", "--margin-right"],
    ["fontSize", "--font-size"],
    ["lineHeight", "--line-height"],
    ["headerTemplate", "--header-template"],
    ["footerTemplate", "--footer-template"],
  ];
  const boolFlags = [
    ["tocPageBreak", "--toc-page-break"],
    ["h1NewPage", "--h1-new-page"],
    ["hrPageBreak", "--hr-page-break"],
    ["outline", "--outline"],
    // md2pdf's --header/--footer are boolean flags enabling default running
    // header/footer (custom text goes via --header-template/--footer-template).
    ["header", "--header"],
    ["footer", "--footer"],
  ];

  const formatArgs = [];
  for (const [key, flag] of scalarFlags) {
    const raw = options[key];
    if (raw !== undefined && raw !== null && `${raw}`.trim() !== "") {
      const v = key === "headerTemplate" || key === "footerTemplate"
        ? expandTemplateTokens(raw)
        : `${raw}`;
      formatArgs.push(flag, v);
    }
  }
  for (const [key, flag] of boolFlags) {
    if (options[key] === true) formatArgs.push(flag);
  }

  const args = [
    mdPath,
    "-o", pdfPath,
    "--theme", theme,
    "--mermaid-theme", mermaidTheme,
    ...(toc ? ["--toc"] : []),
    ...(toc && TOC_TITLES[themeKey] ? ["--toc-title", TOC_TITLES[themeKey]] : []),
    ...formatArgs,
    ...(options.pageNumbers === false
      ? []
      : ["--page-numbers", ...(typeof options.pageNumbers === "string" ? [options.pageNumbers] : [])]),
    // md2pdf's cache keys on markdown content only, so edited theme CSS would be ignored.
    "--no-cache",
    // Without --force md2pdf silently skips an existing outputPath and still exits 0.
    "--force",
  ];

  const argsFull = [...MD2PDF_EXTRA_ARGS, ...args];
  if (MD2PDF_VIA_SHELL) assertShellSafe(argsFull);

  const childEnv = { ...process.env };
  if (HEADLESS_BROWSER) {
    childEnv.MD2PDF_BROWSER = HEADLESS_BROWSER;
  }

  await new Promise((resolve, reject) => {
    execFile(
      MD2PDF_CMD,
      argsFull,
      { timeout: 180000, env: childEnv, windowsHide: true },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(`md2pdf PDF failed: ${stderr || err.message || stdout}`));
          return;
        }
        resolve(stdout);
      }
    );
  });

  return pdfPath;
  } finally {
    // With an explicit outputPath the result lives outside tmpDir, so the
    // folder is safe to remove. Otherwise it contains the returned file.
    if (outputPath) await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

module.exports = {
  renderPdf,
  DEFAULT_THEME,
  MERMAID_THEMES,
  hasManualHeadingNumbers,
  applyThemeDefaults,
  themeKeyOf,
  autoNumberCaptions,
  assertShellSafe,
};
