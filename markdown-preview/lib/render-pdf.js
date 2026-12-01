const { writeFile, mkdtemp, readFile, rm } = require("node:fs/promises");
const { execFile } = require("node:child_process");
const { tmpdir } = require("node:os");
const { join, basename } = require("node:path");

const { existsSync, readdirSync, statSync } = require("node:fs");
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
  // Looked up by path: md2pdf's "exports" hides package.json, so
  // require.resolve("@amitdevx/md2pdf/package.json") always throws.
  const localEntry = path.join(PLUGIN_ROOT, "node_modules", "@amitdevx", "md2pdf", "dist", "cli", "index.js");
  if (existsSync(localEntry)) return { cmd: process.execPath, extraArgs: [localEntry], viaShell: false };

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

// Theme behaviour (Mermaid theme, TOC, numbering, page defaults) lives in
// lib/themes.js so the renderer, the server descriptions and list_themes
// cannot drift apart. Unknown themes (custom CSS paths) use the defaults.
const THEMES = require("./themes.js");

function themeConfig(themeKey) {
  return THEMES[themeKey] || {};
}

// A heading whose text already starts with its own number: "1.", "1.2",
// "1.2.1", "I.", "BAB I", "BAB 1", "Pasal 1", "A.", "1)". Requires punctuation
// or a dotted level so a heading such as "2026 Outlook" or "3D Printing" is
// not mistaken for one.
const MANUAL_HEADING_RE =
  /^#{1,6}\s+(BAB\s+(?:[IVXLC]+|\d+)\b|Pasal\s+\d+\b|[IVXLC]+[.)]\s|[A-Z][.)]\s|\d+(?:\.\d+)+[.)]?\s|\d+[.)]\s)(.*)$/i;

// "1 Pendahuluan" has no punctuation, so it is only accepted when at least two
// headings of the document look like that. One match alone could be a title
// such as "5 Alasan Memakai AI".
const BARE_NUMBERED_HEADING_RE = /^#{1,6}\s+\d{1,2}\s+[A-Z]/;

// A quantity reads like a number but continues with a lowercase word
// ("4.5 juta pengguna"); a real heading continues with a title word.
const QUANTITY_TAIL_RE = /^[a-z]/;

const FENCE_RE = /^\s*(```|~~~)/;

// "# 1. pasang" inside a bash block is a comment, not a heading.
function linesOutsideFences(markdown) {
  let inFence = false;
  return markdown.split(/\r?\n/).filter((line) => {
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      return false;
    }
    return !inFence;
  });
}

function hasManualHeadingNumbers(markdown) {
  const matches = [];
  let bareNumbered = 0;
  for (const line of linesOutsideFences(markdown)) {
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

// Structural checks for themes that depend on element order. Warnings are
// added to the tool result; they never block a render. Add a rule only when a
// real document rendered wrong because of it.
const CHAPTER_LEVEL_FRONT_MATTER = /^(abstrak|kata pengantar|daftar isi|daftar pustaka|lampiran)\b/i;
const NON_PARAGRAPH_LINE_RE = /^(#{1,6}\s|>|\||```|[-*+]\s|\d+[.)]\s)/;

function stripInlineMarkup(text) {
  return text.replace(/[*_`]/g, "").trim();
}

// One flag per heading: true when the author numbered it by hand.
function manualHeadingFlags(lines) {
  const bareNumbered = lines.filter((line) => BARE_NUMBERED_HEADING_RE.test(line)).length;
  const flags = [];
  for (const line of lines) {
    if (!/^#{1,6}\s+/.test(line)) continue;
    flags.push(
      MANUAL_HEADING_RE.test(line) ||
        (bareNumbered >= 2 && BARE_NUMBERED_HEADING_RE.test(line))
    );
  }
  return flags;
}

function checkStructure(themeKey, markdown) {
  const warnings = [];
  const lines = markdown.split(/\r?\n/);
  const config = themeConfig(themeKey);

  // Mixing manual and automatic numbering leaves the unnumbered headings bare.
  if (config.autoNumbered && hasManualHeadingNumbers(markdown)) {
    const flags = manualHeadingFlags(lines);
    if (flags.includes(true) && flags.includes(false)) {
      warnings.push(
        `Penomoran campuran: sebagian heading sudah bernomor manual, sebagian belum. ` +
          `Penomoran otomatis tema ${themeKey} dimatikan, jadi heading tanpa nomor akan tampil tanpa nomor.`
      );
    }
  }

  // A requested cover page that will not appear, and why.
  const fm = frontMatterValues(markdown);
  if (`${fm.sampul}`.toLowerCase() === "true") {
    if (!config.cover) {
      warnings.push(`Sampul: tema ${themeKey} tidak punya halaman sampul; pakai laporan-tugas atau tugas-kuliah.`);
    } else if (!fm.judul) {
      warnings.push("Sampul: `sampul: true` butuh kunci `judul` di front matter; halaman sampul tidak dibuat.");
    }
  }

  // Front matter that belongs before the chapters must not sit at chapter level.
  if (themeKey === "laporan-tugas") {
    for (const line of lines) {
      const m = /^##\s+(.*)$/.exec(line);
      if (m && CHAPTER_LEVEL_FRONT_MATTER.test(stripInlineMarkup(m[1]))) {
        warnings.push(
          `"${m[1].trim()}" ada di level BAB (##). Pakai \`#\` supaya tidak dinomori sebagai BAB.`
        );
      }
    }
  }

  // The line after the letterhead is read as the address line.
  if (themeKey === "surat-dinas") {
    const h1 = lines.findIndex((line) => /^#\s+/.test(line));
    if (h1 >= 0) {
      let next = h1 + 1;
      while (next < lines.length && lines[next].trim() === "") next++;
      const line = next < lines.length ? lines[next].trim() : "";
      if (!line || NON_PARAGRAPH_LINE_RE.test(line)) {
        warnings.push(
          "Kop surat: baris setelah judul dipakai sebagai alamat kop, tetapi tidak ada paragraf alamat setelah H1."
        );
      }
    }
  }

  return warnings;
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

const MARGIN_KEYS = ["margin", "marginTop", "marginRight", "marginBottom", "marginLeft"];

function applyThemeDefaults(themeKey, options) {
  const set = (v) => v !== undefined && v !== null && `${v}`.trim() !== "";
  const hasMargin = MARGIN_KEYS.some((k) => set(options[k]));
  const out = { ...options };
  for (const [k, v] of Object.entries(themeConfig(themeKey).defaults || {})) {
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
function autoNumberCaptions(md, { skipLastTable = false } = {}) {
  const lines = md.split(/\r?\n/);
  let fig = 0;
  let tab = 0;
  const out = [];
  const imgRe = /^\s*!\[[^\]]*\]\([^)]+\)$/;
  const tableRe = /^\s*\|.*\|\s*$/;
  const startsTable = (i) =>
    tableRe.test(lines[i]) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1]);
  // A theme that lays out its last table as signature columns must not get
  // "Tabel N." printed above the signatures.
  let lastTable = -1;
  if (skipLastTable) {
    let fenced = false;
    lines.forEach((line, i) => {
      if (FENCE_RE.test(line)) fenced = !fenced;
      else if (!fenced && startsTable(i)) lastTable = i;
    });
  }
  const alreadyFig = /^Gambar\s+\d+[.)]/i;
  const alreadyTab = /^Tabel\s+\d+[.)]/i;
  const nextNonEmpty = (from) => {
    for (let j = from; j < lines.length; j++) {
      if (lines[j].trim() !== "") return lines[j].trim();
    }
    return "";
  };
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (FENCE_RE.test(line)) inFence = !inFence;
    if (inFence || FENCE_RE.test(line)) {
      out.push(line);
      continue;
    }
    if (imgRe.test(line)) {
      // A caption may sit above (older documents) or below (current default).
      const captionAbove = i > 0 && alreadyFig.test(lines[i - 1].trim());
      const captionBelow = alreadyFig.test(nextNonEmpty(i + 1));
      if (!captionAbove && !captionBelow) {
        fig++;
        // Hard break keeps the caption in the image's own paragraph, so a
        // theme can centre it with p:has(> img) and no page break splits them.
        out.push(`${line.trimEnd()}  `, `Gambar ${fig}.`);
        if ((lines[i + 1] || "").trim() !== "") out.push("");
      } else {
        out.push(line);
      }
      continue;
    }
    if (startsTable(i) && i !== lastTable && !(i > 0 && alreadyTab.test(lines[i - 1].trim()))) {
      tab++;
      out.push(`Tabel ${tab}.`);
    }
    out.push(line);
  }
  return out.join("\n");
}

// md2pdf lets a front-matter `theme:` override --theme, and fails the render
// when the name is not one of its built-ins. The theme chosen through the tool
// must win, so the key is dropped from the copy that gets rendered.
// shortcut: only a one-line `theme: value` is removed; a YAML block value would leave its continuation lines behind
function withoutFrontMatterTheme(markdown) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown);
  if (!fm) return markdown;
  const lines = fm[1].split(/\r?\n/);
  const kept = lines.filter((line) => !/^theme\s*:/.test(line));
  if (kept.length === lines.length) return markdown;
  const rest = markdown.slice(fm[0].length);
  // An emptied block is removed whole: "---\n---" would print as two rules.
  return kept.some((line) => line.trim()) ? `---\n${kept.join("\n")}\n---\n${rest}` : rest;
}

// Top-level `key: value` pairs of the front matter, as strings.
// shortcut: no nested YAML or lists; switch to md2pdf's gray-matter when a key needs structure
function frontMatterValues(markdown) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown);
  const values = {};
  if (!fm) return values;
  for (const line of fm[1].split(/\r?\n/)) {
    const m = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (m) values[m[1]] = m[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return values;
}

// Cover page for the report themes, built from front matter when the author
// asks for it with `sampul: true`. Returned as HTML for md2pdf's --cover-page,
// which renders it with the theme, leaves it unnumbered and starts the body
// at page 1. The theme styles the .sampul classes. ";" in a value breaks the line.
function coverHtml(values) {
  if (`${values.sampul}`.toLowerCase() !== "true" || !values.judul) return null;
  // Split on ";" before escaping, or the ";" of "&lt;" would break the line too.
  const esc = (text) =>
    `${text}`
      .split(/\s*;\s*/)
      .map((part) => part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"))
      .join("<br>");
  const lines = (...parts) => parts.filter(Boolean).join("<br>");
  const blocks = [
    ["sampul-judul", esc(values.judul)],
    ["sampul-jenis", values.jenis && esc(values.jenis)],
    ["sampul-logo", values.logo && `<img src="${esc(values.logo)}" alt="">`],
    [
      "sampul-penulis",
      values.penulis && lines("Oleh:", `<strong>${esc(values.penulis)}</strong>`, values.nim && `NIM ${esc(values.nim)}`),
    ],
    ["sampul-pembimbing", values.pembimbing && lines("Pembimbing:", esc(values.pembimbing))],
    [
      "sampul-lembaga",
      lines(
        ...["prodi", "fakultas", "institusi", "kota", "tahun"].map((key) => values[key] && esc(values[key]))
      ),
    ],
  ];
  const body = blocks
    .filter(([, html]) => html)
    .map(([name, html]) => `<p class="${name}">${html}</p>`)
    .join("\n");
  return `<div class="sampul">\n${body}\n</div>\n`;
}

// md2pdf takes the document title, which {title} in a header/footer prints,
// from front-matter `title`, else from the file name. Supply the first H1
// when the author set no title.
function withTitle(markdown) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(markdown);
  if (fm && /^title\s*:/m.test(fm[1])) return markdown;
  const body = fm ? markdown.slice(fm[0].length) : markdown;
  const h1 = /^#\s+(.+)$/m.exec(linesOutsideFences(body).join("\n"));
  if (!h1) return markdown;
  const line = `title: ${JSON.stringify(h1[1].replace(/[*_`]/g, "").trim())}`;
  return fm
    ? markdown.replace(/^---\r?\n/, `---\n${line}\n`)
    : `---\n${line}\n---\n\n${markdown}`;
}

async function renderPdf(markdown, outputPath, options = {}) {
  const tmpDir = await mkdtemp(join(tmpdir(), "md-preview-pdf-"));
  let besidePath = null;
  let coverPath = null;
  try {
  let mdPath = join(tmpDir, "input.md");
  const pdfPath = outputPath || join(tmpDir, "output.pdf");

  // md2pdf emits bare <img> and <table> elements: no <figure>/<figcaption> and
  // no <caption>, so CSS counters alone cannot number figures or tables.
  // Opt-in pre-processing adds "Gambar N." / "Tabel N." caption lines.
  if (options.autoNumberCaptions === true) {
    markdown = autoNumberCaptions(markdown, {
      skipLastTable: themeConfig(themeKeyOf(options.theme || DEFAULT_THEME)).signatureTable === true,
    });
  }

  markdown = withTitle(withoutFrontMatterTheme(markdown));

  // md2pdf only loads local images from the markdown file's own folder, so a
  // document read from disk is rendered from a hidden copy beside it.
  if (options.sourceDir) {
    besidePath = join(options.sourceDir, `.${basename(tmpDir)}.md`);
    try {
      await writeFile(besidePath, markdown, "utf-8");
      mdPath = besidePath;
    } catch {
      besidePath = null; // read-only folder: render from temp, local images may not load
    }
  }
  if (!besidePath) await writeFile(mdPath, markdown, "utf-8");

  const themeName = (typeof options.theme === "string" && options.theme.trim()) || DEFAULT_THEME;
  let theme = resolveTheme(themeName);

  // Look up by bare theme name so "jurnal", "jurnal.css" and a path to
  // themes/jurnal.css all map to the same entry.
  const themeKey = themeKeyOf(themeName);
  options = applyThemeDefaults(themeKey, options);

  // Avoid double numbering: themes that add their own counters are neutralised
  // when the markdown headings already carry numbers.
      const config = themeConfig(themeKey);
    const autoSelectors = config.autoNumbered;
    if (autoSelectors && existsSync(theme) && hasManualHeadingNumbers(markdown)) {
      theme = await suppressAutoNumbering(theme, autoSelectors, tmpDir);
    }
    const mermaidTheme = options.mermaidTheme || config.mermaid || "default";
    const toc = options.toc ?? (config.toc !== false);

  // Written next to the document so a relative logo path resolves like any
  // other local image.
  const cover = config.cover ? coverHtml(frontMatterValues(markdown)) : null;
  if (cover) {
    coverPath = join(path.dirname(mdPath), `.${basename(tmpDir)}-sampul.md`);
    await writeFile(coverPath, cover, "utf-8");
  }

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

  const pageNumbers = `${options.pageNumbers ?? true}`.trim().toLowerCase() || "true";
  const args = [
    mdPath,
    "-o", pdfPath,
    "--theme", theme,
    "--mermaid-theme", mermaidTheme,
    ...(toc ? ["--toc"] : []),
          ...(toc && config.tocTitle ? ["--toc-title", config.tocTitle] : []),
    ...(coverPath ? ["--cover-page", coverPath] : []),
    ...formatArgs,
    // Some clients send booleans as strings; anything else is a position.
    ...(pageNumbers === "false"
      ? []
      : ["--page-numbers", ...(pageNumbers === "true" ? [] : [pageNumbers])]),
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
    if (besidePath) await rm(besidePath, { force: true }).catch(() => {});
    if (coverPath) await rm(coverPath, { force: true }).catch(() => {});
  }
}

module.exports = {
  withTitle,
  withoutFrontMatterTheme,
  frontMatterValues,
  coverHtml,
  renderPdf,
  DEFAULT_THEME,
  hasManualHeadingNumbers,
  applyThemeDefaults,
  themeKeyOf,
  autoNumberCaptions,
  assertShellSafe,
  checkStructure,
};
