// The gallery's ?style= contract: the URL wins over stored state, and reload keeps the choice.
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const stylesDir = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/styles/", import.meta.url),
);
const rootDir = resolve(stylesDir);
const contentTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

let server;
let browser;
let origin;

function themePrimary(name) {
  const css = readFile(join(stylesDir, "themes", `${name}.css`), "utf8");
  return css.then((text) => {
    const root = text.match(/:root\s*\{([\s\S]*?)\n\}/);
    assert.ok(root, `${name}.css has no :root block`);
    const primary = root[1].match(/--primary:\s*([^;]+);/);
    assert.ok(primary, `${name}.css has no --primary`);
    return primary[1].trim();
  });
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

async function waitForTheme(page, theme) {
  await page.waitForFunction(
    (id) => {
      const link = document.getElementById("bc-theme");
      const pack = document.getElementById("bc-pack");
      return Boolean(
        link && link.sheet && link.href.includes(`/themes/${id}.css`)
        && pack && pack.sheet
      );
    },
    theme,
    { timeout: 30000 },
  );
  await page.evaluate(() => document.fonts.ready);
}

const primaryOf = (page) => page.evaluate(() =>
  getComputedStyle(document.documentElement).getPropertyValue("--primary").trim());

before(async () => {
  server = createServer(serve);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    if (server?.listening) await new Promise((done) => server.close(done));
  }
});

describe("gallery style parameter", () => {
  test("?style= selects that preset and a reload without it keeps it", async () => {
    const expected = await themePrimary("metro");
    const context = await browser.newContext();
    context.setDefaultTimeout(30000);
    try {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto(`${origin}/gallery.html?style=metro-explainer`);
      await waitForTheme(page, "metro");
      assert.equal(await primaryOf(page), expected);

      const selected = await page.locator("#preset").inputValue();
      assert.equal(selected, "metro-explainer");

      await page.goto(`${origin}/gallery.html`);
      await waitForTheme(page, "metro");
      assert.equal(await primaryOf(page), expected);

      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });
});
