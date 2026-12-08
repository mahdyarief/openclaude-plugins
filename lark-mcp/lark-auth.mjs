// Shared Lark credentials + user-token storage for the lark-mcp plugin.
// Credentials are never bundled: they come from env or ~/.openclaude/lark-credentials.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const HOME = os.homedir();
export const CONFIG_DIR = path.join(HOME, '.openclaude');
export const CREDENTIALS_FILE = path.join(CONFIG_DIR, 'lark-credentials.json');
export const TOKEN_FILE = path.join(CONFIG_DIR, 'lark-user-token.json');

export const DOMAIN = process.env.LARK_DOMAIN || 'https://open.larksuite.com';
export const AUTH_URL = 'https://accounts.larksuite.com/open-apis/authen/v1/authorize';
export const TOKEN_URL = `${DOMAIN}/open-apis/authen/v2/oauth/token`;
export const DEFAULT_REDIRECT = 'http://localhost:3000/callback';
export const DEFAULT_SCOPE = 'base:table:read base:field:read base:record:retrieve offline_access';

export function loadCredentials() {
  let stored = {};
  const candidates = [CREDENTIALS_FILE, path.join(HERE, 'lark-credentials.json')];
  const found = candidates.find((f) => fs.existsSync(f));
  if (found) stored = JSON.parse(fs.readFileSync(found, 'utf8'));
  const appId = process.env.LARK_APP_ID || stored.app_id;
  const appSecret = process.env.LARK_APP_SECRET || stored.app_secret;
  const domain = process.env.LARK_DOMAIN || stored.domain || DOMAIN;
  const redirect = process.env.LARK_REDIRECT_URI || stored.redirect_uri || DEFAULT_REDIRECT;
  if (!appId || !appSecret) {
    throw new Error(
      `Lark credentials missing. Set LARK_APP_ID/LARK_APP_SECRET or create ${CREDENTIALS_FILE}:\n` +
        '{"app_id":"cli_xxx","app_secret":"xxx","domain":"https://open.larksuite.com","redirect_uri":"http://localhost:3000/callback"}'
    );
  }
  // Scopes: LARK_SCOPE env > "scopes" in the credentials file (array or string) > DEFAULT_SCOPE.
  const scopes = process.env.LARK_SCOPE || (Array.isArray(stored.scopes) ? stored.scopes.join(' ') : stored.scopes) || DEFAULT_SCOPE;
  return { appId, appSecret, domain, redirect, scope: scopes.trim().split(/\s+/).join(' ') };
}

// Scopes the config asks for that the stored token does not carry.
export function missingScopes(token = readToken()) {
  const have = new Set((token?.scope || '').split(' '));
  return loadCredentials().scope.split(' ').filter((s) => !have.has(s));
}

// Browser OAuth with the configured scopes; blocks until done. Output goes to stderr
// so it is safe inside the MCP stdio server.
export function login() {
  const r = spawnSync(process.execPath, [path.join(HERE, 'login.mjs')], { stdio: ['ignore', 2, 2] });
  if (r.status !== 0) throw new Error('Lark login failed, was cancelled or timed out');
  const miss = missingScopes();
  if (miss.length) {
    throw new Error(`Lark did not grant: ${miss.join(' ')}. Add them under the app's Permissions & Scopes, publish a version, then log in again.`);
  }
}

export function readToken() {
  if (!fs.existsSync(TOKEN_FILE)) return null;
  return JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
}

export function writeToken(token) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(token, null, 2), { mode: 0o600 });
}

export async function refreshToken(refresh) {
  const { appId, appSecret } = loadCredentials();
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      client_id: appId,
      client_secret: appSecret,
      refresh_token: refresh,
    }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error('Refresh failed: ' + JSON.stringify(json));
  // Lark may rotate the refresh token; keep the old one if it does not return a new one.
  return { ...json, obtained_at: Date.now(), refresh_token: json.refresh_token || refresh };
}

// Returns a valid access token, refreshing 5 minutes before expiry. Logs in on its own
// when there is no token, the config asks for scopes the token lacks, or refresh fails.
export async function getValidAccessToken() {
  let token = readToken();
  if (!token || missingScopes(token).length) { login(); token = readToken(); }
  const expiresAt = (token.obtained_at || 0) + ((token.expires_in || 7200) - 300) * 1000;
  if (Date.now() < expiresAt) return token.access_token;
  let next;
  try {
    next = await refreshToken(token.refresh_token);
  } catch {
    login();
    return readToken().access_token;
  }
  writeToken(next);
  return next.access_token;
}
