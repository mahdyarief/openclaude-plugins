import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import manifest from "../../plugin.json" with { type: "json" };

export function config() {
  if (process.env.PENPOT_MCP_URL)
    return { source: "PENPOT_MCP_URL", url: process.env.PENPOT_MCP_URL };
  for (const name of [
    ".agents/mcp.json",
    ".claude.json",
    ".codex/config.toml",
  ]) {
    const file = join(homedir(), name);
    if (!existsSync(file)) continue;
    const data = readFileSync(file, "utf8");
    let url;
    if (name.endsWith(".toml")) {
      const section = data
        .split(/^\[mcp_servers\.penpot\]\s*$/m)[1]
        ?.split(/^\[/m)[0];
      url = section?.match(/^\s*url\s*=\s*["']([^"']+)["']/m)?.[1];
    } else {
      let json;
      try {
        json = JSON.parse(data);
      } catch {
        continue;
      }
      url = (json.mcpServers ?? json).penpot?.url;
    }
    if (url) return { source: name, url };
  }
  return {};
}
export async function connect(session) {
  const { url } = config();
  if (!url) throw Error("Set PENPOT_MCP_URL or run setup for instructions");
  const endpoint = new URL(url);
  if (
    endpoint.protocol !== "https:" &&
    !(
      endpoint.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname)
    )
  )
    throw Error("Use HTTPS or local HTTP");
  let sid,
    id = 0;
  async function rpc(method, params) {
    const request = { jsonrpc: "2.0", method, params };
    if (!method.startsWith("notifications/")) request.id = ++id;
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "User-Agent": `Mozilla/5.0 PenpotSpec/${manifest.version}`,
    };
    if (sid) headers["mcp-session-id"] = sid;
    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(90000),
      body: JSON.stringify(request),
    });
    if (!res.ok)
      throw Error(
        "MCP HTTP " + res.status + " (check endpoint and credentials)",
      );
    sid = res.headers.get("mcp-session-id") ?? sid;
    const body = await res.text();
    if (!request.id) return;
    let msg;
    try {
      msg = body.trimStart().startsWith("{")
        ? JSON.parse(body)
        : body
            .split("\n")
            .filter((l) => l.startsWith("data:"))
            .map((l) => JSON.parse(l.slice(5)))
            .find((m) => m.id === request.id);
    } catch {
      throw Error("Invalid MCP response");
    }
    if (!msg?.result || msg.id !== request.id)
      throw Error("MCP failed: " + method);
    return msg.result;
  }
  await rpc("initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: manifest.name, version: manifest.version },
  });
  await rpc("notifications/initialized");
  const { tools } = await rpc("tools/list", {});
  async function call(name, args = {}) {
    const props =
      tools.find((t) => t.name === name)?.inputSchema.properties ?? {};
    if (session && ["execute_code", "export_shape"].includes(name)) {
      const key = ["sessionId", "session_id"].find((k) => k in props);
      if (!key) throw Error("Server does not support explicit sessions");
      args[key] = session;
    }
    const result = await rpc("tools/call", { name, arguments: args });
    if (result.isError)
      throw Error(name + " failed. Check the active Penpot tab and session.");
    return result.content;
  }
  async function execute(code) {
    const content = await call("execute_code", { code });
    try {
      return JSON.parse(content.find((c) => c.type === "text").text).result;
    } catch {
      throw Error("No design result. Check selected Penpot session.");
    }
  }
  return { tools, call, execute };
}
