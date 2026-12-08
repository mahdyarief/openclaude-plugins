#!/usr/bin/env node
// Lark OAuth login for the plugin. Opens the browser, catches the callback on the
// registered redirect URI, and stores the user token for wrapper.mjs.
// Usage: node login.mjs [scopes...]   (default: "scopes" in lark-credentials.json, else read-only)
import http from 'node:http';
import crypto from 'node:crypto';
import { exec } from 'node:child_process';
import {
  AUTH_URL, TOKEN_URL,
  loadCredentials, writeToken,
} from './lark-auth.mjs';

const { appId, appSecret, redirect, scope: configured } = loadCredentials();
const redirectUrl = new URL(redirect);
const port = Number(redirectUrl.port || (redirectUrl.protocol === 'https:' ? 443 : 80));
const scope = process.argv.slice(2).join(' ') || configured;

const verifier = crypto.randomBytes(32).toString('base64url');
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
const state = crypto.randomBytes(8).toString('hex');

const url = new URL(AUTH_URL);
url.searchParams.set('client_id', appId);
url.searchParams.set('response_type', 'code');
url.searchParams.set('redirect_uri', redirect);
url.searchParams.set('scope', scope);
url.searchParams.set('state', state);
url.searchParams.set('code_challenge', challenge);
url.searchParams.set('code_challenge_method', 'S256');

const server = http.createServer(async (req, res) => {
  const q = new URL(req.url, redirect);
  if (q.pathname !== redirectUrl.pathname) { res.writeHead(404).end('not found'); return; }
  if (q.searchParams.get('error')) {
    const detail = q.searchParams.get('error_description') || q.searchParams.get('error');
    console.log('AUTH_ERROR:', detail);
    res.end('Authorization failed: ' + detail);
    setTimeout(() => process.exit(1), 500);
    return;
  }
  const code = q.searchParams.get('code');
  if (!code) { res.end('Missing code'); return; }
  if (q.searchParams.get('state') !== state) { res.end('State mismatch, aborting'); return; }

  const res2 = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      client_id: appId,
      client_secret: appSecret,
      code,
      redirect_uri: redirect,
      code_verifier: verifier,
    }),
  });
  const json = await res2.json();
  if (!json.access_token) { console.log('TOKEN_FAIL:', JSON.stringify(json)); res.end('Token exchange failed'); setTimeout(() => process.exit(1), 500); return; }

  writeToken({ ...json, obtained_at: Date.now() });
  console.log('TOKEN_OK');
  console.log('scope: ' + json.scope);
  res.end('Lark login succeeded. You can close this tab.');
  setTimeout(() => process.exit(0), 500);
});

server.listen(port, redirectUrl.hostname, () => {
  console.log('Scopes: ' + scope);
  console.log('Open this URL and approve:\n' + url.toString() + '\n');
  if (process.platform === 'win32') exec(`start "" "${url.toString()}"`, () => {});
  else if (process.platform === 'darwin') exec(`open "${url.toString()}"`, () => {});
  else exec(`xdg-open "${url.toString()}"`, () => {});
});
setTimeout(() => { console.log('TIMEOUT after 10 minutes'); process.exit(1); }, 10 * 60 * 1000);
