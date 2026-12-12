#!/usr/bin/env node
import { parseArgs } from "node:util";
import { resolve, join, basename, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { config, connect } from "./connection/mcp.mjs";
import { inventory } from "./extraction/export.mjs";
import { publish } from "./extraction/publish.mjs";
import { file, load, query, select } from "./analysis/snapshot.mjs";
import { screenshot } from "./verification/browser.mjs";

const help = `penpot-spec <command> [--out PATH] (default ./penpot-spec)
  setup | doctor                    local configuration checks
  status | sessions                 read active Penpot inventory
  export --final [--svg] [--assets] first approved snapshot
  sync --final [--refresh]          approved revision, backup included
  list | validate | tokens | rebuild | assets [BOARD]
  inspect BOARD | search TEXT       offline (BOARD = slug or id)
  verify BOARD (--actual PNG | --url URL [--wait SELECTOR])
      [--report NEW_DIR] [--tolerance 0..255]
Online commands accept --session ID when supported. Use PENPOT_MCP_URL for CLI access.`;
const print = (x) =>
  console.log(typeof x === "string" ? x : JSON.stringify(x, null, 2));
async function main() {
  const options = {};
  for (const key of [
    "out",
    "actual",
    "url",
    "wait",
    "report",
    "tolerance",
    "session",
  ])
    options[key] = { type: "string" };
  for (const key of ["help", "final", "refresh", "svg", "assets"])
    options[key] = { type: "boolean" };
  const {
    values: v,
    positionals: [cmd, key, ...extra],
  } = parseArgs({ options, allowPositionals: true });
  if (!cmd || v.help) return help;
  if (
    extra.length ||
    (key && !["inspect", "search", "assets", "verify"].includes(cmd))
  )
    throw Error("Unexpected argument");
  v.out = resolve(v.out || "penpot-spec");
  if (["doctor", "setup"].includes(cmd)) {
    const { source } = config();
    return {
      source: source ?? null,
      node: process.version,
      chrome: existsSync(process.env.CHROME_PATH || "/usr/bin/google-chrome"),
      pillow: spawnSync("python3", ["-c", "import PIL"]).status === 0,
      instructions:
        "Set PENPOT_MCP_URL privately for the official endpoint if needed. Open Penpot → MCP → Connect. Run status. OAuth credentials stay in the host client.",
    };
  }
  if (["status", "sessions", "export", "sync"].includes(cmd)) {
    if (["export", "sync"].includes(cmd) && !v.final)
      throw Error("Approved designs only. Supply --final.");
    const mcp = await connect(v.session);
    if (cmd === "sessions") {
      const tool = mcp.tools.find((t) => t.name === "list_sessions");
      if (tool) return mcp.call(tool.name);
      return {
        supported: false,
        message: "Use status to inspect the active page.",
      };
    }
    await mcp.call("high_level_overview");
    if (cmd === "status") return inventory(mcp);
    return publish(mcp, cmd, v);
  }
  const m = load(v.out);
  if (cmd !== "verify") return query(v.out, m, cmd, key);
  const row = select(m, key),
    ref = file(v.out, row.png);
  const tol = Number(v.tolerance ?? 0);
  if (!Number.isInteger(tol) || tol < 0 || tol > 255 || !!v.actual === !!v.url)
    throw Error("Choose --actual or --url and integer tolerance 0..255");
  const dir = resolve(
    v.report ||
      join("visual-report", basename(row.json, ".json"), String(Date.now())),
  );
  if (!relative(v.out, dir).startsWith("..") || existsSync(dir))
    throw Error("Choose a new report folder outside the snapshot");
  const img = readFileSync(ref);
  const actual = v.actual
    ? readFileSync(v.actual)
    : await screenshot(
        v.url,
        img.readUInt32BE(16),
        img.readUInt32BE(20),
        v.wait,
      );
  mkdirSync(dir, { recursive: true });
  const path = join(dir, "actual.png");
  writeFileSync(path, actual, { flag: "wx" });
  const py = fileURLToPath(
    new URL("./verification/compare.py", import.meta.url),
  );
  const result = spawnSync("python3", [py, ref, path, dir, String(tol)], {
    encoding: "utf8",
  });
  if (result.status !== 0)
    throw Error(result.stderr || "Check Python 3 and Pillow");
  const report = JSON.parse(result.stdout);
  if (report.different) process.exitCode = 2;
  return { dir, ...report };
}
main()
  .then(print)
  .catch((e) => {
    console.error(
      String(e.message)
        .replace(/https?:\/\/\S+/gi, "[endpoint]")
        .replace(/userToken=\S+/gi, "[masked]"),
    );
    process.exitCode = 1;
  });
