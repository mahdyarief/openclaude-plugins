import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildPalette } from '../scripts/design-palette.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFileSync(join(root, name), 'utf8');

test('each skill has matching Claude and Codex policies with one automatic router', () => {
  const names = readdirSync(join(root, 'skills'));
  assert.equal(names.length, 22);
  assert.equal(names.filter(n => n.startsWith('penpot-')).length, 15);
  for (const n of names) {
    const auto = n === 'penpot-router';
    const head = read('skills/' + n + '/SKILL.md').split('---')[1];
    assert.equal(head.match(/^name: (.+)$/m)?.[1], n);
    assert.equal(head.match(/^disable-model-invocation: (.+)$/m)?.[1], String(!auto));
    const policy = read('skills/' + n + '/agents/openai.yaml');
    assert.equal(policy.match(/allow_implicit_invocation: (.+)$/m)?.[1], String(auto));
    for (const [, path] of head.matchAll(/^  - ((?:shared|policies)\/\S+)/gm))
      assert.ok(existsSync(join(root, path)), path);
  }
  for (const name of ['hooks','hooks.json','.mcp.json','mcp.json'])
    assert.equal(existsSync(join(root,name)), false);
});

test('plugin identities agree and every attribution is packaged', () => {
  const codex = JSON.parse(read('plugin.json'));
  const claude = JSON.parse(read('.claude-plugin/plugin.json'));
  assert.equal(codex.name, 'design-kit');
  assert.equal(claude.name, codex.name);
  assert.equal(claude.version, codex.version);
  const notices = read('THIRD_PARTY_NOTICES.md');
  const licenses = [...notices.matchAll(/\((licenses\/[^)]+)\)/g)];
  assert.equal(licenses.length, 6);
  for (const [,path] of licenses) assert.ok(read(path).length > 500);
});

test('brand colors survive conversion and control contrast uses unrounded values', () => {
  const palette = buildPalette({primary:'#1f7a4d',danger:'#d92d20'});
  assert.equal(palette.primitives.length,30);
  assert.ok(palette.primitives.some(t => t.value === '#1F7A4D'));
  assert.equal(palette.contrast.find(t => t.pair.startsWith('border.control')).min,3);
  for (const sample of palette.contrast) assert.equal(sample.pass, sample.ratio >= sample.min);
  assert.throws(() => buildPalette({primary:'invalid'}));
  assert.throws(() => buildPalette({primary:'#000000',gray:'#ffffff'}));
});
