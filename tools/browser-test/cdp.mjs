// Tiny Chrome DevTools driver (no npm packages). Usage: import { open } from './cdp.mjs'.
// Chrome path: set CHROME=/path/to/chrome, or it uses the Playwright Chromium in ~/.cache/ms-playwright.
import { spawn } from 'node:child_process';
import { writeFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = process.env.HOME + '/.cache/ms-playwright';
  let d; try { d = readdirSync(base).filter((n) => n.startsWith('chromium-')).sort().pop(); } catch (e) {}
  if (!d) throw new Error('No Chrome found: set CHROME=/path/to/chrome');
  return join(base, d, 'chrome-linux64/chrome');
}
const CH = findChrome();
export async function open(w, h, url, mobile = true) {
  const port = 9300 + Math.floor(Math.random() * 500);
  const p = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=' + port, '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'cdp-')), 'about:blank'], { stdio: 'ignore' });
  let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (list.length) break; } catch (e) {} await new Promise((r) => setTimeout(r, 200)); }
  const ws = new WebSocket(list[0].webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = {}; const logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } else if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description).join(' ')); else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile });
  await send('Page.navigate', { url }); await new Promise((r) => setTimeout(r, 800));
  const c = {
    logs,
    eval: async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description)); return r.result.result.value; },
    shot: async (f) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(f, Buffer.from(r.result.data, 'base64')); },
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    resize: (w2, h2) => send('Emulation.setDeviceMetricsOverride', { width: w2, height: h2, deviceScaleFactor: 2, mobile }),
    close: () => { ws.close(); p.kill(); }
  };
  return c;
}
