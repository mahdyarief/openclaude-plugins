import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const lint = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/scripts/lint-html.mjs", import.meta.url),
);
const fixture = (name) => fileURLToPath(new URL(`./fixtures/lint/${name}`, import.meta.url));

function run(args) {
  return spawnSync("node", [lint, ...args], { encoding: "utf8" });
}

describe("lint-html", () => {
  test("rejects each rule in the bad fixture", () => {
    const result = run([fixture("bad.html")]);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    for (const rule of ["space-x", "raw-color", "glyph-icon", "numeric-td"]) {
      assert.match(result.stderr, new RegExp(rule));
    }
  });

  test("component CSS passes only through a recorded exception", () => {
    const without = run([fixture("print.html")]);
    assert.equal(without.status, 1);
    assert.match(without.stderr, /component-css/);

    const withAllow = run([fixture("print.html"), `--allow=${fixture("allow.json")}`]);
    assert.equal(withAllow.status, 0, withAllow.stderr);
    assert.match(withAllow.stdout, /lint clean/);
  });

  test("an exception without a reason or date is refused", async () => {
    const directory = await mkdtemp(join(tmpdir(), "lint-allow-"));
    const incomplete = join(directory, "allow.json");
    await writeFile(incomplete, JSON.stringify([{ rule: "component-css", value: ".print-sheet" }]));
    const result = run([fixture("print.html"), `--allow=${incomplete}`]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /need rule, date and reason/);
  });
});
