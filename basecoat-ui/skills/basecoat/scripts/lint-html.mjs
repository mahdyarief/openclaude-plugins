#!/usr/bin/env node
/**
 * HTML gate for pages built with this plugin.
 * No dependencies. Usage: node skills/basecoat/scripts/lint-html.mjs <file.html...> [--allow=<json>]
 *
 * Enforces the rules an agent is most likely to break when it improvises CSS:
 * stack spacing utilities, raw colours, page-level component CSS, Unicode glyph icons,
 * and numeric table cells that are not right aligned. Legitimate exceptions (pre-runtime
 * loading CSS, @page print sheets, <meter> styling) pass only through a recorded entry in
 * lint-allow.json: { rule, file?, value?, date, reason }.
 *
 * Exit 1 on any finding or on an incomplete allow entry.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const defaultAllow = path.join(here, '..', 'lint-allow.json');

const RULES = {
  'space-x': 'use gap-* on the flex/grid parent instead of space-x/space-y',
  'raw-color': 'use a token (var(--primary)) instead of a colour literal',
  'component-css': 'style Basecoat components with tokens/utilities, not page CSS',
  'glyph-icon': 'use a Basecoat icon, not a Unicode glyph',
  'numeric-td': 'right-align numbers (text-right + tabular-nums)',
};

function arg(name) {
  const match = process.argv.find((value) => value.startsWith(`--${name}=`));
  return match ? match.slice(name.length + 3) : null;
}

const allowPath = arg('allow') || defaultAllow;
const files = process.argv.slice(2).filter((value) => !value.startsWith('--'));
if (!files.length) {
  console.error('Usage: node lint-html.mjs <file.html...> [--allow=<json>]');
  process.exit(1);
}

function loadAllow() {
  if (!fs.existsSync(allowPath)) return [];
  let entries;
  try {
    entries = JSON.parse(fs.readFileSync(allowPath, 'utf8'));
  } catch (error) {
    console.error(`FAIL: ${allowPath} is not valid JSON (${error.message})`);
    process.exit(1);
  }
  if (!Array.isArray(entries)) {
    console.error(`FAIL: ${allowPath} must be an array of entries`);
    process.exit(1);
  }
  const invalid = entries.filter((entry) =>
    !entry || typeof entry.rule !== 'string' || !entry.date || !entry.reason
  );
  if (invalid.length) {
    console.error(`FAIL: ${allowPath} entries need rule, date and reason: ${JSON.stringify(invalid)}`);
    process.exit(1);
  }
  return entries;
}

const allow = loadAllow();

function isAllowed(rule, file, value, text) {
  return allow.some((entry) => {
    if (entry.rule !== rule) return false;
    if (entry.file && !path.resolve(file).endsWith(entry.file)) return false;
    if (entry.value && !value.includes(entry.value) && !text.includes(entry.value)) return false;
    return true;
  });
}

const findings = [];
function report(rule, file, text, index, detail) {
  const line = text.slice(0, index).split('\n').length;
  findings.push(`${path.basename(file)}:${line} ${rule}: ${detail}`);
}

// <style> blocks and style="" attributes are the only places page CSS can live.
function styles(text) {
  const blocks = [];
  for (const match of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    blocks.push({ css: match[1], index: match.index });
  }
  const inline = [...text.matchAll(/\bstyle="([^"]*)"/gi)].map((match) => ({
    css: match[1],
    index: match.index,
  }));
  return { blocks, inline };
}

const colorLiteral = /(#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\()/i;

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');

  for (const match of text.matchAll(/\bclass="([^"]*)"/gi)) {
    const classes = match[1].split(/\s+/).filter(Boolean);
    for (const name of classes) {
      if (name.startsWith('space-x-') || name.startsWith('space-y-')) {
        if (isAllowed('space-x', file, name, text)) continue;
        report('space-x', file, text, match.index, `${name} (${RULES['space-x']})`);
      }
    }
  }

  const { blocks, inline } = styles(text);
  for (const { css, index } of [...blocks, ...inline]) {
    const hit = css.match(colorLiteral);
    if (hit && !isAllowed('raw-color', file, css, text)) {
      report('raw-color', file, text, index, `${hit[0]} (${RULES['raw-color']})`);
    }
    // A class selector in page CSS means a component was restyled by hand.
    const selector = css.match(/\.([a-z][a-z0-9-]*)\s*[,{]/i);
    if (selector && !isAllowed('component-css', file, selector[0], text)) {
      report('component-css', file, text, index, `.${selector[1]} (${RULES['component-css']})`);
    }
  }

  const glyphs = /[✓✔✕✖→←‹›]/;
  for (const match of text.matchAll(/<(button|a|span)\b[^>]*>([^<]{0,20})<\/\1>/gi)) {
    const glyph = match[2].match(glyphs);
    if (!glyph) continue;
    if (isAllowed('glyph-icon', file, match[2], text)) continue;
    report('glyph-icon', file, text, match.index, `${glyph[0]} in <${match[1]}> (${RULES['glyph-icon']})`);
  }

  for (const match of text.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)) {
    const content = match[2].replace(/<[^>]*>/g, '').trim();
    if (!/^[-+]?[\d.,]+%?$|^[$€£]?\s?[\d.,]+$/.test(content)) continue;
    if (/\btext-right\b/.test(match[1])) continue;
    if (isAllowed('numeric-td', file, content, text)) continue;
    report('numeric-td', file, text, match.index, `"${content}" (${RULES['numeric-td']})`);
  }
}

if (findings.length) {
  console.error(`FAIL (${findings.length})`);
  for (const finding of findings) console.error(' - ' + finding);
  process.exit(1);
}

console.log(`OK: ${files.length} file${files.length === 1 ? '' : 's'} lint clean.`);
