// Screenshot matrix for the style gallery: every preset, light/dark, desktop/phone.
// Output goes to git-ignored test-results/gallery/ so no images land in the repo.
import { once } from "node:events";
import { mkdir, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const stylesDir = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/styles/", import.meta.url),
);
const rootDir = resolve(stylesDir);
const output = fileURLToPath(new URL("./test-results/gallery/", import.meta.url));
const contentTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};
const sizes = [
  { name: "1280", viewport: { width: 1280, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 } },
];
const modes = ["light", "dark"];

const presets = JSON.parse(await readFile(join(stylesDir, "presets.json"), "utf8"));
const { basecoat: version } = JSON.parse(await readFile(join(stylesDir, "version.json"), "utf8"));
if (typeof version !== "string") throw new Error("version.json is missing the basecoat version");

// Optional filters keep CI quick: --presets=corporate,metro-explainer --sizes=1280
function arg(name) {
  const match = process.argv.find((value) => value.startsWith(`--${name}=`));
  return match ? match.slice(name.length + 3).split(",").filter(Boolean) : null;
}
const onlyPresets = arg("presets");
const onlySizes = arg("sizes");
const selectedPresets = presets.filter((preset) => !onlyPresets || onlyPresets.includes(preset.id));
const selectedSizes = sizes.filter((size) => !onlySizes || onlySizes.includes(size.name));
if (!selectedPresets.length || !selectedSizes.length) {
  throw new Error("No preset/size selected; check --presets and --sizes");
}

async function serve(request, response) {
  try {
    const path = new URL(request.url, "http://127.0.0.1").pathname;
    const file = resolve(stylesDir, `.${path.endsWith("/") ? `${path}index.html` : path}`);
    const type = contentTypes[extname(file)];
    if (!file.startsWith(rootDir + sep) || !type) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": type }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}

// Text that is cut off or pushed off-screen is the failure this matrix is looking for.
function overflowReport() {
  const viewport = document.documentElement.clientWidth;
  const clipped = [];
  for (const element of document.querySelectorAll("body *")) {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || style.display === "none") continue;
    if (rect.width === 0 || rect.height === 0) continue;
    const overflowX = style.overflowX;
    const scrolls = overflowX === "auto" || overflowX === "scroll" || overflowX === "hidden";
    if (rect.right > viewport + 1 && !scrolls) {
      clipped.push(`${element.tagName.toLowerCase()}.${element.className || "(no class)"}`);
    }
  }
  return {
    pageScrollWidth: document.documentElement.scrollWidth,
    viewport,
    clipped: [...new Set(clipped)].slice(0, 6),
    primary: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
    background: getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
  };
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const server = createServer(serve);
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const rows = [];

try {
  for (const preset of selectedPresets) {
    const packHref = `https://cdn.jsdelivr.net/npm/basecoat-css@${version}/dist/basecoat-${preset.pack}.cdn.min.css`;
    const themeHref = `./themes/${preset.theme}.css`;
    for (const mode of modes) {
      const context = await browser.newContext({ viewport: selectedSizes[0].viewport });
      context.setDefaultTimeout(60000);
      const page = await context.newPage();
      await page.addInitScript(
        ([styleId, themeMode]) => {
          localStorage.setItem("basecoat-gallery-style", styleId);
          localStorage.setItem("themeMode", themeMode);
          // Record which stylesheets actually finished applying; the gallery swaps <link>s.
          window.__bcLoaded = [];
          document.addEventListener(
            "load",
            (event) => {
              const target = event.target;
              if (target && target.tagName === "LINK" && target.href) {
                window.__bcLoaded.push(target.href);
              }
            },
            true,
          );
        },
        [preset.id, mode],
      );

      // waitForResponse resolves on headers, so wait for the body and the link load too.
      const packResponse = page.waitForResponse((response) => response.url() === packHref);
      await page.goto(`${origin}/gallery.html`, { waitUntil: "load" });
      const pack = await packResponse;
      if (!pack.ok()) throw new Error(`${preset.id}: ${packHref} responded ${pack.status()}`);
      await pack.finished();
      await page.waitForFunction(
        ([packUrl, themeUrl]) => {
          const loaded = window.__bcLoaded || [];
          return (
            loaded.includes(packUrl) &&
            loaded.includes(themeUrl) &&
            Boolean(document.getElementById("bc-pack").sheet) &&
            Boolean(document.getElementById("bc-theme").sheet)
          );
        },
        [packHref, new URL(themeHref, `${origin}/gallery.html`).href],
      );
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);

      for (const size of selectedSizes) {
        await page.setViewportSize(size.viewport);
        await page.waitForTimeout(100);
        const report = await page.evaluate(overflowReport);
        const file = join(output, `${preset.id}-${mode}-${size.name}.png`);
        await page.screenshot({ path: file, fullPage: true });
        rows.push({ preset: preset.id, mode, width: size.name, file, ...report });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}

for (const row of rows) {
  const issues = [];
  if (row.pageScrollWidth > row.viewport + 1) {
    issues.push(`page scrolls ${row.pageScrollWidth}px wide`);
  }
  if (row.clipped.length) issues.push(`clipped: ${row.clipped.join(", ")}`);
  console.log(
    [
      `${row.preset} ${row.mode} ${row.width}px`,
      `primary=${row.primary || "(unset)"}`,
      `background=${row.background || "(unset)"}`,
      issues.length ? `ISSUES: ${issues.join("; ")}` : "ok",
    ].join(" | "),
  );
}

const failing = rows.filter(
  (row) => row.pageScrollWidth > row.viewport + 1 || row.clipped.length,
);
console.log(`\n${rows.length} screenshots in ${output}`);
console.log(failing.length ? `${failing.length} rows with layout findings` : "no layout findings");
// This is a gate: a clipped row or a sideways-scrolling page must fail the run.
if (failing.length) process.exitCode = 1;
