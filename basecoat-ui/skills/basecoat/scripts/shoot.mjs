#!/usr/bin/env node
/**
 * Screenshot a page at the supported widths in light and dark mode.
 * Usage: node skills/basecoat/scripts/shoot.mjs <url> --out <dir> [--sizes 1280,390]
 *        [--themes light,dark] [--height 900] [--wait-for "h1"] [--timeout 20000]
 *
 * No dependencies: Node's WebSocket plus the Chrome binary. Exits 1 when the page throws or logs
 * an error, so a screenshot run is also a smoke test.
 */
import fs from 'node:fs';
import path from 'node:path';
import { connect, launchChrome, openPage } from './cdp.mjs';

const args = process.argv.slice(2);
const url = args.find((arg) => !arg.startsWith('--'));
if (!url) {
  console.error('Usage: node shoot.mjs <url> --out <dir> [--sizes 1280,390] [--themes light,dark]');
  process.exit(1);
}
const value = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
};
const outDir = value('--out', 'shots');
const sizes = value('--sizes', '1280,390').split(',').map((item) => Number.parseInt(item, 10));
const themes = value('--themes', 'light,dark').split(',');
const height = Number.parseInt(value('--height', '900'), 10);
const waitFor = value('--wait-for', null);
const timeout = Number.parseInt(value('--timeout', '20000'), 10);

if (sizes.some((size) => !Number.isInteger(size) || size < 200)) {
  console.error('FAIL: --sizes must be comma-separated widths of at least 200');
  process.exit(1);
}
if (themes.some((theme) => !['light', 'dark'].includes(theme))) {
  console.error('FAIL: --themes must be light, dark, or both');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
let chrome;
let client;
let page;
let failure = null;

try {
  chrome = await launchChrome({ timeout });
  client = await connect(chrome.port);
  page = await openPage(client, { url, width: sizes[0], height, timeout });
  const shotFor = async (width, theme) => {
    await page.setMetrics(width, height);
    await page.evaluate(`localStorage.setItem('themeMode', ${JSON.stringify(theme)})`);
    await page.reload();
    await page.waitFor('body', timeout);
    if (waitFor) await page.waitFor(waitFor, timeout);
    await page.evaluate('document.fonts.ready.then(() => true)');
    const file = path.join(outDir, `shot-${width}-${theme}.png`);
    await page.screenshot(file);
    console.log(`wrote ${file}`);
  };

  for (const width of sizes) {
    for (const theme of themes) await shotFor(width, theme);
  }
} catch (error) {
  failure = error.message;
} finally {
  await page?.close().catch(() => {});
  client?.close();
  await chrome?.close();
}

const errors = page?.errors ?? [];
if (failure || errors.length) {
  if (failure) console.error(`FAIL: ${failure}`);
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}
console.log(`OK: ${sizes.length * themes.length} shots in ${outDir}, no console errors.`);
