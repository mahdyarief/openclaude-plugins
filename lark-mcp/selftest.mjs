#!/usr/bin/env node
// Self-check: spawn wrapper.mjs as an MCP server and run one record search.
// Usage: node selftest.mjs [app_token] [table_id] [view_id]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadCredentials, readToken } from './lark-auth.mjs';

const [appToken, tableId, viewId] = process.argv.slice(2);
if (!appToken || !tableId) {
  console.error('Usage: node selftest.mjs <app_token> <table_id> [view_id]');
  process.exit(1);
}

const { domain } = loadCredentials();
const token = readToken();
if (!token) {
  console.error('No token. Run login.mjs first.');
  process.exit(1);
}
const scopes = (token.scope || '').split(' ');
const missing = ['base:table:read', 'base:field:read', 'base:record:retrieve'].filter((s) => !scopes.includes(s));
console.log('scope:', token.scope);
if (missing.length) console.log('MISSING SCOPES:', missing.join(', '), '(re-run login.mjs after publishing them)');

// The SDK ships inside the lark-mcp install.
const require = createRequire(import.meta.url);
let cli;
try {
  cli = require.resolve('@larksuiteoapi/lark-mcp/dist/cli.js');
} catch {
  try {
    const globalRoot = require('node:child_process')
      .execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .trim();
    cli = require.resolve('@larksuiteoapi/lark-mcp/dist/cli.js', { paths: [globalRoot] });
  } catch { /* handled below */ }
}
if (!cli) {
  console.error('lark-mcp not installed. npm i -g @larksuiteoapi/lark-mcp@0.5.1');
  process.exit(1);
}
const fromLark = createRequire(cli);
const { Client } = fromLark('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = fromLark('@modelcontextprotocol/sdk/client/stdio.js');

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL('./wrapper.mjs', import.meta.url))],
  stderr: 'pipe',
  env: { ...process.env, LARK_DOMAIN: domain },
});
const client = new Client({ name: 'lark-mcp-selftest', version: '1.0.0' }, { capabilities: {} });
await client.connect(transport);

const tools = await client.listTools();
console.log('tools:', tools.tools.map((t) => t.name).join(', '));

const res = await client.callTool({
  name: 'bitable_v1_appTableRecord_search',
  arguments: {
    path: { app_token: appToken, table_id: tableId },
    params: { page_size: 3 },
    data: viewId ? { view_id: viewId } : {},
  },
});
const text = res.content?.[0]?.text ?? JSON.stringify(res);
let parsed;
try { parsed = JSON.parse(text); } catch { /* error text */ }
if (parsed?.code) {
  console.error('FAIL code=' + parsed.code + ' msg=' + parsed.msg);
  process.exit(1);
}
const items = parsed?.items ?? parsed?.data?.items ?? [];
console.log('OK total=' + (parsed?.total ?? parsed?.data?.total) + ' items=' + items.length);
await client.close();
