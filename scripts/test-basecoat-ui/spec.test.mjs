import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const checkSpec = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/scripts/check-spec.mjs", import.meta.url),
);
const variation = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/scripts/variation.mjs", import.meta.url),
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

  test("rejects a combination that rules.json forbids", async () => {
    const directory = await mkdtemp(join(tmpdir(), "design-rules-"));
    const spec = JSON.parse(await readFile(fixture("design.json"), "utf8"));
    Object.assign(spec, { layout: "command-center", signature: "metro-line" });
    spec.intent.tone = "playful";
    spec.style.preset = "clinical";
    const path = join(directory, "design.json");
    await writeFile(path, JSON.stringify(spec));

    const result = spawnSync("node", [checkSpec, path, "--out", join(directory, "DESIGN.md")], {
      encoding: "utf8",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /command-center-monitor/);
    assert.match(result.stderr, /playful-no-clinical/);
    assert.match(result.stderr, /metro-line-needs-metro/);
  });

  test("variation mode writes specs that differ on at least two axes", async () => {
    const directory = await mkdtemp(join(tmpdir(), "design-variants-"));
    const result = spawnSync(
      "node",
      [variation, fixture("design.json"), "--count", "3", "--seed", "7", "--out-dir", directory],
      { encoding: "utf8" },
    );
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /every pair differs on at least [2-9] axes/);

    const variants = [];
    for (const index of [1, 2, 3]) {
      variants.push(JSON.parse(await readFile(join(directory, `design-${index}.json`), "utf8")));
    }
    const axes = (item) => [item.style.preset, item.layout, item.density, item.signature];
    for (let left = 0; left < variants.length; left += 1) {
      for (let right = left + 1; right < variants.length; right += 1) {
        const a = axes(variants[left]);
        const b = axes(variants[right]);
        const difference = a.filter((value, index) => value !== b[index]).length;
        assert.ok(difference >= 2, `variants ${left + 1} and ${right + 1} differ on ${difference} axes`);
      }
    }
  });
});
