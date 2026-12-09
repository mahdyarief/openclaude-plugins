// Screenshot matrix for the style gallery: every preset, light/dark, desktop/phone.
// Output goes to git-ignored test-results/gallery/ so no images land in the repo.
//
// Flags: --presets=a,b --sizes=1280 --dialogs --update-baselines
// The CDN pack CSS is cached under .cache/cdn/<version>/ and retried once, so a
// network blip reads as a network error, not as a layout finding.
import { once } from "node:events";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const stylesDir = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/styles/", import.meta.url),
);
const rootDir = resolve(stylesDir);
const output = fileURLToPath(new URL("./test-results/gallery/", import.meta.url));
const cacheDir = fileURLToPath(new URL("./.cache/cdn/", import.meta.url));
const baselinePath = fileURLToPath(new URL("./baselines/gallery.json", import.meta.url));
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
// Downscaled 8x8 difference hash, so a colour or block change moves the bits while
// text antialiasing does not. Compared with a small tolerance below.
const HASH_TOLERANCE = 6;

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
const withDialogs = process.argv.includes("--dialogs");
const updateBaselines = process.argv.includes("--update-baselines");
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

const packUrls = new Map();
const cdnBodies = new Map();

async function fetchWithRetry(url) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`responded ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (attempt === 0) await new Promise((done) => setTimeout(done, 3000));
    }
  }
  throw new Error(
    `could not load ${url} (basecoat ${version}): ${lastError.message}. `
    + "This is a network problem, not a layout finding.",
  );
}

// Warm the cache before opening a page, so a failure names the URL and the version.
for (const preset of selectedPresets) {
  const url = `https://cdn.jsdelivr.net/npm/basecoat-css@${version}/dist/basecoat-${preset.pack}.cdn.min.css`;
  if (packUrls.has(preset.pack)) continue;
  const cacheFile = join(cacheDir, version, url.split("/").pop());
  let body;
  try {
    body = await readFile(cacheFile);
  } catch {
    body = await fetchWithRetry(url);
    await mkdir(join(cacheDir, version), { recursive: true });
    await writeFile(cacheFile, body);
  }
  packUrls.set(preset.pack, url);
  cdnBodies.set(url, body);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const server = createServer(serve);
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const rows = [];

// Decode the PNG in Chromium (no image dependency) and hash an 8x8 grayscale reduction.
async function differenceHash(hashPage, buffer) {
  return hashPage.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 9;
    canvas.height = 8;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, 9, 8);
    const { data } = context.getImageData(0, 0, 9, 8);
    const gray = (index) => data[index * 4] * 0.299 + data[index * 4 + 1] * 0.587 + data[index * 4 + 2] * 0.114;
    let bits = "";
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const left = y * 9 + x;
        bits += gray(left) > gray(left + 1) ? "1" : "0";
      }
    }
    return BigInt(`0b${bits}`).toString(16).padStart(16, "0");
  }, buffer.toString("base64"));
}

function distance(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return null;
  let value = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let count = 0;
  while (value) {
    count += Number(value & 1n);
    value >>= 1n;
  }
  return count;
}

let baseline = {};
try {
  baseline = JSON.parse(await readFile(baselinePath, "utf8")).images || {};
} catch {
  if (!updateBaselines) {
    console.warn("WARN: no baseline manifest yet; run with --update-baselines to record one.");
  }
}

try {
  const hashPage = await browser.newPage();
  await hashPage.goto("about:blank");

  for (const preset of selectedPresets) {
    const packHref = packUrls.get(preset.pack);
    const themeHref = `./themes/${preset.theme}.css`;
    for (const mode of modes) {
      const context = await browser.newContext({ viewport: selectedSizes[0].viewport });
      context.setDefaultTimeout(60000);
      // Serve the prefetched pack CSS; nothing in this run touches the network for it.
      await context.route("https://cdn.jsdelivr.net/**", (route) => {
        const body = cdnBodies.get(route.request().url());
        if (!body) return route.abort();
        return route.fulfill({ status: 200, contentType: "text/css", body });
      });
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
        const buffer = await page.screenshot({ path: file, fullPage: true });
        rows.push({
          preset: preset.id,
          mode,
          width: size.name,
          file,
          hash: await differenceHash(hashPage, buffer),
          ...report,
        });
      }

      if (withDialogs) {
        await page.setViewportSize({ width: 1280, height: 900 });
        const report = await page.evaluate(overflowReport);
        await page.click("#open-dialog");
        await page.waitForFunction(() => document.getElementById("sample-dialog")?.open === true);
        await page.waitForTimeout(200);
        const file = join(output, `${preset.id}-${mode}-dialog.png`);
        const buffer = await page.screenshot({ path: file, fullPage: true });
        rows.push({
          preset: preset.id,
          mode,
          width: "dialog",
          file,
          hash: await differenceHash(hashPage, buffer),
          primary: report.primary,
          background: report.background,
        });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}

const hashes = { ...baseline };
const drift = [];
for (const row of rows) {
  const key = `${row.preset}-${row.mode}-${row.width}.png`;
  const entry = updateBaselines ? undefined : baseline[key];
  // Older manifests stored the bare hash; accept both shapes.
  const previous = typeof entry === "string" ? { hash: entry } : entry || {};
  const bits = distance(previous.hash, row.hash);
  const reasons = [];
  if (bits !== null && bits > HASH_TOLERANCE) reasons.push(`drift ${bits} bits`);
  // Token values are exact, so a colour edit is caught even when the 8x8 hash is stable.
  for (const token of ["primary", "background"]) {
    if (previous[token] && row[token] && previous[token] !== row[token]) {
      reasons.push(`${token} ${row[token]} != baseline ${previous[token]}`);
    }
  }
  if (reasons.length) {
    drift.push({ key, reason: reasons.join(", ") });
    row.drift = reasons.join(", ");
  }
  hashes[key] = { hash: row.hash, primary: row.primary || null, background: row.background || null };
}

for (const row of rows) {
  const issues = [];
  if (row.pageScrollWidth && row.pageScrollWidth > row.viewport + 1) {
    issues.push(`page scrolls ${row.pageScrollWidth}px wide`);
  }
  if (row.clipped?.length) issues.push(`clipped: ${row.clipped.join(", ")}`);
  if (row.drift) issues.push(row.drift);
  console.log(
    [
      `${row.preset} ${row.mode} ${row.width === "dialog" ? "dialog" : `${row.width}px`}`,
      `primary=${row.primary || "(unset)"}`,
      `background=${row.background || "(unset)"}`,
      `hash=${row.hash}`,
      issues.length ? `ISSUES: ${issues.join("; ")}` : "ok",
    ].join(" | "),
  );
}

if (updateBaselines) {
  await mkdir(resolve(baselinePath, ".."), { recursive: true });
  await writeFile(baselinePath, `${JSON.stringify({ version, images: hashes }, null, 2)}\n`);
  console.log(`\nBaseline written to ${baselinePath}`);
}

const failing = rows.filter(
  (row) => (row.pageScrollWidth && row.pageScrollWidth > row.viewport + 1) || row.clipped?.length,
);
console.log(`\n${rows.length} screenshots in ${output}`);
console.log(failing.length ? `${failing.length} rows with layout findings` : "no layout findings");
if (drift.length) {
  console.log(`${drift.length} rows drifted from the baseline (tolerance ${HASH_TOLERANCE} bits)`);
}
// This is a gate: a clipped row, a sideways-scrolling page or a visual drift must fail the run.
if (failing.length || drift.length) process.exitCode = 1;
