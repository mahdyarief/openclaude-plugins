# lark-mcp

Lark/Feishu Base (bitable) access through the official
[`@larksuiteoapi/lark-mcp`](https://github.com/larksuite/lark-openapi-mcp), wrapped so
that OAuth login, token storage and refresh just work.

## Why a wrapper

`lark-mcp@0.5.x`'s built-in login always appends `?redirect_uri=` to the callback URL
(`dist/auth/provider/oauth.js:33`), producing a double-encoded redirect that Lark
rejects with `20029 Invalid redirect URL`. This plugin runs its own OAuth flow
(`login.mjs`), stores the user token, and refreshes it before handing it to
`lark-mcp` via `--user-access-token`.

## Setup

1. Install the underlying server:

   ```bash
   npm i -g @larksuiteoapi/lark-mcp@0.5.1
   ```

2. In the Lark developer console for your app
   (`https://open.larksuite.com/app/<app_id>/safe`), register the redirect URI
   exactly as in your credentials file (default `http://localhost:3000/callback`).

3. Add the user scopes and publish a version:

   ```
   base:table:read
   base:field:read
   base:record:retrieve
   offline_access
   ```

4. Provide credentials, either as env vars (`LARK_APP_ID`, `LARK_APP_SECRET`,
   optional `LARK_DOMAIN`, `LARK_REDIRECT_URI`) or in
   `~/.openclaude/lark-credentials.json`:

   ```json
   {
     "app_id": "cli_xxx",
     "app_secret": "xxx",
     "domain": "https://open.larksuite.com",
     "redirect_uri": "http://localhost:3000/callback"
   }
   ```

   This file is outside the plugin and must never be committed.

   Optional `"scopes"` (array or space-separated string) sets what login asks for;
   default is read-only (`base:table:read base:field:read base:record:retrieve offline_access`).
   For writes add e.g. `base:record:create base:record:update`. `LARK_SCOPE` env overrides it.

5. Log in: `/lark-mcp:oauth-login`, or `node login.mjs`.

   You rarely need to: any caller of `getValidAccessToken()` (the MCP wrapper, scripts
   importing `lark-auth.mjs`) opens the browser login by itself when there is no token,
   the refresh token is dead, or `scopes` lists something the token lacks. So adding a
   scope to the config is enough; the next call re-consents. The token is written to
   `~/.openclaude/lark-user-token.json` (mode 600) and refreshed automatically.

## Tools

The MCP exposes the `preset.base.batch` tool set:

- `bitable_v1_appTable_list` — list tables in a base (`app_token`, optional `page_size`)
- `bitable_v1_appTableField_list` — list fields (`app_token`, `table_id`)
- `bitable_v1_appTableRecord_search` — search records (`app_id`=app_token, `table_id`, optional `view_id`, `filter`, `sort`)
- `bitable_v1_appTableRecord_batchCreate` / `_batchUpdate`
- `bitable_v1_app_create` / `bitable_v1_appTable_create`

Arguments are nested: `{ path: {...}, params: {...}, data: {...} }`.

## Requirements

- Node.js 18+ (uses global `fetch`)
- Scope `base:record:retrieve` for reading records; without it you can list tables
  and fields but record search returns `99991679`.
