import {
  mkdirSync,
  mkdtempSync,
  existsSync,
  renameSync,
  rmSync,
} from "node:fs";
import { dirname } from "node:path";
import { load, save, analyze } from "../analysis/snapshot.mjs";
import { capture } from "./export.mjs";

export async function publish(mcp, mode, opts) {
  if (!opts.final)
    throw Error("Only export an approved Penpot design. Use --final.");
  const out = opts.out;
  if (mode === "export" && existsSync(out))
    throw Error("Destination already exists. Use sync for approved revisions.");
  const previous = mode === "sync" ? analyze(out, load(out)) : null;
  mkdirSync(dirname(out), { recursive: true });
  const stage = mkdtempSync(out + ".stage-");
  try {
    const { changes, ...manifest } = await capture(mcp, stage, previous, opts);
    save(stage, manifest);
    const backup = previous ? out + ".previous-" + Date.now() : null;
    if (previous) renameSync(out, backup);
    try {
      renameSync(stage, out);
    } catch (err) {
      if (previous) renameSync(backup, out);
      throw err;
    }
    return { out, backup, changes, count: manifest.boards.length };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
