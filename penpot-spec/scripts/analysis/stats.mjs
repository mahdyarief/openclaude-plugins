// Adapted from joegreen-html/scripts/penpot-dump.mjs
export const walk = (node, out = []) => {
  out.push(node);
  for (const c of node.children || []) walk(c, out);
  return out;
};
// Stable sort by count desc; ties keep first-seen (traversal) order, matching the frozen artifacts.
const sortedEntries = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);
const sortedObj = (map) => Object.fromEntries(sortedEntries(map));

export function statsFor(tree) {
  const nodes = walk(tree);
  const typeCounts = {};
  const colors = new Map();
  const fonts = new Map();
  const texts = [];
  const bump = (m, k) =>
    k != null && k !== "" ? m.set(k, (m.get(k) || 0) + 1) : null;
  const visit = (node, path) => {
    typeCounts[node.type] = (typeCounts[node.type] || 0) + 1;
    for (const f of node.fills || []) bump(colors, f.color);
    for (const s of node.strokes || []) bump(colors, s.color);
    if (node.type === "text" && node.text) {
      const t = node.text;
      bump(
        fonts,
        `${t.fontFamily} ${t.fontSize}/${t.fontWeight} lh=${t.lineHeight}`,
      );
      texts.push({
        path,
        characters: t.characters ?? "",
        font: `${t.fontFamily} ${t.fontSize}/${t.fontWeight}`,
      });
    }
    for (const c of node.children || []) visit(c, `${path}/${c.name}`);
  };
  visit(tree, `/${tree.name}`);
  return {
    shapeCount: nodes.length,
    typeCounts,
    colors: sortedObj(colors),
    fonts: sortedObj(fonts),
    texts,
  };
}

export function globalAggregates(trees) {
  const colors = new Map(),
    fonts = new Map(),
    textStyles = new Map(),
    radiusValues = new Map();
  const bump = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  for (const tree of trees) {
    for (const n of walk(tree)) {
      for (const f of n.fills || []) if (f.color) bump(colors, f.color);
      for (const s of n.strokes || []) if (s.color) bump(colors, s.color);
      if (n.radius)
        for (const v of Object.values(n.radius))
          if (v !== 0) bump(radiusValues, String(v));
      if (n.type === "text" && n.text) {
        const t = n.text;
        bump(
          fonts,
          `${t.fontFamily} ${t.fontSize}/${t.fontWeight} lh=${t.lineHeight}`,
        );
        const color = (n.fills || [])[0]?.color || "";
        bump(
          textStyles,
          `${t.fontFamily} ${t.fontSize}/${t.fontWeight} lh=${t.lineHeight} ls=${t.letterSpacing} color=${color} align=${t.align}`,
        );
      }
    }
  }
  return {
    colors: sortedEntries(colors),
    fonts: sortedEntries(fonts),
    textStyles: sortedEntries(textStyles),
    radiusValues: sortedEntries(radiusValues),
  };
}

export const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/[·—–]/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
