import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { publish } from "../../scripts/extraction/publish.mjs";
import { load, query } from "../../scripts/analysis/snapshot.mjs";

const cli = fileURLToPath(new URL("../../scripts/cli.mjs", import.meta.url));
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "penpot-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out = join(dir, "snapshot");
  const png = spawnSync("python3", [
    "-c",
    'from PIL import Image;import sys;Image.new("RGB",(2,3)).save(sys.stdout.buffer,"PNG")',
  ]).stdout;
  const boards = ["a", "b"].map((id) => ({
    type: "board",
    name: "Same",
    id,
    w: 2,
    h: 3,
    children: [{ id: "layer-" + id, type: "path", name: "Icon" }],
  }));
  const inv = {
    fileId: "file",
    pageId: "page",
    penpotFile: "Test",
    pageName: "Test",
    boards,
  };
  const mcp = {
    images: 0,
    async execute(code) {
      return code.includes("return ser(")
        ? boards.find((b) => code.endsWith('"' + b.id + '"));'))
        : inv;
    },
    async call(name, { format }) {
      this.images++;
      return format === "svg"
        ? [{ type: "text", text: "<svg/>" }]
        : [{ type: "image", data: png.toString("base64") }];
    },
  };
  const run = (...args) =>
    spawnSync(process.execPath, [cli, ...args, "--out", out], {
      encoding: "utf8",
    });
  return {
    dir,
    out,
    boards,
    inv,
    mcp,
    run,
    opts: { out, final: true, svg: true, assets: true },
  };
}
test("approval, duplicate names, offline queries, incremental sync and rollback", async (t) => {
  const { mcp, opts, out, run, boards, inv } = fixture(t);
  await assert.rejects(publish(mcp, "export", { out }), /approved/);
  await publish(mcp, "export", opts);
  assert.equal(mcp.images, 6);
  const m = load(out);
  assert.equal(m.boards[1].json, "json/same-b.json");
  assert.equal(query(out, m, "search", "icon").length, 2);
  for (const args of [
    ["list"],
    ["inspect", "same"],
    ["tokens"],
    ["assets"],
    ["validate"],
    ["rebuild"],
  ])
    assert.equal(run(...args).status, 0);
  await assert.rejects(publish(mcp, "export", opts), /exists/);
  inv.pageId = "other";
  await assert.rejects(publish(mcp, "sync", opts), /differs/);
  inv.pageId = "page";
  boards[0].name = "New";
  const { changes, backup } = await publish(mcp, "sync", opts);
  assert.equal(mcp.images, 9);
  assert.deepEqual(changes.unchanged, ["b"]);
  assert.equal(load(backup).boards[0].name, "Same");
  boards.shift();
  mcp.call = async () => {
    throw Error("disconnected");
  };
  await assert.rejects(
    publish(mcp, "sync", { ...opts, refresh: true }),
    /disconnected/,
  );
  assert.equal(load(out).boards.length, 2);
  assert.equal(load(out).boards[0].name, "New");
});
test("image verification detects one pixel, tolerance and size mismatch", async (t) => {
  const { mcp, opts, out, dir, run } = fixture(t);
  await publish(mcp, "export", opts);
  const actual = join(dir, "actual.png");
  const check = (name, tol = "0") =>
    run(
      "verify",
      "same",
      "--actual",
      actual,
      "--report",
      join(dir, name),
      "--tolerance",
      tol,
    );
  writeFileSync(actual, readFileSync(join(out, "png/same.png")));
  assert.equal(check("equal").status, 0);
  spawnSync("python3", [
    "-c",
    "from PIL import Image;import sys;p=sys.argv[1];i=Image.open(p);i.putpixel((0,1),(2,0,0));i.save(p);i.resize((3,3)).save(sys.argv[2])",
    actual,
    actual + ".png",
  ]);
  const result = check("changed");
  assert.equal(result.status, 2);
  assert.equal(JSON.parse(result.stdout).different, 1);
  assert.ok(existsSync(join(dir, "changed", "comparison.png")));
  assert.equal(check("tolerant", "2").status, 0);
  writeFileSync(actual, readFileSync(actual + ".png"));
  assert.match(check("bad").stderr, /Size mismatch/);
});
