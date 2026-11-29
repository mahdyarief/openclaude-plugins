#!/usr/bin/env node
// mcp-cli — call any stdio MCP server (from this plugin marketplace) from a
// plain terminal, for clients/agents that do not support MCP themselves.
//
// Zero dependencies: speaks JSON-RPC 2.0 over stdio directly.
//
// Usage:
//   node mcp-cli.mjs servers
//   node mcp-cli.mjs tools   <server>
//   node mcp-cli.mjs schema  <server> <tool>
//   node mcp-cli.mjs call    <server> <tool> [json-args | @file | -]
//
// Common flags:
//   --json            print raw JSON (tools/call result, tools/list, ...)
//   --timeout <ms>    per-request timeout (default 120000)
//   --root <dir>      plugin marketplace root (default: parent of this folder)
//   --env K=V         extra env var passed to the server (repeatable)

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = dirname(HERE);
const PROTOCOL_VERSION = '2024-11-05';

const HELP = `mcp-cli — call stdio MCP servers from a terminal

Commands:
  servers                          List configured servers
  tools   <server>                 List a server's tools
  schema  <server> <tool>          Show one tool's input schema
  call    <server> <tool> [args]   Call a tool (args = JSON, @file, or - for stdin)

Flags:
  --json             Raw JSON output
  --timeout <ms>     Request timeout (default 120000)
  --root <dir>       Marketplace root (default: parent of mcp-cli/)
  --env KEY=VALUE    Extra environment for the server (repeatable)

Examples:
  node mcp-cli.mjs tools web-access
  node mcp-cli.mjs call web-access web_search '{"query":"mcp protocol"}'
  echo '{"query":"mcp"}' | node mcp-cli.mjs call web-access web_search -
`;

function die(msg, code = 1) {
  process.stderr.write(`mcp-cli: ${msg}\n`);
  process.exit(code);
}

function parseArgv(argv) {
  const opts = { json: false, timeout: 120000, root: DEFAULT_ROOT, env: {}, positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '--timeout') opts.timeout = Number(argv[++i]);
    else if (a === '--root') opts.root = resolve(argv[++i]);
    else if (a === '--env') {
      const kv = argv[++i] ?? '';
      const eq = kv.indexOf('=');
      if (eq < 0) die(`--env expects KEY=VALUE, got: ${kv}`);
      opts.env[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else opts.positional.push(a);
  }
  if (!Number.isFinite(opts.timeout) || opts.timeout <= 0) die('--timeout must be a positive number of ms');
  return opts;
}

function loadRegistry(root) {
  const file = join(root, 'mcp-cli', 'servers.json');
  let raw;
  try {
    raw = readFileSync(file, 'utf8');
  } catch {
    die(`cannot read registry: ${file}`);
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    die(`invalid JSON in ${file}: ${e.message}`);
  }
  const servers = data.servers ?? data;
  const out = {};
  for (const [name, def] of Object.entries(servers)) {
    const subst = (v) =>
      String(v)
        .replace(/\$\{ROOT\}/g, root)
        .replace(/\$\{env:([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, k) => process.env[k] ?? '');
    out[name] = {
      command: subst(def.command),
      args: (def.args ?? []).map(subst),
      cwd: def.cwd ? resolve(root, subst(def.cwd)) : root,
      env: Object.fromEntries(Object.entries(def.env ?? {}).map(([k, v]) => [k, subst(v)])),
      timeout: def.timeout,
      description: def.description ?? '',
    };
  }
  return out;
}

class McpClient {
  constructor(cfg, { timeout, extraEnv }) {
    this.timeout = timeout;
    this.nextId = 1;
    this.pending = new Map();
    this.buffer = '';
    this.stderr = '';
    this.exited = null;

    this.child = spawn(cfg.command, cfg.args, {
      cwd: cfg.cwd,
      env: { ...process.env, ...cfg.env, ...extraEnv },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });

    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (chunk) => this._onData(chunk));
    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (chunk) => {
      this.stderr += chunk;
      if (this.stderr.length > 64000) this.stderr = this.stderr.slice(-32000);
    });
    this.child.on('error', (e) => this._failAll(`failed to start server (${cfg.command}): ${e.message}`));
    this.child.on('exit', (code, signal) => {
      this.exited = { code, signal };
      const tail = this.stderr.trim();
      this._failAll(
        `server exited before responding (code=${code}${signal ? ` signal=${signal}` : ''})` +
          (tail ? `\n--- server stderr ---\n${tail}` : ''),
      );
    });
  }

  _onData(chunk) {
    this.buffer += chunk;
    let idx;
    while ((idx = this.buffer.indexOf('\n')) >= 0) {
      const line = this.buffer.slice(0, idx).trim();
      this.buffer = this.buffer.slice(idx + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        continue; // ignore non-protocol noise on stdout
      }
      if (msg.id != null && this.pending.has(msg.id)) {
        const { resolve: res, reject, timer } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        clearTimeout(timer);
        if (msg.error) reject(new Error(`${msg.error.message ?? 'JSON-RPC error'} (code ${msg.error.code ?? '?'})`));
        else res(msg.result);
      }
    }
  }

  _failAll(message) {
    for (const { reject, timer } of this.pending.values()) {
      clearTimeout(timer);
      reject(new Error(message));
    }
    this.pending.clear();
  }

  request(method, params) {
    const id = this.nextId++;
    return new Promise((res, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`timeout after ${this.timeout}ms waiting for ${method}`));
      }, this.timeout);
      this.pending.set(id, { resolve: res, reject, timer });
      const payload = JSON.stringify({ jsonrpc: '2.0', id, method, params: params ?? {} });
      this.child.stdin.write(payload + '\n');
    });
  }

  notify(method, params) {
    this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params: params ?? {} }) + '\n');
  }

  async initialize() {
    const result = await this.request('initialize', {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: 'mcp-cli', version: '1.0.0' },
    });
    this.notify('notifications/initialized');
    return result;
  }

  close() {
    try {
      this.child.stdin.end();
    } catch {}
    try {
      this.child.kill();
    } catch {}
  }
}

function isObject(v) {
  return v !== null && typeof v === 'object';
}

function describeTool(t) {
  const flags = [];
  const schema = t.inputSchema ?? {};
  const required = new Set(schema.required ?? []);
  const props = schema.properties ?? {};
  const params = Object.keys(props).map((k) => (required.has(k) ? k : `${k}?`));
  if (params.length) flags.push(`(${params.join(', ')})`);
  const desc = (t.description ?? '').replace(/\s+/g, ' ').trim();
  return `${t.name}${flags.length ? ' ' + flags[0] : ''}${desc ? `  — ${desc}` : ''}`.trimEnd();
}

function renderContent(result, json) {
  if (json) return JSON.stringify(result, null, 2);
  const content = Array.isArray(result?.content) ? result.content : null;
  if (!content) return JSON.stringify(result, null, 2);
  const parts = [];
  for (const c of content) {
    if (c.type === 'text') parts.push(c.text);
    else if (c.type === 'image') parts.push(`[image ${c.mimeType ?? ''} ${c.data ? `${c.data.length}b base64` : ''}]`.trim());
    else if (c.type === 'resource') parts.push(`[resource ${c.resource?.uri ?? ''}]`);
    else parts.push(`[${c.type ?? 'content'}]`);
  }
  let out = parts.join('\n');
  if (isObject(result?.structuredContent)) out += '\n' + JSON.stringify(result.structuredContent, null, 2);
  if (result?.isError) out = `[tool error]\n${out}`;
  return out || '(no content)';
}

function readArgsJson(raw) {
  const src = raw === '-' ? readFileSync(0, 'utf8') : raw.startsWith('@') ? readFileSync(raw.slice(1), 'utf8') : raw;
  if (!src.trim()) return {};
  try {
    return JSON.parse(src);
  } catch (e) {
    die(`arguments are not valid JSON: ${e.message}`);
  }
}

async function main() {
  const opts = parseArgv(process.argv.slice(2));
  if (opts.help || opts.positional.length === 0) {
    process.stdout.write(HELP);
    return;
  }

  const registry = loadRegistry(opts.root);
  const [cmd, serverName, toolName, ...rest] = opts.positional;

  if (cmd === 'servers' || cmd === 'list') {
    const width = Math.max(...Object.keys(registry).map((n) => n.length), 6);
    const lines = Object.entries(registry).map(
      ([name, cfg]) => `${name.padEnd(width)}  ${cfg.description || `${cfg.command} ${cfg.args.join(' ')}`}`,
    );
    process.stdout.write(lines.join('\n') + '\n');
    return;
  }

  if (!registry[serverName]) {
    die(`unknown server "${serverName}". Known: ${Object.keys(registry).join(', ')}`);
  }
  const cfg = registry[serverName];
  const timeout = cfg.timeout ?? opts.timeout;
  const client = new McpClient(cfg, { timeout, extraEnv: opts.env });

  try {
    await client.initialize();

    if (cmd === 'tools') {
      const { tools = [] } = await client.request('tools/list', {});
      if (opts.json) {
        process.stdout.write(JSON.stringify({ tools }, null, 2) + '\n');
      } else if (!tools.length) {
        process.stdout.write('(no tools)\n');
      } else {
        process.stdout.write(tools.map(describeTool).join('\n') + '\n');
      }
      return;
    }

    if (cmd === 'schema') {
      if (!toolName) die('schema requires <tool>');
      const { tools = [] } = await client.request('tools/list', {});
      const tool = tools.find((t) => t.name === toolName);
      if (!tool) die(`tool "${toolName}" not found on ${serverName}`);
      process.stdout.write(JSON.stringify(tool, null, 2) + '\n');
      return;
    }

    if (cmd === 'call') {
      if (!toolName) die('call requires <tool>');
      const args = readArgsJson(rest.join(' ') || '{}');
      const result = await client.request('tools/call', { name: toolName, arguments: args });
      process.stdout.write(renderContent(result, opts.json) + '\n');
      process.exitCode = result?.isError ? 2 : 0;
      return;
    }

    die(`unknown command "${cmd}". Run with --help.`);
  } catch (e) {
    process.stderr.write(`mcp-cli: ${e.message}\n`);
    process.exitCode = 1;
  } finally {
    client.close();
  }
}

main().catch((e) => die(e.message));
