const fs = require("node:fs");
const path = require("node:path");

const THEMES = require("./themes.js");

const PLUGIN_ROOT = path.resolve(__dirname, "..");

// Text returned by the list_themes tool: one block per theme with its
// description, the structural conventions it expects, and the sample that
// doubles as a template.
function listThemes() {
  const lines = [`${Object.keys(THEMES).length} themes available:`];
  for (const [name, config] of Object.entries(THEMES)) {
    lines.push("");
    lines.push(`${name} — ${config.description}`);
    if (config.conventions && config.conventions.length) {
      lines.push(`  Konvensi: ${config.conventions.join("; ")}`);
    }
    const sample = path.join(PLUGIN_ROOT, "previews", "samples", `${name}.md`);
    const template = fs.existsSync(sample)
      ? path.posix.join("previews", "samples", `${name}.md`)
      : path.posix.join("previews", "sample.md");
    lines.push(`  Templat: ${template}`);
  }
  return lines.join("\n");
}

module.exports = { listThemes };
