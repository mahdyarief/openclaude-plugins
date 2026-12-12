// Adapted from joegreen-html/scripts/cdp.mjs
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : "/usr/bin/google-chrome");
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function launch({ width = 1440, height = 900 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), "penpot-chrome-"));
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-gpu",
      `--window-size=${width},${height}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  chrome.on("error", () => {});
  // Each run owns its Chrome process, port and profile.
  process.on("exit", () => {
    chrome.kill("SIGKILL");
    try {
      rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
    } catch {}
  });

  async function endpoint(targetId) {
    for (let i = 0; i < 50; i++) {
      try {
        const port = Number(
          readFileSync(join(profile, "DevToolsActivePort"), "utf8").split(
            "\n",
          )[0],
        );
        const list = await (
          await fetch(`http://127.0.0.1:${port}/json/list`)
        ).json();
        const page = list.find(
          (target) =>
            target.type === "page" && (!targetId || target.id === targetId),
        );
        if (page) return page.webSocketDebuggerUrl;
      } catch {}
      await sleep(200);
    }
    throw new Error("Chrome did not start");
  }

  let ws;
  let seq = 0;
  const pending = new Map();
  const onMessage = (message) => {
    const msg = JSON.parse(message.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject, timer } = pending.get(msg.id);
      clearTimeout(timer);
      pending.delete(msg.id);
      msg.error
        ? reject(new Error(JSON.stringify(msg.error)))
        : resolve(msg.result);
      return;
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(Error("Chrome timed out: " + method));
      }, 90000);
      pending.set(id, { resolve, reject, timer });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    if (typeof expression === "function")
      expression = `(${expression.toString()})()`;
    if (typeof expression !== "string" || !expression)
      throw new Error(`Invalid page expression: ${expression}`);
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails)
      throw new Error(
        result.exceptionDetails.exception?.description ??
          result.exceptionDetails.text,
      );
    return result.result.value;
  };
  const q = (value) => JSON.stringify(value);
  const waitFor = async (expression, timeout = 15000, interval = 200) => {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      try {
        if (await evaluate(`Boolean(${expression})`)) return true;
      } catch {}
      await sleep(interval);
    }
    throw new Error(`Timed out waiting for ${expression}`);
  };
  const gotoUrl = async (url) => {
    const result = await send("Page.navigate", { url });
    if (result.errorText) throw new Error(result.errorText);
    await waitFor(
      `Boolean(document.body && location.origin === ${q(new URL(url).origin)})`,
    );
    await sleep(1200);
  };

  const setViewport = () =>
    send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
  async function attach(targetId) {
    ws = new WebSocket(await endpoint(targetId));
    ws.onmessage = onMessage;
    await new Promise(
      (resolve, reject) => ((ws.onopen = resolve), (ws.onerror = reject)),
    );
    await send("Page.enable");
    await send("Runtime.enable");
    await setViewport();
  }
  try {
    await attach();
  } catch (error) {
    ws?.close();
    chrome.kill();
    throw error;
  }

  return {
    send,
    evaluate,
    gotoUrl,
    waitFor,
    close() {
      ws.close();
      chrome.kill();
    },
  };
}
export async function screenshot(url, width, height, selector) {
  if (!["http:", "https:"].includes(new URL(url).protocol))
    throw Error("Use an HTTP(S) URL");
  const page = await launch({ width, height });
  try {
    await page.gotoUrl(url);
    if (selector)
      await page.waitFor(
        "document.querySelector(" + JSON.stringify(selector) + ")",
      );
    await page.evaluate(async () => {
      const style = document.createElement("style");
      style.textContent =
        "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}";
      document.head.append(style);
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((i) => i.loading !== "lazy")
          .map((i) => i.decode()),
      );
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    });
    return Buffer.from(
      (await page.send("Page.captureScreenshot", { format: "png" })).data,
      "base64",
    );
  } finally {
    page.close();
  }
}
