# mcp-cli — MCP wrappers for clients without MCP support

One folder, one wrapper, every stdio MCP server in this marketplace. Any agent
or shell that can run a command can use these plugins without an MCP client.

It is zero-dependency: `mcp-cli.mjs` speaks JSON-RPC 2.0 to each server over
stdio itself. Node.js 18+ is the only requirement (Python/`uv` for `office-mcp`).

## Quick start

```bash
cd openclaude-plugins/mcp-cli

./mcp servers                                   # what's available
./mcp tools web-access                          # list tools + params
./mcp schema web-access web_search              # full input schema
./mcp call web-access web_search '{"query":"MCP protocol"}'
echo '{"query":"MCP"}' | ./mcp call web-access web_search -
```

On Windows use `mcp.cmd` (or `node mcp-cli.mjs ...`) instead of `./mcp`.

## Commands

| Command | Purpose |
|---|---|
| `mcp servers` | List configured servers |
| `mcp tools <server>` | List a server's tools and parameters |
| `mcp schema <server> <tool>` | Print a tool's full input schema |
| `mcp call <server> <tool> [args]` | Call a tool; `args` is JSON, `@file`, or `-` for stdin |

Flags: `--json` (raw output), `--timeout <ms>`, `--root <dir>`,
`--env KEY=VALUE` (repeatable, forwarded to the server).

`tools/call` prints the text content by default and exits `2` when the tool
reports an error. With `--json` it prints the full MCP result object.

## Configured servers

Registry: [`servers.json`](./servers.json). Each entry is `command` + `args` +
optional `env`, with `${ROOT}` resolved to the marketplace root and
`${env:NAME}` resolved from the environment.

| Server | Tools | Deps |
|---|---|---|
| `context7` | `ctx7_*` docs lookup | none |
| `web-access` | web search, URL fetch, GitHub search | none (API keys via env) |
| `vision-ocr` | extract text from images/PDFs | Python `rapidocr-onnxruntime`, `pymupdf`, `Pillow`, `numpy` |
| `markdown-preview` | Markdown → PDF/HTML/PNG | `@amitdevx/md2pdf`, Playwright/Chromium, `pandoc`; Python `DrissionPage` for PNG |
| `scispace` | `search_papers`, `scispace_login`, `scispace_status` | `playwright` |
| `fastmcp-browser` | 40 browser tools | Node 22+ and the FastMCP Browser extension |
| `office-mcp` | 47 Word/Excel/PowerPoint tools | `uv` with Python 3.12 |

Add your own by appending an entry to `servers.json`:

```json
{
  "servers": {
    "my-server": {
      "command": "python",
      "args": ["${ROOT}/my-server/server.py"],
      "env": { "TOKEN": "${env:MY_TOKEN}" }
    }
  }
}
```

## Using from a non-MCP agent

Give the agent the server's tool list once (`mcp tools <server>`), then let it
shell out:

```bash
./mcp call codebase-intelligence codebase_search '{"query":"auth"}'
```

Because output is plain text/JSON on stdout, it composes with `jq`, pipes, and
scripts the same way any other CLI does.

## Notes

- `codebase-intelligence` is present in the marketplace but currently has no
  `server.js` (only a cache dir), so it is not in the registry.
- Servers that need npm deps (`vision-ocr`, `markdown-preview`) must have their
  `node_modules` installed (`npm install` inside the plugin), same as for MCP.
- Env vars such as `TAVILY_API_KEYS` / `EXA_API_KEYS` come from your shell; set
  them before running, or pass `--env`.
