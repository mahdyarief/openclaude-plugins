#!/usr/bin/env node
/**
 * Contrast and completeness check for Basecoat theme files.
 * No dependencies. Usage: node skills/basecoat/styles/check.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const themesDir = path.join(here, 'themes');
const presetsPath = path.join(here, 'presets.json');

const REQUIRED = [
  '--background','--foreground','--card','--card-foreground','--popover','--popover-foreground',
  '--primary','--primary-foreground','--secondary','--secondary-foreground','--muted','--muted-foreground',
  '--accent','--accent-foreground','--destructive','--destructive-foreground','--border','--input','--ring',
  '--radius',
  '--sidebar-background','--sidebar-foreground','--sidebar-primary','--sidebar-primary-foreground',
  '--sidebar-accent','--sidebar-accent-foreground','--sidebar-border','--sidebar-ring',
  '--chart-1','--chart-2','--chart-3','--chart-4','--chart-5',
];

function parseBlock(css, selector) {
  // naive but sufficient for our controlled theme files
  const re = new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\s*\\{([\\s\\S]*?)\\n\\}', 'm');
  const m = css.match(re);
  if (!m) return null;
  const out = {};
  const propRe = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g;
  let p;
  while ((p = propRe.exec(m[1]))) out[p[1].trim()] = p[2].trim();
  return out;
}

function parseOklch(v) {
  const m = v.match(/oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/.*)?\s*\)/i);
  if (!m) return null;
  let L = parseFloat(m[1]);
  if (m[1].endsWith('%')) L = L / 100;
  return { L, C: parseFloat(m[2]), H: parseFloat(m[3]) };
}

function oklchToSrgb({L,C,H}) {
  // OKLCH -> OKLab
  const hRad = H * Math.PI / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);
  // OKLab -> linear sRGB
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  const toSrgb = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1/2.4) - 0.055;
  };
  return { r: toSrgb(r), g: toSrgb(g), b: toSrgb(bl) };
}

function luminance({r,g,b}) {
  const lin = (c) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(v1, v2) {
  const c1 = parseOklch(v1); const c2 = parseOklch(v2);
  if (!c1 || !c2) return null; // can't compute (e.g. non-oklch)
  const L1 = luminance(oklchToSrgb(c1));
  const L2 = luminance(oklchToSrgb(c2));
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function checkContrast(tokens, name, mode, failures) {
  const pairs = [
    ['--foreground','--background',4.5],
    ['--card-foreground','--card',4.5],
    ['--primary-foreground','--primary',4.5],
    ['--secondary-foreground','--secondary',4.5],
    ['--muted-foreground','--muted',4.5],
    ['--muted-foreground','--background',4.5],
    ['--accent-foreground','--accent',4.5],
    ['--destructive','--card',3.0],
    ['--chart-1','--card',3.0],
    ['--chart-2','--card',3.0],
    ['--chart-3','--card',3.0],
    ['--chart-4','--card',3.0],
    ['--chart-5','--card',3.0],
    ['--ring','--background',3.0],
  ];
  for (const [fg,bg,min] of pairs) {
    if (!tokens[fg] || !tokens[bg]) continue;
    const r = contrast(tokens[fg], tokens[bg]);
    if (r === null) continue;
    if (r < min) failures.push(`${name} [${mode}] ${fg} on ${bg}: ${r.toFixed(2)} < ${min}`);
  }
}

let failures = [];
const themeFiles = fs.existsSync(themesDir) ? fs.readdirSync(themesDir).filter(f=>f.endsWith('.css')).sort() : [];
if (themeFiles.length === 0) { console.error('No theme files found in', themesDir); process.exit(1); }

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
  checkContrast(root, name, 'light', failures);
  checkContrast(dark, name, 'dark', failures);
}

// presets check
if (fs.existsSync(presetsPath)) {
  const presets = JSON.parse(fs.readFileSync(presetsPath,'utf8'));
  const themeIds = new Set(themeFiles.map(f=>path.basename(f,'.css')));
  const packs = new Set(['vega','nova','maia','lyra','mira','luma','sera','rhea']);
  for (const p of presets) {
    if (!p.id) failures.push(`preset missing id`);
    if (!packs.has(p.pack)) failures.push(`preset ${p.id}: unknown pack ${p.pack}`);
    if (!themeIds.has(p.theme)) failures.push(`preset ${p.id}: unknown theme ${p.theme}`);
    if (!p.fonts || !p.fonts.sans || !p.fonts.href) failures.push(`preset ${p.id}: incomplete fonts`);
  }
}

if (failures.length) {
  console.error(`FAIL (${failures.length})`);
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
} else {
  console.log(`OK: ${themeFiles.length} themes checked, presets valid.`);
}
