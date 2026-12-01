---
title: "Dependensi markdown-preview dipasang ke folder data plugin, bukan global"
author: Mahdy
date: 2026-12-01
branch: main
id: l-cc6e1e16
scope: repo
status: active
src: agent
touches:
  - markdown-preview/launch.cjs
  - markdown-preview/.mcp.json
  - markdown-preview/lib/render-pdf.js
  - markdown-preview/package.json
---

## Decided
Dependensi `markdown-preview` dipasang oleh `launch.cjs` ke `${CLAUDE_PLUGIN_DATA}` (diteruskan sebagai argumen pertama di `.mcp.json`) dengan `npm ci`, dan hanya dipasang ulang bila `package-lock.json` berubah. Folder plugin diganti tiap pembaruan dan tidak pernah membawa `node_modules`, sedangkan folder data bertahan. `server.js` menemukan modulnya lewat `NODE_PATH` yang disetel `launch.cjs` lalu dibaca ulang dengan `Module._initPaths()`; md2pdf ditunjuk lewat `MD2PDF_PATH`.
`package.json` sengaja tanpa `version`: versi hanya ada di `.claude-plugin/plugin.json`, supaya `package.json` dan lockfile tidak berubah tiap rilis dan tidak memicu instalasi ulang.

## Tried and ruled out
- Memasang ke folder plugin (`node_modules` di samping `server.js`): bekerja, tetapi tiap naik versi memasang ulang semuanya.
- `npm install -g @amitdevx/md2pdf` saat plugin dipasang: mengubah npm global tiap pengguna, bisa gagal karena izin, dan versinya tidak terkunci.
- `require.resolve("@amitdevx/md2pdf/package.json")` untuk menemukan md2pdf lokal: selalu melempar `ERR_PACKAGE_PATH_NOT_EXPORTED`, karena `exports` md2pdf hanya membuka `.`. Selama ini plugin diam-diam jatuh ke md2pdf global. Cari lewat path `node_modules/@amitdevx/md2pdf/dist/cli/index.js`.

## Watch out
- Folder repo tidak punya `node_modules`; `node launch.cjs` tanpa argumen memasang di samping berkasnya.
- `npm ci` butuh `package-lock.json` yang sinkron dengan `package.json`; perbarui lockfile dengan `npm install --package-lock-only` tiap kali dependensi diubah.
- Front matter `theme:` mengalahkan `--theme` di md2pdf; `withoutFrontMatterTheme()` membuangnya. Sampul laporan dibuat dari front matter `sampul: true` lewat `--cover-page`, yang tidak dinomori.

In the code: `markdown-preview/launch.cjs`, `markdown-preview/.mcp.json`, `resolveMd2pdfCmd()`, `withoutFrontMatterTheme()`, `coverHtml()` di `markdown-preview/lib/render-pdf.js`.
