#!/usr/bin/env node
// Plugin entry point for markdown-preview.
//
// node_modules is not committed, and every plugin update lands in a fresh
// folder, so a new install has no dependencies and server.js cannot load. On
// first run this installs them, then starts the MCP server. npm output goes to
// stderr only: stdout is the MCP stdio channel.
const { existsSync, writeFileSync } = require("node:fs");
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");

// Written after a successful install, so an interrupted one is retried.
const stamp = join(__dirname, "node_modules", ".plugin-deps-installed");

if (!existsSync(stamp)) {
  console.error("[markdown-preview] installing dependencies (first run after install or update)...");
  // One command string (args are fixed literals): npm is npm.cmd on Windows and
  // needs a shell, and passing an args array with shell:true is deprecated.
  const result = spawnSync("npm install --omit=dev --ignore-scripts --no-audit --no-fund", {
    cwd: __dirname,
    stdio: ["ignore", 2, 2],
    shell: true,
  });
  if (result.status !== 0) {
    console.error(
      `[markdown-preview] "npm install" failed (exit ${result.status}). ` +
        `Run it by hand in ${__dirname}, then restart.`
    );
    process.exit(1);
  }
  writeFileSync(stamp, "");
}

require("./server.js");
