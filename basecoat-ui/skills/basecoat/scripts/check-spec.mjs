#!/usr/bin/env node
/**
 * Validate a design.json against the registries and generate DESIGN.md from it.
 * No dependencies. Usage: node skills/basecoat/scripts/check-spec.mjs design.json [--out DESIGN.md]
 *
 * Fails on an id that is not in a registry, on incompatible mode/density/layout choices,
 * and on a page without a type, blocks or primary action. DESIGN.md is generated, never
 * hand-edited: the spec is the source, the Markdown is the readable handoff.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const registriesDir = path.join(root, 'registries');
const stylesDir = path.join(root, 'styles');
const dashboardDir = path.join(root, '..', 'basecoat-dashboard');

// Compatibility lives in rules.json so the registries, not this script, own the constraints.
const rulesDoc = readJson(path.join(registriesDir, 'rules.json'));
const tones = readJson(path.join(registriesDir, 'tones.json'));
const MODES = Object.keys(rulesDoc.modeDensity);
const MODE_DENSITY = rulesDoc.modeDensity;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

const layouts = readJson(path.join(registriesDir, 'layouts.json'));
const densities = readJson(path.join(registriesDir, 'density.json'));
const signatures = readJson(path.join(registriesDir, 'signatures.json'));
const blocks = readJson(path.join(registriesDir, 'blocks.json'));
const pageTypes = readJson(path.join(registriesDir, 'page-types.json'));
const presets = readJson(path.join(stylesDir, 'presets.json'));

const ids = (list) => new Set(list.map((item) => item.id));

const specPath = process.argv[2];
if (!specPath || specPath.startsWith('--')) {
  console.error('Usage: node check-spec.mjs <design.json> [--out <DESIGN.md>]');
  process.exit(1);
}
const outIndex = process.argv.indexOf('--out');
const outPath = outIndex !== -1 ? process.argv[outIndex + 1] : path.join(path.dirname(specPath), 'DESIGN.md');

let spec;
try {
  spec = readJson(specPath);
} catch (error) {
  console.error(`FAIL: cannot read ${specPath}: ${error.message}`);
  process.exit(1);
}

const failures = [];
const fail = (field, message) => failures.push(`${field}: ${message}`);
const isString = (value) => typeof value === 'string' && value.trim().length > 0;
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slug = (heading) =>
  heading.replace(/`/g, '').toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

// A registry entry points at markdown an agent reads. Validate the pointer so a renamed block
// cannot leave the registry dangling, and so the id stays greppable in its own reference.
for (const [axis, list] of Object.entries({ layouts, blocks, pageTypes, signatures })) {
  for (const entry of list) {
    if (!entry.ref) continue;
    const [file, anchor] = entry.ref.split('#');
    const target = path.join(dashboardDir, file);
    if (!fs.existsSync(target)) {
      fail(`${axis}.${entry.id}`, `ref ${entry.ref} does not exist`);
      continue;
    }
    const text = fs.readFileSync(target, 'utf8');
    if (!text.includes(entry.id)) fail(`${axis}.${entry.id}`, `ref ${entry.ref} never mentions the id`);
    if (anchor) {
      const headings = text.split('\n').filter((line) => line.startsWith('#')).map(slug);
      if (!headings.includes(anchor)) fail(`${axis}.${entry.id}`, `ref ${entry.ref} has no such heading`);
    }
  }
}

if (typeof spec !== 'object' || spec === null || Array.isArray(spec)) {
  console.error('FAIL: design.json must be an object');
  process.exit(1);
}

const intent = spec.intent || {};
if (!MODES.includes(intent.mode)) fail('intent.mode', `must be one of ${MODES.join(', ')}`);
for (const key of ['audience', 'task']) {
  if (!isString(intent[key])) fail(`intent.${key}`, 'must be a non-empty string');
}
const toneIds = ids(tones);
if (intent.tone !== undefined) {
  if (!isString(intent.tone)) fail('intent.tone', 'must be a string');
  else if (!toneIds.has(intent.tone)) fail('intent.tone', `unknown tone ${JSON.stringify(intent.tone)}; use one of ${[...toneIds].join(', ')}`);
}

const style = spec.style || {};
const preset = presets.find((item) => item.id === style.preset);
if (!preset) fail('style.preset', `unknown preset ${JSON.stringify(style.preset)}; use one of ${presets.map((p) => p.id).join(', ')}`);

const layoutIds = ids(layouts);
if (!layoutIds.has(spec.layout)) fail('layout', `unknown layout ${JSON.stringify(spec.layout)}; use one of ${[...layoutIds].join(', ')}`);

const densityIds = ids(densities);
if (!densityIds.has(spec.density)) fail('density', `unknown density ${JSON.stringify(spec.density)}; use one of ${[...densityIds].join(', ')}`);
if (MODES.includes(intent.mode) && densityIds.has(spec.density)) {
  const allowed = MODE_DENSITY[intent.mode];
  if (!allowed.includes(spec.density)) {
    fail('density', `${spec.density} does not fit ${intent.mode} mode (use ${allowed.join(' or ')})`);
  }
}

const signatureIds = ids(signatures);
if (!signatureIds.has(spec.signature)) fail('signature', `unknown signature ${JSON.stringify(spec.signature)}; use one of ${[...signatureIds].join(', ')}`);

// Derived values let rules match on what a choice means, not only its registry id.
const context = {
  mode: intent.mode,
  tone: intent.tone,
  layout: spec.layout,
  density: spec.density,
  signature: spec.signature,
  preset: preset?.id,
  pack: preset?.pack,
  theme: preset?.theme,
};
for (const rule of rulesDoc.rules) {
  const active = Object.entries(rule.when).every(([key, value]) => context[key] === value);
  if (!active) continue;
  for (const [key, allowed] of Object.entries(rule.require ?? {})) {
    if (!allowed.includes(context[key])) {
      fail(key === 'mode' ? 'intent.mode' : key, `${rule.id}: ${key} must be ${allowed.join(' or ')} (${rule.why})`);
    }
  }
  for (const [key, forbidden] of Object.entries(rule.exclude ?? {})) {
    if (forbidden.includes(context[key])) {
      fail(key === 'mode' ? 'intent.mode' : key, `${rule.id}: ${key} cannot be ${forbidden.join(' or ')} (${rule.why})`);
    }
  }
}

const blockIds = ids(blocks);
const typeIds = ids(pageTypes);
if (!Array.isArray(spec.pages) || spec.pages.length === 0) {
  fail('pages', 'must list at least one page');
} else {
  const seen = new Set();
  spec.pages.forEach((page, index) => {
    const field = `pages[${index}]`;
    if (!isString(page.id) || !kebab.test(page.id)) fail(`${field}.id`, 'must be lower-case kebab');
    if (seen.has(page.id)) fail(`${field}.id`, `duplicate page id ${page.id}`);
    seen.add(page.id);
    if (!typeIds.has(page.type)) fail(`${field}.type`, `unknown page type ${JSON.stringify(page.type)}`);
    if (!Array.isArray(page.blocks) || page.blocks.length === 0) {
      fail(`${field}.blocks`, 'must list at least one block');
    } else {
      for (const block of page.blocks) {
        if (!blockIds.has(block)) fail(`${field}.blocks`, `unknown block ${JSON.stringify(block)}`);
      }
    }
    if (!isString(page.primaryAction)) fail(`${field}.primaryAction`, 'must name the one action the page is for');
  });
}

if (failures.length) {
  console.error(`FAIL (${failures.length})`);
  for (const failure of failures) console.error(' - ' + failure);
  process.exit(1);
}

// Tokens are read from the theme file so the handoff cannot drift from the styles.
const themeFile = path.join(stylesDir, 'themes', `${preset.theme}.css`);
const themeCss = fs.readFileSync(themeFile, 'utf8');
const rootBlock = themeCss.match(/:root\s*\{([\s\S]*?)\n\}/);
if (!rootBlock) {
  console.error(`FAIL: ${themeFile} has no :root block`);
  process.exit(1);
}
const tokens = {};
for (const match of rootBlock[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
  tokens[match[1]] = match[2].trim();
}
const shown = [
  '--background', '--body', '--card', '--popover', '--primary', '--primary-foreground',
  '--muted', '--muted-foreground', '--table-header', '--table-header-foreground', '--table-stripe',
  '--chart-1', '--chart-6', '--radius',
];

const density = densities.find((item) => item.id === spec.density);
const lines = [
  `# ${spec.title || 'Design spec'}`,
  '',
  '<!-- Generated from design.json by check-spec.mjs. Edit design.json and rerun; do not edit this file. -->',
  '',
  '## Overview',
  '',
  `- Audience: ${intent.audience}`,
  `- Task: ${intent.task}`,
  `- Mode: ${intent.mode}`,
  `- Tone: ${intent.tone || '(unset)'}`,
  '',
  '## Style',
  '',
  `- Preset: \`${preset.id}\` (${preset.label})`,
  `- Pack: ${preset.pack}, theme: ${preset.theme}`,
  `- Fonts: ${preset.fonts.sans} / ${preset.fonts.heading} / ${preset.fonts.mono}`,
  `- Mood: ${preset.mood}`,
  '',
  '## Tokens',
  '',
  '| Token | Value |',
  '|---|---|',
  ...shown.filter((token) => token in tokens).map((token) => `| \`${token}\` | \`${tokens[token]}\` |`),
  '',
  '## Layout',
  '',
  `- Layout: ${spec.layout}`,
  `- Density: ${spec.density} (header ${density.header}, control ${density.control}, row ${density.tableRow}, section ${density.sectionGap})`,
  `- Signature: ${spec.signature}`,
  '',
  '## Pages',
  '',
  '| Page | Type | Blocks | Primary action |',
  '|---|---|---|---|',
  ...spec.pages.map((page) => `| ${page.id} | ${page.type} | ${page.blocks.join(', ')} | ${page.primaryAction} |`),
  '',
  '## Do',
  '',
  '- Build every element from Basecoat components and the tokens above.',
  '- Keep one signature element; everything else stays quiet.',
  '- Use the density values listed here instead of picking spacing per page.',
  '',
  "## Don't",
  '',
  "- Don't add component CSS; override token values instead.",
  "- Don't introduce a colour, font or radius that is not in Tokens.",
  "- Don't add a second signature or a second primary action to a page.",
  '',
];

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join('\n'));
console.log(`OK: ${spec.pages.length} pages, preset ${preset.id}, spec valid.`);
console.log(`Wrote ${outPath}`);
