import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, devices } from "playwright";

const scaffold = fileURLToPath(new URL(
  "../../basecoat-ui/skills/basecoat-prototype/scripts/scaffold.py", import.meta.url,
));
const output = fileURLToPath(new URL("./test-results/", import.meta.url));
const projectName = "Review <Ops> & Planning";
const contentTypes = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
};

let root;
let server;
let browser;
let origin;

function generate(name, locale, style) {
  const args = [scaffold, join(root, name), "--name", projectName, "--locale", locale];
  if (style) args.push("--style", style);
  execFileSync("python3", args, {
    stdio: ["ignore", "ignore", "inherit"],
  });
}

async function projectConfig(directory) {
  const url = pathToFileURL(join(root, directory, "js", "project.mjs"));
  return (await import(url.href)).project;
}

before(async () => {
  root = await mkdtemp(join(tmpdir(), "basecoat-browser-"));
  generate("first", "en");
  generate("second", "id");
  generate("styled", "en", "clinical");
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    try {
      if (server?.listening) await new Promise((done) => server.close(done));
    } finally {
      if (root) await rm(root, { recursive: true, force: true });
    }
  }
});

test("scaffold gives same-named projects different IDs and preserves existing folders", async () => {
  const first = await projectConfig("first");
  const second = await projectConfig("second");
  assert.equal(first.name, projectName);
  assert.equal(second.name, projectName);
  assert.equal(first.locale, "en");
  assert.equal(second.locale, "id");
  assert.match(first.id, /^[a-f0-9]{32}$/);
  assert.match(second.id, /^[a-f0-9]{32}$/);
  assert.notEqual(first.id, second.id);

  const path = join(root, "first", "js", "project.mjs");
  const initial = await readFile(path, "utf8");
  const retry = spawnSync("python3", [scaffold, join(root, "first"), "--name", "Overwrite"], {
    stdio: "ignore",
  });
  assert.equal(retry.status, 1);
  assert.equal(await readFile(path, "utf8"), initial);
});

test("scaffold reads design.json and records layout and density", async () => {
  const spec = fileURLToPath(new URL("./fixtures/spec/design.json", import.meta.url));
  const directory = join(root, "specced");
  execFileSync("python3", [scaffold, directory, "--spec", spec, "--name", "Spec project"], {
    stdio: ["ignore", "ignore", "inherit"],
  });

  const config = await projectConfig("specced");
  assert.equal(config.style, "corporate");
  assert.equal(config.layout, "sidebar-app");
  assert.equal(config.density, "compact");
  assert.deepEqual(
    JSON.parse(await readFile(join(directory, "design.json"), "utf8")),
    JSON.parse(await readFile(spec, "utf8")),
  );

  const page = await readFile(join(directory, "index.html"), "utf8");
  assert.match(page, /<html data-density="compact"/);
  const handoff = await readFile(join(directory, "PROTOTYPE.md"), "utf8");
  assert.match(handoff, /Layout: `sidebar-app`/);
  assert.match(handoff, /Density: `compact`/);
});

test("scaffold rejects an unknown layout", () => {
  const result = spawnSync("python3", [scaffold, join(root, "bad-layout"), "--layout", "nope"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /--layout must be one of/);
});

async function serveFixture(request, response) {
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

function browserTest(name, options, run) {
  test(name, async (context) => {
    const browserContext = await browser.newContext(options);
    browserContext.setDefaultTimeout(5000);
    try {
      await browserContext.tracing.start({ screenshots: true, snapshots: true });
      const page = await browserContext.newPage();
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      try {
        await run(page);
        assert.deepEqual(pageErrors, []);
      } catch (error) {
        const trace = join(output, `${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.zip`);
        try {
          await mkdir(output, { recursive: true });
          await browserContext.tracing.stop({ path: trace });
          context.diagnostic(`Trace: ${trace}`);
        } catch (traceError) {
          context.diagnostic(`Trace could not be saved: ${traceError.message}`);
        }
        throw error;
      }

      await browserContext.tracing.stop();
    } finally {
      await browserContext.close();
    }
  });
}

// Wait for the preset's pack and theme stylesheets to finish applying. networkidle resolves
// on slow CDN responses before the new CSS is usable, which made token reads flaky.
async function waitForPreset(page, theme) {
  await page.waitForFunction(
    (themeId) => {
      const themeLink = document.getElementById("bc-theme");
      const packLink = document.getElementById("bc-pack");
      return Boolean(
        themeLink && themeLink.sheet && themeLink.href.includes(`/styles/themes/${themeId}.css`)
        && packLink && packLink.sheet
      );
    },
    theme,
    { timeout: 20000 },
  );
  await page.evaluate(() => document.fonts.ready);
}

const heading = (page, name) => page.getByRole("heading", { name, exact: true, level: 1 }).waitFor();
const button = (page, name) => page.getByRole("button", { name, exact: true });
const link = (page, name) => page.getByRole("link", { name, exact: true });
const status = (page, text) => page.getByRole("article").getByText(text, { exact: true }).waitFor();

async function checkLayout(page) {
  const layout = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  assert.ok(layout.width > 0 && layout.scrollWidth <= layout.width, JSON.stringify(layout));
}

describe("Chromium", () => {
  before(async () => {
    server = createServer(serveFixture);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    origin = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch();
  });

  for (const [device, settings] of [
    ["desktop", { viewport: { width: 1440, height: 900 } }],
    ["mobile", devices["Pixel 7"]],
  ]) {
    browserTest(`${device} scenario replay and exit`, settings, async (page) => {
      await page.goto(`${origin}/first/`);
      await heading(page, projectName);
      assert.equal(await page.title(), projectName);
      await checkLayout(page);

      await link(page, "Start scenario: Approve a pending request").click();
      await heading(page, "Requests");
      assert.equal(new URL(page.url()).searchParams.get("scenario"), "review-request");
      assert.equal(await button(page, "Reset Free Use data").count(), 0);
      const guide = page.getByRole("complementary", { name: "Approve a pending request" });
      const firstStep = guide.getByText("Open “Replace the meeting room display” to review its details.");
      await firstStep.waitFor();

      // A successful action on a different record must not complete this chapter.
      await link(page, "Update visitor instructions").click();
      await button(page, "Approve request").click();
      await status(page, "Approved");
      await firstStep.waitFor();
      await link(page, "← All requests").click();

      await link(page, "Replace the meeting room display").click();
      await status(page, "Pending");
      await guide.getByText("Approve the request and check that the status changes to Approved.").waitFor();
      await checkLayout(page);
      await button(page, "Approve request").click();
      await status(page, "Approved");
      assert.equal(await button(page, "Approve request").count(), 0);
      await guide.getByText(/Scenario complete/).waitFor();

      await button(page, "Restart scenario").click();
      await heading(page, "Requests");
      await link(page, "Replace the meeting room display").click();
      await status(page, "Pending");
      await page.reload();
      await heading(page, "Requests");
      await firstStep.waitFor();

      await button(page, "Skip step").click();
      await button(page, "Skip step").click();
      await guide.getByText(/Scenario complete/).waitFor();
      await link(page, "Exit scenario").click();
      await heading(page, projectName);
      assert.equal(new URL(page.url()).searchParams.has("scenario"), false);
    });
  }

  browserTest("Free Use persists, isolates scenarios and resets only its own project", {}, async (page) => {
    const firstRequest = `${origin}/first/#/requests/demo-101`;
    const secondRequest = `${origin}/second/#/requests/demo-101`;

    await page.goto(firstRequest);
    await status(page, "Pending");
    await button(page, "Approve request").click();
    await status(page, "Approved");
    await page.reload();
    await status(page, "Approved");

    await page.goto(`${origin}/first/?scenario=review-request`);
    await link(page, "Replace the meeting room display").click();
    await status(page, "Pending");
    await link(page, "← All requests").click();
    await link(page, "Update visitor instructions").click();
    await button(page, "Approve request").click();
    await status(page, "Approved");
    await link(page, "Exit scenario").click();
    await page.goto(`${origin}/first/#/requests/demo-102`);
    await status(page, "Pending");

    await page.goto(secondRequest);
    await heading(page, "Ganti layar ruang rapat");
    assert.equal(await page.locator("html").getAttribute("lang"), "id");
    await status(page, "Menunggu persetujuan");
    await button(page, "Setujui permintaan").click();
    await status(page, "Disetujui");

    await page.goto(firstRequest);
    await status(page, "Approved");
    await button(page, "Reset Free Use data").click();
    const dialog = page.getByRole("dialog", { name: "Reset Free Use data?" });
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await status(page, "Approved");

    await button(page, "Reset Free Use data").click();
    await dialog.getByRole("button", { name: "Reset data", exact: true }).click();
    await status(page, "Pending");
    await page.reload();
    await status(page, "Pending");
    await page.goto(secondRequest);
    await status(page, "Disetujui");
  });

  browserTest("unknown scenario provides a safe return path", {}, async (page) => {
    await page.goto(`${origin}/first/?scenario=unknown`);
    await heading(page, "Scenario unavailable");
    assert.equal(await button(page, "Reset Free Use data").count(), 0);
    await link(page, "Back to prototype home").click();
    await heading(page, projectName);
  });

  browserTest("style preset applies theme tokens and dark mode", {}, async (page) => {
    await page.goto(`${origin}/styled/`);
    await heading(page, projectName);
    await waitForPreset(page, "clinical");

    const primaryClinical = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()
    );
    assert.ok(primaryClinical, "--primary should be set");
    await checkLayout(page);

    await page.goto(`${origin}/styled/?style=metro-explainer`);
    await heading(page, projectName);
    await waitForPreset(page, "metro");
    const primaryMetro = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()
    );
    assert.ok(primaryMetro, "--primary should be set for metro-explainer");
    assert.notEqual(primaryMetro, primaryClinical);

    // Reload without query: should restore stored style (metro-explainer).
    await page.goto(`${origin}/styled/`);
    await heading(page, projectName);
    await waitForPreset(page, "metro");
    const primaryAfterReload = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()
    );
    assert.equal(primaryAfterReload, primaryMetro);

    // Dark mode toggle changes background token.
    const bgLight = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--background").trim()
    );
    await page.evaluate(() => {
      localStorage.setItem("themeMode", "dark");
      document.documentElement.classList.toggle("dark", true);
    });
    const bgDark = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--background").trim()
    );
    assert.notEqual(bgDark, bgLight);
  });

  browserTest("playback completes unattended and hands off to another surface", {}, async (page) => {
    await page.goto(`${origin}/first/?scenario=handoff-request&play=1`);
    const guide = page.getByRole("complementary", { name: "Hand off an approved request" });
    await guide.getByText(/Scenario complete/).waitFor();
    await heading(page, "Replace the meeting room display");
    await status(page, "Approved");
    assert.ok(
      await page.evaluate(() => Object.keys(localStorage).some((key) => key.startsWith("basecoat-handoff-"))),
      "the completed chapter should leave a handoff snapshot",
    );

    const field = await page.context().newPage();
    await field.goto(`${origin}/first/?handoff`);
    await heading(field, "Replace the meeting room display");
    await status(field, "Approved");
    const handoffGuide = field.getByRole("complementary", { name: "Handoff" });
    await handoffGuide.getByText("Continue in the field app").waitFor();
    assert.equal(new URL(field.url()).hash, "#/requests/demo-101");
  });

  browserTest("playback skips a control that is not on the screen", {}, async (page) => {
    await page.goto(`${origin}/first/?scenario=resilient-playback&play=1`);
    const guide = page.getByRole("complementary", { name: "Playback with a missing control" });
    await guide.getByText(/Scenario complete/).waitFor();
    await heading(page, "Update visitor instructions");
    await status(page, "Approved");
  });

  browserTest("dev picker switches density and the choice persists", {}, async (page) => {
    await page.goto(`${origin}/first/?dev`);
    await heading(page, projectName);
    assert.equal(await page.locator("html").getAttribute("data-density"), "comfortable");

    await page.getByRole("combobox", { name: "Density", exact: true }).selectOption("dense");
    assert.equal(await page.locator("html").getAttribute("data-density"), "dense");
    const rowPadding = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--proto-row-pad").trim()
    );
    assert.notEqual(rowPadding, "0.85rem");

    await page.goto(`${origin}/first/`);
    await heading(page, projectName);
    assert.equal(await page.locator("html").getAttribute("data-density"), "dense");
  });
});
