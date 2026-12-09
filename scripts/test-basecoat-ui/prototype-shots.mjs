// Screenshot a scaffolded prototype, not just the gallery: every selected preset, the
// home page, the request list and one request detail, desktop and phone.
// Usage: node prototype-shots.mjs [--presets=corporate,clinical]
// Fails on a console error or a sideways-scrolling page; images go to test-results/prototype/.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const stylesDir = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/styles/", import.meta.url),
);
const scaffold = fileURLToPath(new URL(
  "../../basecoat-ui/skills/basecoat-prototype/scripts/scaffold.py", import.meta.url,
));
const output = fileURLToPath(new URL("./test-results/prototype/", import.meta.url));
const contentTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};
const sizes = [
  { name: "1280", viewport: { width: 1280, height: 900 } },
  { name: "390", viewport: { width: 390, height: 844 } },
];
// Pages of the starter demo: home, list, one record. Each waits for a heading.
const pages = [
  { name: "home", path: "/", heading: "Work requests" },
  { name: "requests", path: "/#/requests", heading: "Requests" },
  { name: "request-detail", path: "/#/requests/demo-101", heading: "Replace the meeting room display" },
];

const presets = JSON.parse(await readFile(join(stylesDir, "presets.json"), "utf8"));
const only = process.argv.find((value) => value.startsWith("--presets="));
const selected = presets.filter((preset) =>
  !only || only.slice("--presets=".length).split(",").includes(preset.id)
);
if (!selected.length) throw new Error("No preset selected; check --presets");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const root = await mkdtemp(join(tmpdir(), "basecoat-prototype-shots-"));

async function serve(request, response) {
  try {
    const path = new URL(request.url, "http://127.0.0.1").pathname;
    const file = resolve(root, `.${path}${path.endsWith("/") ? "index.html" : ""}`);
    const type = contentTypes[extname(file)];
    if (!file.startsWith(root + sep) || !type) {
      response.writeHead(404).end();
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": type }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}

const findings = [];
const server = createServer(serve);
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

try {
  for (const preset of selected) {
    const directory = preset.id;
    execFileSync("python3", [
      scaffold,
      join(root, directory),
      "--name", "Work requests",
      "--style", preset.id,
    ], { stdio: "ignore" });

    for (const size of sizes) {
      const context = await browser.newContext({ viewport: size.viewport });
      context.setDefaultTimeout(30000);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      try {
        for (const target of pages) {
          await page.goto(`${origin}/${directory}${target.path}`, { waitUntil: "load" });
          await page.getByRole("heading", { name: target.heading, exact: true, level: 1 }).waitFor();
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(150);
          const layout = await page.evaluate(() => ({
            width: document.documentElement.clientWidth,
            scrollWidth: document.documentElement.scrollWidth,
          }));
          assert.ok(layout.width > 0 && layout.scrollWidth <= layout.width + 1,
            `${preset.id} ${target.name} scrolls: ${JSON.stringify(layout)}`);
          const file = join(output, `${preset.id}-${target.name}-${size.name}.png`);
          await page.screenshot({ path: file, fullPage: true });
          console.log(`${preset.id} ${target.name} ${size.name}px ok`);
        }
      } catch (error) {
        findings.push(`${preset.id} ${size.name}px: ${error.message}`);
        console.error(`${preset.id} ${size.name}px FAILED: ${error.message}`);
      } finally {
        if (errors.length) {
          findings.push(`${preset.id} ${size.name}px page errors: ${errors.join("; ")}`);
        }
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
  await rm(root, { recursive: true, force: true });
}

console.log(`\n${selected.length} presets x ${pages.length} pages x ${sizes.length} sizes in ${output}`);
if (findings.length) {
  console.error(`${findings.length} findings`);
  process.exitCode = 1;
} else {
  console.log("no findings");
}
