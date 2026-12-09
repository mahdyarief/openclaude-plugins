import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const checkSpec = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/scripts/check-spec.mjs", import.meta.url),
);
const fixture = (name) => fileURLToPath(new URL(`./fixtures/spec/${name}`, import.meta.url));

describe("check-spec", () => {
  test("rejects an unknown preset and a density that does not fit the mode", () => {
    const result = spawnSync("node", [checkSpec, fixture("invalid.json"), "--out", join(tmpdir(), "never.md")], {
      encoding: "utf8",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /style\.preset: unknown preset/);
    assert.match(result.stderr, /density: dense does not fit present mode/);
  });

  test("writes DESIGN.md with the preset and operational tokens", async () => {
    const directory = await mkdtemp(join(tmpdir(), "design-spec-"));
    const out = join(directory, "DESIGN.md");
    const result = spawnSync("node", [checkSpec, fixture("design.json"), "--out", out], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);

    const markdown = await readFile(out, "utf8");
    assert.match(markdown, /Preset: `corporate`/);
    assert.match(markdown, /`--table-header`/);
    assert.match(markdown, /\| overview \| dashboard-03 \|/);
    assert.match(markdown, /Edit design\.json and rerun/);
  });
});
