// Zero-dependency Chrome DevTools Protocol driver. Node 22 ships a global WebSocket, so a
// screenshot run needs only a Chrome binary — no Playwright, puppeteer, or npm install.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.CHROME,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);

export function chromePath() {
  const found = CANDIDATES.find((candidate) => {
    try {
      fs.accessSync(candidate, fs.constants.X_OK);
      return true;
    } catch {
      return false;
    }
  });
  if (!found) throw new Error(`Chrome not found; set CHROME_PATH (tried ${CANDIDATES.join(', ')})`);
  return found;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readPort(file, deadline) {
  while (Date.now() < deadline) {
    try {
      const [line] = fs.readFileSync(file, 'utf8').split('\n');
      if (Number(line) > 0) return Number(line);
    } catch {
      // Chrome has not written the file yet.
    }
    await sleep(100);
  }
  throw new Error('Chrome did not open a debugging port');
}

async function waitForVersion(port, deadline) {
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return await response.json();
    } catch {
      // The endpoint is not up yet.
    }
    await sleep(100);
  }
  throw new Error(`Chrome DevTools endpoint at 127.0.0.1:${port} did not answer`);
}

export async function launchChrome({ port = 0, timeout = 20000 } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'basecoat-cdp-'));
  const child = spawn(chromePath(), [
    '--headless=new',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--no-sandbox',
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`,
    'about:blank',
  ], { stdio: 'ignore' });

  const deadline = Date.now() + timeout;
  try {
    const actualPort = port || await readPort(path.join(profile, 'DevToolsActivePort'), deadline);
    const version = await waitForVersion(actualPort, deadline);
    return {
      port: actualPort,
      version,
      async close() {
        if (child.exitCode === null) {
          const exited = new Promise((resolve) => child.once('exit', resolve));
          child.kill();
          await Promise.race([exited, sleep(2000)]);
        }
        for (let attempt = 0; attempt < 5; attempt += 1) {
          try {
            fs.rmSync(profile, { recursive: true, force: true });
            return;
          } catch {
            await sleep(200);
          }
        }
      },
    };
  } catch (error) {
    child.kill();
    fs.rmSync(profile, { recursive: true, force: true });
    throw error;
  }
}

export async function connect(port) {
  const version = await waitForVersion(port, Date.now() + 10000);
  const socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Map();

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id !== undefined) {
      const waiter = pending.get(message.id);
      if (!waiter) return;
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(`${message.error.message} (${message.error.code})`));
      else waiter.resolve(message.result);
      return;
    }
    for (const handler of listeners.get(message.method) ?? []) {
      handler(message.params, message.sessionId);
    }
  });

  const failAll = (error) => {
    for (const waiter of pending.values()) waiter.reject(error);
    pending.clear();
  };
  socket.addEventListener('close', () => failAll(new Error('Chrome connection closed')));

  return {
    send(method, params = {}, sessionId) {
      const id = (nextId += 1);
      socket.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        setTimeout(() => {
          if (!pending.has(id)) return;
          pending.delete(id);
          reject(new Error(`CDP timeout: ${method}`));
        }, 30000).unref?.();
      });
    },
    on(method, handler) {
      if (!listeners.has(method)) listeners.set(method, new Set());
      listeners.get(method).add(handler);
      return () => listeners.get(method)?.delete(handler);
    },
    once(method, timeout = 30000) {
      return new Promise((resolve, reject) => {
        const off = this.on(method, (params, sessionId) => {
          clearTimeout(timer);
          off();
          resolve({ params, sessionId });
        });
        const timer = setTimeout(() => {
          off();
          reject(new Error(`CDP event timeout: ${method}`));
        }, timeout);
      });
    },
    close() {
      socket.close();
    },
  };
}

// A page owns one attached target and records the errors a CI run must not ignore.
export async function openPage(client, { url, width = 1280, height = 900, timeout = 20000 } = {}) {
  const { targetId } = await client.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params = {}) => client.send(method, params, sessionId);
  const errors = [];

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

  client.on('Runtime.exceptionThrown', (params, sid) => {
    if (sid !== sessionId) return;
    const details = params.exceptionDetails;
    errors.push(details?.exception?.description || details?.text || 'Uncaught exception');
  });
  client.on('Runtime.consoleAPICalled', (params, sid) => {
    if (sid !== sessionId || params.type !== 'error') return;
    errors.push(params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  });

  const page = {
    errors,
    send,
    async goto(nextUrl) {
      await send('Page.navigate', { url: nextUrl });
      const expected = new URL(nextUrl);
      const deadline = Date.now() + timeout;
      while (Date.now() < deadline) {
        try {
          const state = await page.evaluate('({ href: location.href, ready: document.readyState })');
          const actual = new URL(state.href);
          if (state.ready === 'complete' && actual.origin === expected.origin && actual.pathname === expected.pathname) {
            return;
          }
        } catch {
          // The previous document is being replaced.
        }
        await sleep(100);
      }
      throw new Error(`Page did not load ${nextUrl}`);
    },
    async reload() {
      const before = await page.evaluate('performance.timeOrigin').catch(() => null);
      await send('Page.reload', { ignoreCache: false });
      const deadline = Date.now() + timeout;
      while (Date.now() < deadline) {
        try {
          const state = await page.evaluate('({ origin: performance.timeOrigin, ready: document.readyState })');
          if (state.ready === 'complete' && state.origin !== before) return;
        } catch {
          // The previous document is being replaced.
        }
        await sleep(100);
      }
      throw new Error('Page did not finish reloading');
    },
    async evaluate(expression) {
      const result = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (result.exceptionDetails) {
        throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      }
      return result.result.value;
    },
    async waitFor(selector, wait = timeout) {
      const deadline = Date.now() + wait;
      while (Date.now() < deadline) {
        if (await page.evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`)) return;
        await sleep(100);
      }
      throw new Error(`Timed out waiting for ${selector}`);
    },
    async screenshot(file) {
      const { data } = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
    },
    async setMetrics(nextWidth, nextHeight) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: nextWidth,
        height: nextHeight,
        deviceScaleFactor: 1,
        mobile: false,
      });
    },
    async close() {
      await client.send('Target.closeTarget', { targetId });
    },
  };

  if (url) await page.goto(url);
  return page;
}
