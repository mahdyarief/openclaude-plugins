---
title: md2pdf dijalankan tanpa shell; token header/footer dipetakan ke kelas Playwright
author: Mahdy
date: 2026-12-01
branch: main
cost: { minutes: 25, tokens: 5200 }
id: l-4b1c7a92
scope: repo
status: active
src: agent
---

## Decided
Di Windows, `lib/render-pdf.js` tidak menjalankan shim `md2pdf.cmd`. Urutannya: `MD2PDF_PATH` bila berkas `.js`, lalu paket lokal lewat `require.resolve`, lalu instalasi global (`md2pdf.cmd` di PATH → `<dir>/node_modules/@amitdevx/md2pdf/dist/cli/index.js`), dan terakhir `cmd.exe /c` dengan `assertShellSafe()`. Semua jalur non-shell memakai `execFile(process.execPath, [entry, ...args])`, sehingga `&`, `|`, `<`, `>` di template tidak ditafsirkan dan tidak bisa dipakai menyuntik perintah.

Token `{title}`, `{pageNumber}`, `{totalPages}`, `{date}` di `headerTemplate`/`footerTemplate` diperluas menjadi `<span class="...">` sebelum dikirim, karena md2pdf meneruskan template apa adanya ke Playwright dan Playwright hanya mengenal kelas CSS itu, bukan token kurawal.

## Tried and ruled out
Mengandalkan shim `.cmd` tanpa shell tidak bisa: berkas batch hanya jalan lewat cmd.exe. Menjalankan shim dengan `shell: true` justru mengembalikan bug `& was unexpected at this time`.

## Watch out
`--footer-template`/`--header-template` tidak berpengaruh tanpa `--footer`/`--header`; md2pdf hanya memperingatkan di stderr. Nilai `{title}` diisi Playwright dari `<title>` dokumen, yang pada render ini berasal dari nama berkas input (`input`), bukan dari H1 markdown.

In the code: `resolveMd2pdfCmd()`, `assertShellSafe()`, `expandTemplateTokens()` di `markdown-preview/lib/render-pdf.js`; `openPath()` di `markdown-preview/server.js` memakai `explorer.exe` tanpa shell.
