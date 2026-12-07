#!/usr/bin/env node
// MCP entrypoint: hand a fresh user token to the official Lark MCP and proxy stdio.
// The official OAuth handler (lark-mcp 0.5.x) double-encodes redirect_uri, so login
// lives in login.mjs and tokens are refreshed here instead.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { getValidAccessToken, loadCredentials, DOMAIN } from './lark-auth.mjs';

const require = createRequire(import.meta.url);

function findLarkMcpCli() {
  // Plugin-local install first, then a global one.
  const candidates = [
    'lark-mcp/dist/cli.js',
    '@larksuiteoapi/lark-mcp/dist/cli.js',
  ];
  for (const id of candidates) {
    try { return require.resolve(id); } catch { /* keep looking */ }
  }
  try {
    const globalRoot = require('child_process')
      .execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .trim();
    return require.resolve('@larksuiteoapi/lark-mcp/dist/cli.js', { paths: [globalRoot] });
  } catch { /* fall through */ }
  return null;
}

const { appSecret, appId } = loadCredentials();
const cli = findLarkMcpCli();
if (!cli) {
  console.error('lark-mcp: @larksuiteoapi/lark-mcp not found. Install it: npm i -g @larksuiteoapi/lark-mcp@0.5.1');
  process.exit(1);
}

let token;
try {
  token = await getValidAccessToken();
} catch (err) {
  console.error('lark-mcp: ' + err.message);
  process.exit(1);
}

const args = [
  cli, 'mcp',
  '--domain', DOMAIN,
  '--tools', process.env.LARK_TOOLS || 'preset.base.batch',
  '--token-mode', 'user_access_token',
  '-u', token,
];
const child = spawn(process.execPath, args, {
  stdio: 'inherit',
  env: { ...process.env, APP_ID: appId, APP_SECRET: appSecret, LARK_DOMAIN: DOMAIN },
});
child.on('exit', (code) => process.exit(code ?? 0));