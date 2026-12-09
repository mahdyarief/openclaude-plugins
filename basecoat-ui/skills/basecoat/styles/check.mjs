#!/usr/bin/env node
/**
 * Contrast and completeness gate for Basecoat style themes.
 * No dependencies. Usage: node skills/basecoat/styles/check.mjs
 *
 * Fails (exit 1) on: missing tokens, tokens that are not a readable colour,
 * a token defined in :root but not in .dark, text pairs below 4.5:1,
 * indicator pairs below 3:1, and invalid presets.json/version.json entries.
 * Warns (exit 0) on decorative boundaries below 3:1, which shadcn themes
 * intentionally keep subtle; the warning keeps that choice visible.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const themesDir = path.join(here, 'themes');
const presetsPath = path.join(here, 'presets.json');
const versionPath = path.join(here, 'version.json');

const REQUIRED = [
  '--background','--foreground','--card','--card-foreground','--popover','--popover-foreground',
  '--primary','--primary-foreground','--secondary','--secondary-foreground','--muted','--muted-foreground',
  '--accent','--accent-foreground','--destructive','--destructive-foreground','--border','--input','--ring',
  '--radius',
  '--sidebar-background','--sidebar-foreground','--sidebar-primary','--sidebar-primary-foreground',
  '--sidebar-accent','--sidebar-accent-foreground','--sidebar-border','--sidebar-ring',
  '--chart-1','--chart-2','--chart-3','--chart-4','--chart-5',
  '--body','--table-header','--table-header-foreground','--table-stripe','--chart-6',
];

// Tokens that carry a length, not a colour.
const NON_COLOR = new Set(['--radius']);

// Text the user reads: 4.5:1. --primary is here because prototype links use it as text.
const TEXT_PAIRS = [
  ['--foreground','--background'],
  ['--foreground','--body'],
  ['--table-header-foreground','--table-header'],
  ['--card-foreground','--card'],
  ['--popover-foreground','--popover'],
  ['--primary','--background'],
  ['--primary-foreground','--primary'],
  ['--secondary-foreground','--secondary'],
  ['--muted-foreground','--muted'],
  ['--muted-foreground','--background'],
  ['--accent-foreground','--accent'],
  ['--destructive-foreground','--destructive'],
  ['--sidebar-foreground','--sidebar-background'],
  ['--sidebar-primary-foreground','--sidebar-primary'],
  ['--sidebar-accent-foreground','--sidebar-accent'],
];

// Marks and indicators that only need to be distinguishable: 3:1.
const INDICATOR_PAIRS = [
  ['--destructive','--card'],
  ['--chart-1','--card'],
  ['--chart-2','--card'],
  ['--chart-3','--card'],
  ['--chart-4','--card'],
  ['--chart-5','--card'],
  ['--chart-6','--card'],
  ['--ring','--background'],
  ['--sidebar-ring','--sidebar-background'],
];

// Hairlines. shadcn ships them near 1.3:1, so report, do not fail.
const BOUNDARY_PAIRS = [
  ['--input','--background'],
  ['--border','--background'],
  ['--sidebar-border','--sidebar-background'],
];

function parseBlock(css, selector) {
  // naive but sufficient for our controlled theme files
  const re = new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([\\s\\S]*?)\\n\\}', 'm');
  const m = css.match(re);
  if (!m) return null;
  const out = {};
  const propRe = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let p;
  while ((p = propRe.exec(m[1]))) out[p[1].trim()] = p[2].trim();
  return out;
}

/**
 * Read a colour into either OKLCH or sRGB. Supports oklch(), rgb()/rgba(),
 * #rgb/#rgba/#rrggbb/#rrggbbaa and var(--token) resolved inside the same block.
 * Returns null for anything else so the caller can fail loudly.
 */
function parseColor(raw, tokens, depth = 0) {
  if (typeof raw !== 'string' || depth > 3) return null;
  const value = raw.trim();

  const variable = value.match(/^var\(\s*(--[a-z0-9-]+)\s*(?:,\s*([\s\S]+))?\)$/i);
  if (variable) {
    const name = variable[1];
    if (tokens && name in tokens) return parseColor(tokens[name], tokens, depth + 1);
    return variable[2] ? parseColor(variable[2], tokens, depth + 1) : null;
  }

  const oklch = value.match(/^oklch\(\s*([0-9.]+)(%?)\s+([0-9.]+)\s+([0-9.]+)(deg)?(?:\s*\/\s*[0-9.]+%?)?\s*\)$/i);
  if (oklch) {
    const L = oklch[2] ? parseFloat(oklch[1]) / 100 : parseFloat(oklch[1]);
    return { space: 'oklch', L, C: parseFloat(oklch[3]), H: parseFloat(oklch[4]) };
  }

  const hex = value.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) digits = digits.split('').map((d) => d + d).join('');
    if (digits.length !== 6 && digits.length !== 8) return null;
    return {
      space: 'rgb',
      r: parseInt(digits.slice(0, 2), 16) / 255,
      g: parseInt(digits.slice(2, 4), 16) / 255,
      b: parseInt(digits.slice(4, 6), 16) / 255,
    };
  }

  const rgb = value.match(/^rgba?\(\s*([0-9.]+%?)[\s,]+([0-9.]+%?)[\s,]+([0-9.]+%?)(?:\s*[,/]\s*[0-9.]+%?)?\s*\)$/i);
  if (rgb) {
    const channel = (c) => (c.endsWith('%') ? parseFloat(c) / 100 : parseFloat(c) / 255);
    return { space: 'rgb', r: channel(rgb[1]), g: channel(rgb[2]), b: channel(rgb[3]) };
  }

  return null;
}

function linearize(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(color) {
  if (color.space === 'rgb') {
    return 0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b);
  }
  const hRad = color.H * Math.PI / 180;
  const a = color.C * Math.cos(hRad);
  const b = color.C * Math.sin(hRad);
  const l_ = color.L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = color.L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = color.L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  // OKLab -> linear sRGB; these are linear-light values, so weight them directly.
  const r = Math.min(1, Math.max(0, +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s));
  const g = Math.min(1, Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s));
  const bl = Math.min(1, Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

function contrast(tokens, fg, bg) {
  const a = parseColor(tokens[fg], tokens);
  const b = parseColor(tokens[bg], tokens);
  if (!a || !b) return null;
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function checkPairs(tokens, name, mode, pairs, min, failures) {
  for (const [fg, bg] of pairs) {
    const ratio = contrast(tokens, fg, bg);
    if (ratio === null) {
      failures.push(`${name} [${mode}] cannot read ${fg} on ${bg} (${tokens[fg]} / ${tokens[bg]})`);
    } else if (ratio < min) {
      failures.push(`${name} [${mode}] ${fg} on ${bg}: ${ratio.toFixed(2)} < ${min}`);
    }
  }
}

const failures = [];
const warnings = [];

const themeFiles = fs.existsSync(themesDir) ? fs.readdirSync(themesDir).filter((f) => f.endsWith('.css')).sort() : [];
if (themeFiles.length === 0) {
  console.error('No theme files found in', themesDir);
  process.exit(1);
}

for (const file of themeFiles) {
  const name = path.basename(file, '.css');
  const css = fs.readFileSync(path.join(themesDir, file), 'utf8');
  const root = parseBlock(css, ':root');
  const dark = parseBlock(css, '.dark');
  if (!root) { failures.push(`${name}: missing :root block`); continue; }
  if (!dark) { failures.push(`${name}: missing .dark block`); continue; }

  for (const t of REQUIRED) {
    if (!(t in root)) failures.push(`${name} [light] missing ${t}`);
    if (!(t in dark)) failures.push(`${name} [dark] missing ${t}`);
  }
  // leak check: every token in root must exist in dark (lean.md §4)
  for (const t of Object.keys(root)) {
    if (!(t in dark)) failures.push(`${name} [dark] missing token defined in :root: ${t}`);
  }

  for (const [mode, tokens] of [['light', root], ['dark', dark]]) {
    for (const [token, value] of Object.entries(tokens)) {
      if (NON_COLOR.has(token)) continue;
      if (!parseColor(value, tokens)) {
        failures.push(`${name} [${mode}] ${token} is not a readable colour: ${value}`);
      }
    }
    checkPairs(tokens, name, mode, TEXT_PAIRS, 4.5, failures);
    checkPairs(tokens, name, mode, INDICATOR_PAIRS, 3.0, failures);
    for (const [fg, bg] of BOUNDARY_PAIRS) {
      const ratio = contrast(tokens, fg, bg);
      if (ratio !== null && ratio < 3.0) {
        warnings.push(`${name} [${mode}] ${fg} on ${bg}: ${ratio.toFixed(2)} < 3.00 (boundary)`);
      }
    }
  }
}

let version = null;
if (fs.existsSync(versionPath)) {
  try {
    version = JSON.parse(fs.readFileSync(versionPath, 'utf8')).basecoat;
  } catch {
    failures.push('version.json is not valid JSON');
  }
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) {
    failures.push(`version.json basecoat must be a semantic version, got ${JSON.stringify(version)}`);
    version = null;
  }
} else {
  warnings.push('version.json missing; the CDN version lives in more than one place');
}

// The starter template has to pin a version in HTML (it must render before any script runs),
// so keep that pin in step with version.json instead of trusting a bump to remember it.
const starterIndex = path.join(here, '..', '..', 'basecoat-prototype', 'assets', 'starter', 'index.html');
if (version && fs.existsSync(starterIndex)) {
  const html = fs.readFileSync(starterIndex, 'utf8');
  const tag = html.match(/<link[^>]*\bid="bc-pack"[^>]*>/i);
  const pinned = tag ? tag[0].match(/basecoat-css@([0-9]+\.[0-9]+\.[0-9]+)/) : null;
  if (!tag) {
    failures.push('starter index.html has no link#bc-pack to carry the pack stylesheet');
  } else if (!pinned) {
    failures.push(`starter index.html link#bc-pack has no basecoat-css@<version> URL: ${tag[0].trim()}`);
  } else if (pinned[1] !== version) {
    failures.push(`starter index.html pins basecoat ${pinned[1]} but version.json says ${version}`);
  }
}

if (fs.existsSync(presetsPath)) {
  let presets = null;
  try {
    presets = JSON.parse(fs.readFileSync(presetsPath, 'utf8'));
  } catch {
    failures.push('presets.json is not valid JSON');
  }
  if (presets && !Array.isArray(presets)) failures.push('presets.json must be an array');
  const list = Array.isArray(presets) ? presets : [];
  const themeIds = new Set(themeFiles.map((f) => path.basename(f, '.css')));
  const packs = new Set(['vega','nova','maia','lyra','mira','luma','sera','rhea']);
  const seen = new Set();
  const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

  for (const p of list) {
    const id = p && typeof p.id === 'string' ? p.id : '';
    if (!id) { failures.push('preset missing id'); continue; }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) failures.push(`preset ${id}: id must be lower-case kebab`);
    if (seen.has(id)) failures.push(`preset ${id}: duplicate id`);
    seen.add(id);
    if (!p.label) failures.push(`preset ${id}: missing label`);
    if (!packs.has(p.pack)) failures.push(`preset ${id}: unknown pack ${p.pack}`);
    if (!themeIds.has(p.theme)) failures.push(`preset ${id}: unknown theme ${p.theme}`);
    if (!p.mood) failures.push(`preset ${id}: missing mood`);
    if (p['sidebar-tone'] && !['default', 'brand-dark'].includes(p['sidebar-tone'])) {
      failures.push(`preset ${id}: sidebar-tone must be default or brand-dark, got ${p['sidebar-tone']}`);
    }
    if (!Array.isArray(p.useFor) || p.useFor.length === 0) failures.push(`preset ${id}: missing useFor entries`);

    const fonts = p.fonts || {};
    if (!fonts.sans || !fonts.heading || !fonts.mono || !fonts.href) {
      failures.push(`preset ${id}: incomplete fonts (need sans, heading, mono, href)`);
      continue;
    }
    if (!/^https:\/\//.test(fonts.href)) {
      failures.push(`preset ${id}: fonts.href must be https`);
      continue;
    }
    const href = normalize(fonts.href);
    for (const key of ['sans', 'heading', 'mono']) {
      const family = normalize(fonts[key]);
      if (family && !href.includes(family)) {
        failures.push(`preset ${id}: fonts.href does not load ${key} family ${fonts[key]}`);
      }
    }
  }
}

if (failures.length) {
  console.error(`FAIL (${failures.length})`);
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}

console.log(`OK: ${themeFiles.length} themes checked, presets valid${version ? `, basecoat ${version}` : ''}.`);
if (warnings.length) {
  console.log(`WARN: ${warnings.length} boundary pairs below 3:1 (decorative hairlines; shadcn ships them this way).`);
  const shown = process.argv.includes('--verbose') ? warnings : warnings.slice(0, 3);
  for (const w of shown) console.log(' - ' + w);
  if (shown.length < warnings.length) {
    console.log(` - ... ${warnings.length - shown.length} more, rerun with --verbose to list all`);
  }
}
