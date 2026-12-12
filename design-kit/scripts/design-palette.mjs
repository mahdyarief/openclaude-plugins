#!/usr/bin/env node
// OKLCH color ramps (50–900) + WCAG contrast check, zero dependencies.
// Usage: node design-palette.mjs primary=#1F7A4D [danger=#D92D20 success=#12B76A ...]
//        node design-palette.mjs --test
// Output: JSON { primitives, contrast } — `primitives` drops straight into
// penpot-foundations scripts/createTokenSet.js as the PRIMITIVES array.

import { pathToFileURL } from 'node:url';
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const L_TARGET = [0.975, 0.935, 0.88, 0.8, 0.71, 0.62, 0.54, 0.46, 0.38, 0.29];
const C_SHAPE = [0.1, 0.22, 0.45, 0.7, 0.9, 1, 0.95, 0.85, 0.72, 0.6]; // chroma tapers toward the extremes
const GRAY_CHROMA = 0.012; // "whisper of the accent hue" in neutrals

// --- sRGB <-> OKLab (Björn Ottosson) ---
const toLin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`invalid hex color: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => v / 255);
}
const rgbToHex = rgb =>
  '#' + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();

function rgbToOklch(rgb) {
  const [r, g, b] = rgb.map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

function oklchToRgbRaw([L, C, H]) {
  const h = (H * Math.PI) / 180, A = C * Math.cos(h), B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(toGam);
}
const inGamut = rgb => rgb.every(v => v >= -1e-4 && v <= 1 + 1e-4);

// Reduce chroma until the color fits sRGB (keeps lightness and hue).
function oklchToHex([L, C, H]) {
  let lo = 0, hi = C;
  if (inGamut(oklchToRgbRaw([L, C, H]))) return rgbToHex(oklchToRgbRaw([L, C, H]));
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    inGamut(oklchToRgbRaw([L, mid, H])) ? (lo = mid) : (hi = mid);
  }
  return rgbToHex(oklchToRgbRaw([L, lo, H]));
}

// --- WCAG 2.x contrast ---
const lum = hex => { const [r, g, b] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Brand color lands exactly on the step whose target lightness is closest.
function ramp(hex) {
  const [L, C, H] = rgbToOklch(hexToRgb(hex));
  const anchor = L_TARGET.reduce((best, t, i) => (Math.abs(t - L) < Math.abs(L_TARGET[best] - L) ? i : best), 0);
  return {
    anchor: STEPS[anchor],
    hue: H,
    colors: STEPS.map((step, i) =>
      i === anchor ? hex.trim().toUpperCase().replace(/^#?/, '#') : oklchToHex([L_TARGET[i], (C * C_SHAPE[i]) / C_SHAPE[anchor], H])),
  };
}
const grayRamp = hue => STEPS.map((_, i) => oklchToHex([L_TARGET[i], GRAY_CHROMA * (1 - i * 0.04), hue]));

export function buildPalette(input) {
  for (const [name,value] of Object.entries(input)) {
    if (!/^[a-z][a-z0-9-]*$/.test(name) || name === 'gray' || typeof value !== 'string') throw Error('Invalid palette entry');
    hexToRgb(value);
  }
  if (!input.primary) throw new Error('primary=#RRGGBB is required');
  const primitives = [], ramps = {};
  const primary = ramp(input.primary);
  ramps.gray = grayRamp(primary.hue);
  for (const [name, hex] of Object.entries(input)) ramps[name] = name === 'primary' ? primary.colors : ramp(hex).colors;
  for (const [name, colors] of Object.entries(ramps))
    colors.forEach((value, i) => primitives.push({ type: 'color', name: `color.${name}.${STEPS[i]}`, value }));

  const g = ramps.gray, p = ramps.primary, at = s => STEPS.indexOf(s);
  const pairs = [
    ['text.default (gray.900) on bg.default (gray.50)', g[at(900)], g[at(50)], 4.5],
    ['text.muted (gray.600) on bg.default (gray.50)', g[at(600)], g[at(50)], 4.5],
    ['action.primary.text (gray.50) on action.primary.bg (primary.600)', g[at(50)], p[at(600)], 4.5],
    ['link (primary.700) on bg.default (gray.50)', p[at(700)], g[at(50)], 4.5],
    ['border.control (gray.600) on bg.default (gray.50) — non-text', g[at(600)], g[at(50)], 3],
  ];
  for (const name of Object.keys(input).filter(n => n !== 'primary'))
    pairs.push([`feedback ${name}.700 on ${name}.50`, ramps[name][at(700)], ramps[name][at(50)], 4.5]);
  const contrastReport = pairs.map(([pair, fg, bg, min]) => {
    const ratio = contrast(fg, bg);
    return { pair, fg, bg, ratio, min, pass: ratio >= min };
  });
  return { primaryAnchor: primary.anchor, primitives, contrast: contrastReport };
}

function selfTest() {
  const assert = (c, m) => { if (!c) throw new Error('FAIL: ' + m); };
  for (const h of ['#1F7A4D', '#0066FF', '#D92D20', '#808080'])
    assert(oklchToHex(rgbToOklch(hexToRgb(h))) === h, `roundtrip ${h}`);
  const out = buildPalette({ primary: '#1F7A4D', danger: '#D92D20' });
  assert(out.primitives.some(t => t.value === '#1F7A4D'), 'brand color kept exactly');
  for (const name of ['gray', 'primary', 'danger']) {
    const Ls = out.primitives.filter(t => t.name.startsWith(`color.${name}.`)).map(t => rgbToOklch(hexToRgb(t.value))[0]);
    assert(Ls.length === 10 && Ls.every((l, i) => i === 0 || l < Ls[i - 1]), `${name} lightness strictly decreasing`);
  }
  assert(Math.abs(contrast('#000000', '#FFFFFF') - 21) < 1e-9, 'contrast black/white = 21');
  let threw = false; try { hexToRgb('#12'); } catch { threw = true; }
  assert(threw, 'rejects invalid hex');
  console.log('self-test ok');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args[0] === '--test') selfTest();
  else {
    const input = Object.fromEntries(args.map(a => { const [k, v] = a.split('='); return [k, v]; }));
    const out = buildPalette(input);
    console.log(JSON.stringify(out, null, 2));
    const fails = out.contrast.filter(c => !c.pass);
    if (fails.length) { console.error(`contrast FAIL: ${fails.map(f => f.pair).join('; ')}`); process.exitCode = 2; }
  }
}
