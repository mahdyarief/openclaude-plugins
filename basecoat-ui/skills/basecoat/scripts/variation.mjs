#!/usr/bin/env node
/**
 * Produce N design specs from one brief, each differing on at least two axes.
 * Usage: node skills/basecoat/scripts/variation.mjs design.json [--count 3] [--seed 1] [--out-dir DIR]
 *
 * The axes are style.preset, layout, density, and signature. Every candidate is validated by
 * check-spec.mjs, so variation mode cannot propose a combination the registries reject.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const registriesDir = path.join(root, 'registries');
const checkSpec = path.join(here, 'check-spec.mjs');
const AXES = ['preset', 'layout', 'density', 'signature'];

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const presets = readJson(path.join(root, 'styles', 'presets.json'));
const layouts = readJson(path.join(registriesDir, 'layouts.json'));
const densities = readJson(path.join(registriesDir, 'density.json'));
const signatures = readJson(path.join(registriesDir, 'signatures.json'));
const rulesDoc = readJson(path.join(registriesDir, 'rules.json'));

const specPath = process.argv[2];
if (!specPath || specPath.startsWith('--')) {
  console.error('Usage: node variation.mjs <design.json> [--count N] [--seed N] [--out-dir DIR]');
  process.exit(1);
}
const argValue = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
};
const count = Number.parseInt(argValue('--count', '3'), 10);
const seed = Number.parseInt(argValue('--seed', '1'), 10);
const outDir = argValue('--out-dir', path.dirname(specPath));

if (!Number.isInteger(count) || count < 2 || count > 8) {
  console.error('FAIL: --count must be an integer from 2 to 8');
  process.exit(1);
}

const baseSpec = readJson(specPath);
const mode = baseSpec.intent?.mode;
const densityPool = (rulesDoc.modeDensity[mode] ?? densities.map((item) => item.id));
const axes = {
  preset: presets.map((item) => item.id),
  layout: layouts.map((item) => item.id),
  density: densityPool,
  signature: signatures.map((item) => item.id),
};

function mulberry32(initial) {
  let state = initial >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = mulberry32(seed);
const pick = (list) => list[Math.floor(random() * list.length)];

const variant = (choices, index) => ({
  ...structuredClone(baseSpec),
  title: `${baseSpec.title ?? 'Design spec'} — variant ${index}`,
  style: { ...baseSpec.style, preset: choices.preset },
  layout: choices.layout,
  density: choices.density,
  signature: choices.signature,
});

const choicesOf = (spec) => ({
  preset: spec.style?.preset,
  layout: spec.layout,
  density: spec.density,
  signature: spec.signature,
});
const distance = (left, right) => AXES.filter((axis) => left[axis] !== right[axis]).length;

const baseName = path.basename(specPath, '.json');
const accepted = [];
fs.mkdirSync(outDir, { recursive: true });

for (let attempt = 0; attempt < 800 && accepted.length < count; attempt += 1) {
  const choices = {
    preset: pick(axes.preset),
    layout: pick(axes.layout),
    density: pick(axes.density),
    signature: pick(axes.signature),
  };
  if (distance(choices, choicesOf(baseSpec)) < 2) continue;
  if (accepted.some((item) => distance(choices, choicesOf(item)) < 2)) continue;

  const index = accepted.length + 1;
  const file = path.join(outDir, `${baseName}-${index}.json`);
  const design = path.join(outDir, `${baseName}-${index}.md`);
  fs.writeFileSync(file, `${JSON.stringify(variant(choices, index), null, 2)}\n`);
  const result = spawnSync(process.execPath, [checkSpec, file, '--out', design], { encoding: 'utf8' });
  if (result.status !== 0) {
    fs.rmSync(file, { force: true });
    fs.rmSync(design, { force: true });
    continue;
  }
  accepted.push(variant(choices, index));
  console.log(`wrote ${file} (${AXES.filter((axis) => choices[axis] !== choicesOf(baseSpec)[axis]).join(', ')})`);
}

if (accepted.length < count) {
  console.error(`FAIL: could only build ${accepted.length} of ${count} variants`);
  process.exit(1);
}

let weakest = Infinity;
for (let i = 0; i < accepted.length; i += 1) {
  for (let j = i + 1; j < accepted.length; j += 1) {
    weakest = Math.min(weakest, distance(choicesOf(accepted[i]), choicesOf(accepted[j])));
  }
}
console.log(`OK: ${accepted.length} variants, every pair differs on at least ${weakest} axes.`);
