import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import manifest from "../../plugin.json" with { type: "json" };
import claude from "../../.claude-plugin/plugin.json" with { type: "json" };
import { connect } from "../../scripts/connection/mcp.mjs";
import { inventory } from "../../scripts/extraction/export.mjs";
import { SERIALIZE_JS } from "../../scripts/extraction/tree.mjs";

test("MCP HTTP, SSE, session reuse and error redaction", async (t) => {
  const calls = [];
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const { method, id, params } = JSON.parse(body);
    assert.ok(req.headers["user-agent"].includes("PenpotSpec/" + manifest.version));
    calls.push([method, req.headers["mcp-session-id"], params]);
    res.setHeader("mcp-session-id", "local-test");
    if (!id) {
      res.writeHead(202);
      res.end();
      return;
    }
    if (method === "tools/call") {
      if (params.name !== "execute_code") {
        res.writeHead(403);
        res.end("token-private");
        return;
      }
      const result = {
        content: [
          {
            type: "text",
            text: JSON.stringify({ result: params.arguments.sessionId }),
          },
        ],
      };
      res.end("data: " + JSON.stringify({ id, result }) + "\n\n");
    } else
      res.end(
        JSON.stringify({
          id,
          result: {
            tools: [
              {
                name: "execute_code",
                inputSchema: { properties: { sessionId: {} } },
              },
            ],
          },
        }),
      );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const orig = process.env.PENPOT_MCP_URL;
  t.after(() => {
    server.close();
    if (orig) process.env.PENPOT_MCP_URL = orig;
    else delete process.env.PENPOT_MCP_URL;
  });
  process.env.PENPOT_MCP_URL =
    "http://127.0.0.1:" + server.address().port + "/?userToken=token-private";
  const mcp = await connect("page-tab");
  assert.equal(await mcp.execute("return null"), "page-tab");
  assert.equal(claude.version, manifest.version);
  assert.deepEqual(calls[0][2].clientInfo, {
    name: manifest.name,
    version: manifest.version,
  });
  assert.equal(calls[1][1], "local-test");
  await assert.rejects(
    mcp.call("high_level_overview"),
    (e) => e.message.includes("403") && !e.message.includes("token-private"),
  );
});
test("inventory includes tall screens and serializes inner boards only under their parent", async () => {
  const inner = { id: "inner", type: "board", name: "Nested" };
  const outer = {
    id: "outer",
    type: "board",
    name: "Long",
    width: 390,
    height: 1400,
    children: [inner],
  };
  const penpot = {
    currentFile: { id: "file" },
    currentPage: { id: "page", root: { children: [outer] } },
  };
  const inv = await inventory({
    execute: (code) => Function("penpot", code)(penpot),
  });
  assert.equal(inv.boards.length, 1);
  assert.equal(inv.nestedBoardsExcluded[0].id, "inner");
  const tree = Function("shape", SERIALIZE_JS + "return ser(shape)")(outer);
  assert.equal(tree.h, 1400);
  assert.equal(tree.children[0].id, "inner");
});
