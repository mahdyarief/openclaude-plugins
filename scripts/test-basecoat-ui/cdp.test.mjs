import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const scaffold = fileURLToPath(new URL(
  "../../basecoat-ui/skills/basecoat-prototype/scripts/scaffold.py",
  import.meta.url,
));
const shoot = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/scripts/shoot.mjs", import.meta.url),
);
const types = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
};

let root;
let server;
let origin;

async function serve(request, response) {
  const path = new URL(request.url, "http://127.0.0.1").pathname;
  const file = resolve(root, `.${path}${path.endsWith("/") ? "index.html" : ""}`);
  const type = types[extname(file)];
  if (!file.startsWith(root + sep) || !type) {
    response.writeHead(404).end();
    return;
  }
  try {
    response.writeHead(200, { "Content-Type": type }).end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
}

// The static server lives in this process, so the screenshot run must not block the event loop.
function runShoot(args, url = origin + "/") {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [shoot, url, "--out", join(root, "shots"), ...args], {
      timeout: 120000,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

before(async () => {
  root = await mkdtemp(join(tmpdir(), "basecoat-cdp-"));
  execFileSync("python3", [scaffold, join(root, "app"), "--name", "Screenshot <project>"], {
    stdio: ["ignore", "ignore", "inherit"],
  });
  server = createServer(serve);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${server.address().port}/app`;
});

after(async () => {
  try {
    if (server?.listening) await new Promise((done) => server.close(done));
  } finally {
    if (root) await rm(root, { recursive: true, force: true });
  }
});

describe("cdp shoot", () => {
  test("writes the light and dark matrix without console errors", async () => {
    const result = await runShoot(["--sizes", "1280,390", "--wait-for", "h1"]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /OK: 4 shots/);

    for (const [width, theme] of [[1280, "light"], [1280, "dark"], [390, "light"], [390, "dark"]]) {
      const file = join(root, "shots", `shot-${width}-${theme}.png`);
      const image = await readFile(file);
      assert.deepEqual([...image.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      assert.ok(image.length > 10_000, `${file} looks empty`);
    }
  });

  test("fails the run when the page logs an error", async () => {
    await writeFile(
      join(root, "app", "error.html"),
      '<!doctype html><html><body><h1>Broken</h1><script>console.error("boom from the page")</script></body></html>',
    );
    const result = await runShoot(["--sizes", "1280", "--wait-for", "h1"], `${origin}/error.html`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /boom from the page/);
  });
});
