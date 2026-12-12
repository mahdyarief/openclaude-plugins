import { SERIALIZE_JS } from "./tree.mjs";
import { slugify, statsFor, walk } from "../analysis/stats.mjs";
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

export async function inventory(mcp) {
  const source = await mcp.execute(`
    const page=penpot.currentPage, file=penpot.currentFile;
    const boards=[],nestedBoardsExcluded=[];
    function visit(s,depth,parentName){
      if(s.type==='board'){
        const b={id:s.id,name:s.name,x:s.x,y:s.y,w:s.width,h:s.height,depth:depth+1,parentName};
        (depth?nestedBoardsExcluded:boards).push(b);
        depth++;parentName=s.name;
      }
      for(const c of s.children||[]) visit(c,depth,parentName);
    }
    for(const s of page.root.children) visit(s,0,null);
    return {penpotFile:file.name,fileId:file.id,pageName:page.name,pageId:page.id,boards,nestedBoardsExcluded};
  `);
  if (!source?.fileId || !source.pageId)
    throw Error("Open a design file first");
  return source;
}

async function image(mcp, shapeId, format) {
  const parts = await mcp.call("export_shape", {
    shapeId,
    format,
    mode: "shape",
  });
  const img = parts.find((p) => p.type === "image");
  const data = img
    ? Buffer.from(img.data, "base64")
    : Buffer.from(parts.find((p) => p.type === "text")?.text ?? "");
  if (
    format === "svg"
      ? !data.toString().includes("<svg")
      : data.toString("hex", 0, 8) !== "89504e470d0a1a0a"
  )
    throw Error("Invalid " + format + " export " + shapeId);
  return data;
}
export async function capture(mcp, dir, previous, options) {
  const initial = await inventory(mcp);
  const { boards, ...source } = initial;
  if (!boards.length) throw Error("No boards on page");
  if (
    previous &&
    ["fileId", "pageId"].some((k) => previous.source[k] !== source[k])
  )
    throw Error("File or page differs from previous snapshot");
  if (new Set(boards.map((b) => b.id)).size !== boards.length)
    throw Error("Duplicate board ID");
  const svg = options.svg || previous?.source.svg || false;
  const assets = options.assets || previous?.source.assets || false;
  for (const sub of [
    "png",
    "json",
    ...(svg ? ["svg"] : []),
    ...(assets ? ["assets"] : []),
  ])
    mkdirSync(join(dir, sub));
  const names = new Set(),
    rows = [],
    changes = { added: [], updated: [], unchanged: [], removed: [] };
  for (const b of boards) {
    const old = previous?.boards.find((r) => r.id === b.id);
    let slug = old?.json.slice(5, -5) || slugify(b.name) || "board";
    if (
      names.has(slug) ||
      (!old &&
        previous?.boards.some((r) => r.json === "json/" + slug + ".json"))
    )
      slug += "-" + slugify(b.id);
    if (names.has(slug)) throw Error("Duplicate filename");
    names.add(slug);
    console.error(names.size + "/" + boards.length, slug);
    const tree = await mcp.execute(
      SERIALIZE_JS +
        "\nreturn ser(findBoard(penpot.currentPage.root," +
        JSON.stringify(b.id) +
        "));",
    );
    if (tree?.id !== b.id) throw Error("Board changed during export");
    const hash = createHash("sha256")
      .update(JSON.stringify(tree))
      .digest("hex");
    const row = {
      id: b.id,
      name: b.name,
      json: "json/" + slug + ".json",
      png: "png/" + slug + ".png",
      hash,
    };
    if (svg) row.svg = "svg/" + slug + ".svg";
    const reuse = old?.hash === hash && !options.refresh;
    const board = { id: b.id, name: b.name, x: b.x, y: b.y };
    writeFileSync(
      join(dir, row.json),
      JSON.stringify({ board, tree, stats: statsFor(tree) }, null, 1),
    );
    async function save(id, rel, format) {
      const target = join(dir, rel);
      if (
        reuse &&
        [old.png, old.svg, ...(old.assets ?? []).map((a) => a.path)].includes(
          rel,
        ) &&
        existsSync(join(options.out, rel))
      )
        copyFileSync(join(options.out, rel), target);
      else writeFileSync(target, await image(mcp, id, format));
    }
    await save(b.id, row.png, "png");
    if (svg) await save(b.id, row.svg, "svg");
    if (assets) {
      row.assets = [];
      for (const n of walk(tree)) {
        const format = n.fills?.some((f) => f.image)
          ? "png"
          : ["path", "svg-raw"].includes(n.type)
            ? "svg"
            : null;
        if (!format) continue;
        const path = "assets/" + slugify(n.id) + "." + format;
        await save(n.id, path, format);
        row.assets.push({ id: n.id, path });
      }
    }
    changes[!old ? "added" : reuse ? "unchanged" : "updated"].push(b.id);
    rows.push(row);
  }
  if (JSON.stringify(initial) !== JSON.stringify(await inventory(mcp)))
    throw Error("Inventory changed during export");
  changes.removed = (previous?.boards ?? [])
    .filter((r) => !rows.some((b) => b.id === r.id))
    .map((r) => r.id);
  return {
    source: {
      ...source,
      svg,
      assets,
      boardSize: "any",
      exportedAt: new Date().toISOString(),
      stage: "final",
      boardCount: rows.length,
    },
    boards: rows,
    changes,
  };
}
