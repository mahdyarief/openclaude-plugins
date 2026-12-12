import {
  existsSync,
  readFileSync,
  writeFileSync,
  statSync,
  realpathSync,
  renameSync,
} from "node:fs";
import { join, relative, basename } from "node:path";
import { createHash } from "node:crypto";
import { walk, statsFor, globalAggregates } from "./stats.mjs";

export function file(dir, path) {
  if (
    !/^(json|png|svg|assets)\/[\w.-]+\.(json|png|svg)$/.test(path) ||
    relative(realpathSync(dir), realpathSync(join(dir, path))).startsWith("..")
  )
    throw Error("Invalid snapshot path");
  return join(dir, path);
}
export function read(dir, row) {
  return JSON.parse(readFileSync(file(dir, row.json), "utf8"));
}
export function load(dir) {
  const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  if (!m.boards?.length || m.boards.length !== m.source.boardCount)
    throw Error("Invalid board count");
  for (const field of ["id", "json", "png"]) {
    if (new Set(m.boards.map((b) => b[field])).size !== m.boards.length)
      throw Error("Duplicate " + field);
  }
  for (const r of m.boards) {
    if (
      !/^json\/[\w.-]+\.json$/.test(r.json) ||
      !/^png\/[\w.-]+\.png$/.test(r.png)
    )
      throw Error("Invalid board path");
  }
  return m;
}
export function select(m, key) {
  const row = m.boards.find(
    (r) => r.id === key || basename(r.json, ".json") === key,
  );
  if (!row) throw Error("Use an exact board ID or slug from list");
  return row;
}
export function analyze(dir, m) {
  const trees = [];
  for (const r of m.boards) {
    const { board, tree } = read(dir, r);
    if (board.id !== r.id || tree.id !== r.id || board.name !== r.name)
      throw Error("Board mismatch " + r.json);
    if (
      r.hash &&
      createHash("sha256").update(JSON.stringify(tree)).digest("hex") !== r.hash
    )
      throw Error("Changed tree " + r.json);
    const png = readFileSync(file(dir, r.png));
    if (
      png.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
      png.toString("ascii", png.length - 8, png.length - 4) !== "IEND" ||
      png.readUInt32BE(16) !== Math.round(tree.w) ||
      png.readUInt32BE(20) !== Math.round(tree.h)
    )
      throw Error("Invalid PNG or dimensions " + r.png);
    if (r.svg && !readFileSync(file(dir, r.svg), "utf8").includes("<svg"))
      throw Error("Invalid SVG");
    for (const a of r.assets ?? [])
      if (!statSync(file(dir, a.path)).size) throw Error("Empty asset");
    const { texts, ...stats } = statsFor(tree);
    Object.assign(r, stats, {
      textCount: texts.length,
      pngBytes: png.length,
      width: tree.w,
      height: tree.h,
    });
    trees.push(tree);
  }
  m.global = Object.fromEntries(
    Object.entries(globalAggregates(trees)).map(([k, v]) => [
      k,
      Object.fromEntries(v),
    ]),
  );
  return m;
}
export function save(dir, m) {
  analyze(dir, m);
  const manifest = join(dir, "manifest.json");
  writeFileSync(manifest + ".new", JSON.stringify(m, null, 2) + "\n", {
    flag: "wx",
  });
  renameSync(manifest + ".new", manifest);
  if (!existsSync(join(dir, "README.md")))
    writeFileSync(
      join(dir, "README.md"),
      [
        "# " + m.source.penpotFile + " / " + m.source.pageName,
        "",
        "Use manifest.json for observed styles and board IDs. Inspect each JSON tree against its PNG at 1×. Revise in Penpot and sync only after approval.",
        "",
        ...m.boards.map(
          (r) =>
            "- [" +
            r.name +
            "](" +
            r.json +
            ") · [PNG](" +
            r.png +
            ") · " +
            r.width +
            " × " +
            r.height,
        ),
      ].join("\n") + "\n",
    );
}
export function query(dir, m, command, key) {
  switch (command) {
    case "list":
      return m.boards.map((r) => ({
        id: r.id,
        name: r.name,
        slug: basename(r.json, ".json"),
      }));
    case "tokens":
      return m.global;
    case "inspect":
      return read(dir, select(m, key));
    case "assets":
      return (key ? [select(m, key)] : m.boards).map((r) => ({
        id: r.id,
        png: r.png,
        svg: r.svg,
        assets: r.assets ?? [],
        fonts: r.fonts,
      }));
    case "search":
      if (!key) throw Error("Supply search text");
      return m.boards.flatMap((r) =>
        walk(read(dir, r).tree)
          .filter((n) =>
            [n.name, n.text?.characters].some((s) =>
              s?.toLowerCase().includes(key.toLowerCase()),
            ),
          )
          .map((n) => ({
            board: r.json,
            id: n.id,
            name: n.name,
            text: n.text?.characters,
          })),
      );
    case "validate":
      analyze(dir, m);
      return { valid: true, count: m.boards.length };
    case "rebuild":
      save(dir, m);
      return { rebuilt: m.boards.length };
    default:
      throw Error("Unknown command");
  }
}
