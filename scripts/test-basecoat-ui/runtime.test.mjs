import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const uiDir = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat-prototype/assets/starter/js/ui/", import.meta.url),
);
const kitFile = fileURLToPath(new URL("./fixtures/runtime/kit.html", import.meta.url));
const types = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript; charset=utf-8" };

let server;
let browser;
let origin;

async function serve(request, response) {
  const path = new URL(request.url, "http://127.0.0.1").pathname;
  const file = path === "/kit/kit.html"
    ? kitFile
    : path.startsWith("/kit/ui/")
      ? join(uiDir, path.slice("/kit/ui/".length))
      : null;
  if (!file || !types[extname(file)]) {
    response.writeHead(404).end();
    return;
  }
  try {
    response.writeHead(200, { "Content-Type": types[extname(file)] }).end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
}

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

async function open(context = {}) {
  const browserContext = await browser.newContext(context);
  browserContext.setDefaultTimeout(5000);
  const page = await browserContext.newPage();
  await page.goto(`${origin}/kit/kit.html`);
  return { page, browserContext };
}

describe("runtime kit", () => {
  test("search-select ignores a stale response, fills the hidden field and submits", async () => {
    const { page, browserContext } = await open();
    try {
      const input = page.getByRole("combobox", { name: "Owner", exact: true });
      await input.click();
      await input.fill("a");
      await page.waitForTimeout(60);
      await input.fill("ab");
      await page.getByRole("option", { name: "Abigail Stone" }).waitFor();

      // The slow "a" response lands after "ab"; it must not replace the list.
      await page.waitForTimeout(200);
      assert.equal(await page.getByRole("option", { name: "Alex Chen" }).count(), 0);

      await input.press("ArrowDown");
      await input.press("Enter");
      assert.equal(await input.inputValue(), "Abigail Stone");

      await page.getByRole("button", { name: "Submit", exact: true }).click();
      assert.equal(await page.evaluate(() => window.__submitted), "p2");
      assert.match(await page.locator("#submitted").textContent(), /Submitted p2/);
    } finally {
      await browserContext.close();
    }
  });

  test("search-select exposes and closes the list with the keyboard", async () => {
    const { page, browserContext } = await open();
    try {
      const input = page.getByRole("combobox", { name: "Owner", exact: true });
      await input.click();
      await input.fill("bi");
      await page.getByRole("option", { name: "Bianca Reyes" }).waitFor();
      assert.equal(await input.getAttribute("aria-expanded"), "true");

      await input.press("Escape");
      assert.equal(await input.getAttribute("aria-expanded"), "false");
      assert.equal(await page.getByRole("listbox", { name: "Owners" }).isHidden(), true);
    } finally {
      await browserContext.close();
    }
  });

  test("confirm resolves false on cancel and true on confirm", async () => {
    const { page, browserContext } = await open();
    try {
      await page.getByRole("button", { name: "Delete record" }).click();
      const dialog = page.getByRole("dialog", { name: "Delete this record?" });
      await dialog.waitFor();
      await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
      await page.waitForFunction(() => window.__confirmed === false);

      await page.getByRole("button", { name: "Delete record" }).click();
      await dialog.waitFor();
      await dialog.getByRole("button", { name: "Delete", exact: true }).click();
      await page.waitForFunction(() => window.__confirmed === true);
      assert.equal(await page.getByRole("dialog").count(), 0);
    } finally {
      await browserContext.close();
    }
  });

  test("nav guard blocks a dirty hash change and restores the URL", async () => {
    const { page, browserContext } = await open();
    try {
      await page.getByLabel("Dirty").check();

      page.once("dialog", (dialog) => dialog.dismiss());
      await page.getByRole("link", { name: "Leave this form" }).click();
      await page.waitForFunction(() => location.hash === "");
      assert.equal(new URL(page.url()).hash, "");

      page.once("dialog", (dialog) => dialog.accept());
      await page.getByRole("link", { name: "Leave this form" }).click();
      await page.waitForFunction(() => location.hash === "#/elsewhere");
      assert.equal(new URL(page.url()).hash, "#/elsewhere");
    } finally {
      await browserContext.close();
    }
  });
});
