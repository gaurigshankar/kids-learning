// Tiny Chrome DevTools driver. No npm packages; needs Node 22+ (global WebSocket) and a local Chrome/Chromium.
// Usage: import { open, cleanLogs } from './cdp.mjs'.
// Chrome: set CHROME=/path/to/chrome, or it is searched for (Playwright cache, common macOS/Linux locations, PATH).
// Server: BASE_URL (default http://localhost:8123) is where the pages are served.
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, readdirSync, mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const BASE_URL = process.env.BASE_URL || 'http://localhost:8123';

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const home = process.env.HOME || '';
  const found = [];
  try {
    const base = join(home, '.cache/ms-playwright');
    const dirs = readdirSync(base).filter((n) => n.startsWith('chromium-')).sort((a, b) => parseInt(a.split('-')[1], 10) - parseInt(b.split('-')[1], 10));
    for (const d of dirs.reverse()) for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) found.push(join(base, d, sub));
  } catch (e) { /* no Playwright cache */ }
  found.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium');
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { found.push(execFileSync('which', [name], { encoding: 'utf8' }).trim()); } catch (e) { /* not on PATH */ }
  }
  const hit = found.find((p) => p && existsSync(p));
  if (!hit) throw new Error('No Chrome found. Install Chrome or Chromium, or set CHROME=/path/to/chrome.');
  return hit;
}

// One rule for "console is clean": anything except plain console.log lines counts (errors, warnings, exceptions).
export const cleanLogs = (logs) => logs.filter((l) => !/^log:/.test(l));

const closers = new Set();
process.setMaxListeners(0);
process.on('exit', () => closers.forEach((f) => f()));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { closers.forEach((f) => f()); process.exit(130); });

export async function open(w, h, path, mobile = true) {
  const url = /^https?:/.test(path) ? path : BASE_URL + '/' + path.replace(/^\//, '');
  const dir = mkdtempSync(join(tmpdir(), 'cdp-'));
  const chrome = spawn(findChrome(), ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  let closed = false;
  const close = () => { if (closed) return; closed = true; closers.delete(close); try { chrome.kill('SIGKILL'); } catch (e) { /* gone */ } try { rmSync(dir, { recursive: true, force: true }); } catch (e) { /* busy */ } };
  closers.add(close);
  try {
    let port = 0;
    for (let i = 0; i < 75 && !port; i++) {
      const f = join(dir, 'DevToolsActivePort');
      if (existsSync(f)) port = parseInt(readFileSync(f, 'utf8').split('\n')[0], 10);
      else await new Promise((r) => setTimeout(r, 200));
    }
    if (!port) throw new Error('Chrome did not start (no DevToolsActivePort). Is CHROME correct?');
    const list = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
    const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('DevTools socket failed')); });
    let id = 0; const pend = {}; const logs = []; let status = 0, loaded = false;
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
      else if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description).join(' '));
      else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
      else if (d.method === 'Network.responseReceived' && d.params.type === 'Document') status = d.params.response.status;
      else if (d.method === 'Network.loadingFailed' && d.params.type === 'Document') status = -1;
      else if (d.method === 'Page.loadEventFired') loaded = true;
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const i = ++id; const t = setTimeout(() => { delete pend[i]; reject(new Error('DevTools call timed out: ' + method)); }, 30000);
      pend[i] = (d) => { clearTimeout(t); resolve(d); }; ws.send(JSON.stringify({ id: i, method, params }));
    });
    await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile });
    if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await send('Page.navigate', { url });
    for (let i = 0; i < 100 && !loaded && status !== -1; i++) await new Promise((r) => setTimeout(r, 100));
    await new Promise((r) => setTimeout(r, 400));
    if (status !== 200) throw new Error(`Page did not load: ${url} (status ${status === -1 ? 'connection failed' : status}). Is the server running? python3 -m http.server 8123 --bind 127.0.0.1`);
    return {
      logs,
      eval: async (e) => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description)); return r.result.result.value; },
      shot: async (f) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(f, Buffer.from(r.result.data, 'base64')); },
      wait: (ms) => new Promise((r) => setTimeout(r, ms)),
      resize: (w2, h2) => send('Emulation.setDeviceMetricsOverride', { width: w2, height: h2, deviceScaleFactor: 2, mobile }),
      tap: async (x, y) => { for (const [type, pts] of [['touchStart', [{ x, y }]], ['touchEnd', []]]) await send('Input.dispatchTouchEvent', { type, touchPoints: pts }); },
      close
    };
  } catch (e) { close(); throw e; }
}
