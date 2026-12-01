#!/usr/bin/env node
// Plugin entry point for markdown-preview.
//
// node_modules is not committed, and every plugin update lands in a fresh
// folder. Dependencies therefore live in the plugin's data folder
// (${CLAUDE_PLUGIN_DATA}, passed as the first argument), which survives
// updates: they are installed on first run and again only when
// package-lock.json changes. Run without that argument (from a checkout),
// they are installed next to this file instead. npm output goes to stderr
// only: stdout is the MCP stdio channel.
const { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");

const root = __dirname;
const arg = process.argv[2];
// An unsubstituted "${CLAUDE_PLUGIN_DATA}" means the host did not provide one.
const depsDir = (arg && !arg.includes("${") && arg) || process.env.CLAUDE_PLUGIN_DATA || root;
const modules = join(depsDir, "node_modules");

// Copy of the lockfile the installed tree was built from, written after a
// successful install, so an interrupted install is retried.
const marker = join(modules, ".installed-lock");
const lock = readFileSync(join(root, "package-lock.json"), "utf8");
const installed = existsSync(marker) ? readFileSync(marker, "utf8") : null;

if (installed !== lock) {
  console.error(`[markdown-preview] installing dependencies into ${depsDir} (first run, or dependencies changed)...`);
  if (depsDir !== root) {
    mkdirSync(depsDir, { recursive: true });
    for (const file of ["package.json", "package-lock.json"]) copyFileSync(join(root, file), join(depsDir, file));
  }
  rmSync(marker, { force: true });
  // One command string (args are fixed literals): npm is npm.cmd on Windows and
  // needs a shell, and passing an args array with shell:true is deprecated.
  const result = spawnSync("npm ci --omit=dev --ignore-scripts --no-audit --no-fund", {
    cwd: depsDir,
    stdio: ["ignore", 2, 2],
    shell: true,
  });
  if (result.status !== 0) {
    console.error(
      `[markdown-preview] "npm ci" failed (exit ${result.status}). ` +
        `Run "npm ci --omit=dev" by hand in ${depsDir}, then restart.`
    );
    process.exit(1);
  }
  writeFileSync(marker, lock);
}

if (depsDir !== root) {
  // server.js sits in the plugin folder, so its require() calls only reach the
  // data folder through NODE_PATH; _initPaths re-reads it for this process.
  process.env.NODE_PATH = [modules, process.env.NODE_PATH].filter(Boolean).join(require("node:path").delimiter);
  require("node:module").Module._initPaths();
  // Point the renderer at this md2pdf unless the user chose their own entry.
  const md2pdf = join(modules, "@amitdevx", "md2pdf", "dist", "cli", "index.js");
  const chosen = process.env.MD2PDF_PATH || "";
  if (!(chosen.toLowerCase().endsWith(".js") && existsSync(chosen))) process.env.MD2PDF_PATH = md2pdf;
}

require("./server.js");
