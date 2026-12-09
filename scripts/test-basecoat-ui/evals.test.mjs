import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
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
const briefs = fileURLToPath(
  new URL("../../basecoat-ui/skills/basecoat/evals/briefs/", import.meta.url),
);

describe("design evals", () => {
  test("every fixed brief passes the spec gate", async () => {
    const files = (await readdir(briefs)).filter((name) => name.endsWith(".json")).sort();
    assert.equal(files.length, 7, `expected 7 briefs, found ${files.join(", ")}`);

    const directory = await mkdtemp(join(tmpdir(), "design-evals-"));
    for (const file of files) {
      const result = spawnSync(
        "node",
        [checkSpec, join(briefs, file), "--out", join(directory, `${file}.md`)],
        { encoding: "utf8" },
      );
      assert.equal(result.status, 0, `${file}\n${result.stderr}`);
      const markdown = await readFile(join(directory, `${file}.md`), "utf8");
      assert.match(markdown, /## Pages/);
    }
  });

  test("a brief can be varied without leaving the registries", async () => {
    const directory = await mkdtemp(join(tmpdir(), "design-eval-variants-"));
    const result = spawnSync(
      "node",
      [
        variation,
        join(briefs, "warehouse-print.json"),
        "--count",
        "3",
        "--seed",
        "11",
        "--out-dir",
        directory,
      ],
      { encoding: "utf8" },
    );
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /every pair differs on at least [2-9] axes/);
  });
});
