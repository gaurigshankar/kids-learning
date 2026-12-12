// First screen of each level at four sizes, with a pass/fail exit code (load, overflow, console).
// Usage: python3 -m http.server 8123 --bind 127.0.0.1 &   then
//   node tools/browser-test/screens.mjs <page.html> <outDir> [--key pp_v1 --levels 1,2,3] [--hide "#cap,#ctxt"]
// --key/--levels start each level via localStorage {level:N} (use the game's own key). --hide hides the caption so you
// see only the picture (the cold-read view). The PNGs are for an independent viewer (see WORKFLOW.md step 7).
import { open, cleanLogs } from './cdp.mjs';
import { mkdirSync } from 'node:fs';
const a = process.argv.slice(2), page = a[0], out = a[1];
const opt = (n) => { const i = a.indexOf('--' + n); return i > 0 ? a[i + 1] : ''; };
if (!page || !out) { console.log('usage: screens.mjs <page.html> <outDir> [--key K --levels 1,2] [--hide sel]'); process.exit(2); }
const key = opt('key'), levels = opt('levels') ? opt('levels').split(',').map(Number) : [0], hide = opt('hide');
if (levels.some((n) => !Number.isInteger(n) || n < 0) || (levels[0] && !key)) { console.error('--levels needs integers and --key'); process.exit(2); }
mkdirSync(out, { recursive: true });
let failed = false;
for (const L of levels) for (const [w, h, name] of [[390, 844, 'phone-portrait'], [844, 390, 'phone-landscape'], [820, 1180, 'ipad-portrait'], [1180, 820, 'ipad-landscape']]) {
  let c;
  try {
    c = await open(w, h, page);
    if (L) { await c.eval(`localStorage.setItem(${JSON.stringify(key)}, JSON.stringify({level:${L}})); location.reload()`); await c.wait(900); }
    const hasPlay = await c.eval("!!document.getElementById('play')");
    if (hasPlay) { await c.eval("document.getElementById('play').click()"); await c.wait(1800); }
    if (hide) await c.eval(`(function(){var s=document.createElement('style');s.textContent=${JSON.stringify(hide + '{visibility:hidden !important}')};document.head.appendChild(s)})()`);
    await c.shot(`${out}/${L ? 'L' + L + '-' : ''}${name}.png`);
    const d = JSON.parse(await c.eval('JSON.stringify({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight})'));
    const bad = cleanLogs(c.logs), over = d.sw > d.vw || d.sh > d.vh;
    if (over || bad.length) failed = true;
    console.log((L ? 'L' + L + ' ' : '') + name, over ? 'OVERFLOW ' + JSON.stringify(d) : 'fits', bad.length ? 'CONSOLE: ' + bad.join(' | ') : 'console clean');
  } catch (e) { failed = true; console.error('FAIL', name, e.message); }
  finally { if (c) c.close(); }
}
process.exit(failed ? 1 : 0);
