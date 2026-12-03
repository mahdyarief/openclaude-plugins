#!/usr/bin/env node
// Sync academic-research-skills/ with the upstream release of Imbad0202/academic-research-skills.
//
// Usage:
//   node scripts/sync-ars.mjs              # latest upstream release
//   node scripts/sync-ars.mjs --tag v3.24.0
//   node scripts/sync-ars.mjs --force      # re-sync the same version
//
// Everything in academic-research-skills/ is replaced by the upstream tree,
// except the local files in KEEP (the announce-only-on-/ars hook and the
// bundle section, which is re-inserted into README.md). Upstream's
// .github/ is not copied. Prints `changed=true|false` and `version=<x>` as the
// last lines (read by the GitHub workflow).
import { chmodSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const UPSTREAM = 'Imbad0202/academic-research-skills';
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(repoRoot, 'academic-research-skills');
// Local changes on top of upstream; review them when upstream changes the same files.
const KEEP = ['hooks/hooks.json', 'scripts/ars-announce-on-ars-prompt.sh', 'RELATED-PLUGINS.md'];
const SKIP_UPSTREAM = new Set(['.github']);

const headers = { 'User-Agent': 'plugin-sync', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function latestTag() {
  const res = await fetch(`https://api.github.com/repos/${UPSTREAM}/releases/latest`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for latest release`);
  return (await res.json()).tag_name;
}

const tagArg = process.argv.indexOf('--tag');
const tag = tagArg > -1 ? process.argv[tagArg + 1] : await latestTag();
const version = tag.replace(/^v/, '');
const current = JSON.parse(readFileSync(join(target, '.claude-plugin', 'plugin.json'), 'utf8')).version;

if (current === version && !process.argv.includes('--force')) {
  console.log(`already at upstream ${tag}`);
  console.log('changed=false');
  console.log(`version=${version}`);
  process.exit(0);
}

const work = mkdtempSync(join(tmpdir(), 'ars-sync-'));
try {
  const res = await fetch(`https://codeload.github.com/${UPSTREAM}/tar.gz/refs/tags/${tag}`, { headers: { 'User-Agent': 'plugin-sync' } });
  if (!res.ok) throw new Error(`download ${tag} failed: ${res.status}`);
  writeFileSync(join(work, 'src.tar.gz'), Buffer.from(await res.arrayBuffer()));
  // Relative paths + cwd: GNU tar would read "C:\..." as a remote host.
  execFileSync('tar', ['-xzf', 'src.tar.gz'], { cwd: work });
  const extracted = readdirSync(work).find((n) => n.startsWith('academic-research-skills-'));
  if (!extracted) throw new Error('unexpected tarball layout');
  const src = join(work, extracted);
  if (!existsSync(join(src, '.claude-plugin', 'plugin.json'))) throw new Error('upstream no longer ships .claude-plugin/plugin.json; resolve by hand');

  const kept = Object.fromEntries(KEEP.map((p) => [p, [readFileSync(join(target, p)), statSync(join(target, p)).mode]]));
  for (const name of readdirSync(target)) rmSync(join(target, name), { recursive: true, force: true });
  for (const name of readdirSync(src)) {
    if (!SKIP_UPSTREAM.has(name)) cpSync(join(src, name), join(target, name), { recursive: true });
  }
  for (const [p, [body, mode]] of Object.entries(kept)) {
    writeFileSync(join(target, p), body);
    chmodSync(join(target, p), mode);
  }
  // The bundle section is local; put it back into upstream's README, before "## Usage" (or at the end).
  const readme = join(target, 'README.md');
  const related = readFileSync(join(target, 'RELATED-PLUGINS.md'), 'utf8');
  const text = readFileSync(readme, 'utf8');
  const at = text.indexOf('\n## Usage\n');
  writeFileSync(readme, at < 0 ? `${text}\n${related}` : `${text.slice(0, at + 1)}${related}${text.slice(at + 1)}`);

  console.log(`synced academic-research-skills to upstream ${tag}; kept local ${KEEP.join(', ')}`);
  console.log('changed=true');
  console.log(`version=${version}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
