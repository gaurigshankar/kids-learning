// Cold-read screens: first screen of a page at four sizes, plus an overflow report.
// Usage: python3 -m http.server 8123 &   then   node tools/browser-test/screens.mjs <page.html> <outDir> [startLevelJS]
// startLevelJS (optional) is JS run after load, e.g. "localStorage.setItem('pp_v1', JSON.stringify({level:4})); location.reload()".
import { open } from './cdp.mjs';
import { mkdirSync } from 'node:fs';
const [page, out, pre] = [process.argv[2], process.argv[3] || '.', process.argv[4]];
if (!page) { console.log('usage: screens.mjs <page.html> <outDir> [js]'); process.exit(1); }
mkdirSync(out, { recursive: true });
for (const [w, h, name] of [[390, 844, 'phone-portrait'], [844, 390, 'phone-landscape'], [820, 1180, 'ipad-portrait'], [1180, 820, 'ipad-landscape']]) {
  const c = await open(w, h, 'http://localhost:8123/' + page);
  if (pre) { await c.eval(pre); await c.wait(900); }
  await c.eval("var p=document.getElementById('play'); if(p) p.click()"); await c.wait(1800);
  await c.shot(`${out}/${name}.png`);
  const o = await c.eval('JSON.stringify({scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight})');
  const d = JSON.parse(o); console.log(name, d.scrollW > d.vw || d.scrollH > d.vh ? 'OVERFLOW ' + o : 'fits', c.logs.length ? 'console: ' + c.logs.join(' | ') : 'console clean');
  c.close();
}
