// Plays one level of same-step-lab.html through the real UI using only the game's hints, plus random picks on the picture level.
// Clicks with element.click(): this exercises the hint system and the game flow, not touch/pointer code.
// Usage: python3 -m http.server 8123 --bind 127.0.0.1 &   then   node tools/browser-test/same-step-lab-bot.mjs <level 1-6> [w] [h] [maxms]
import { open, cleanLogs } from './cdp.mjs';
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const L = Number(process.argv[2]);
if (!Number.isInteger(L) || L < 1 || L > 6) { console.error('usage: same-step-lab-bot.mjs <level 1-6> [w] [h] [maxms]'); process.exit(2); }
const W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), MAXMS = +(process.argv[5] || 150000);
const S = mkdtempSync(join(tmpdir(), 'ssbot-')) + '/'; console.log('screenshots in', S);
const c = await open(W, H, 'same-step-lab.html');
await c.eval(`localStorage.setItem('ss_v1', JSON.stringify({level:${L}})); location.reload()`); await c.wait(900);
await c.eval("document.getElementById('play').click()"); await c.wait(500);
const st = () => c.eval(`JSON.stringify({cap:document.getElementById('ctxt').textContent, stars:[...document.querySelectorAll('#dots span.on')].length, lend:!document.getElementById('levelend').hidden})`);
const t0 = Date.now(); let shots = 0, rounds = 0, lastStars = 0; const caps = [];
while (Date.now() - t0 < MAXMS) {
  const s = JSON.parse(await st()); if (!caps.length || caps[caps.length - 1] !== s.cap) caps.push(s.cap);
  if (s.lend) break;
  if (s.stars !== lastStars) { lastStars = s.stars; rounds++; }
  const r = await c.eval(`(function(){
    var h=document.querySelector('#pal .pick.hint')||document.querySelector('.frame.hint')||(document.querySelector('#pal .supply')&&document.querySelector('.u.blk.extra'));
    if(h){ h.click(); return 'click'; }
    var fr=[...document.querySelectorAll('.frame')]; if(fr.length && !document.querySelector('.frame.off')){ fr[Math.floor(Math.random()*fr.length)].click(); return 'frame'; }
    document.getElementById('bobo').click(); return 'hint';
  })()`);
  if (process.env.V) console.log(r, s.cap);
  await c.wait(r === 'hint' ? 400 : 1300);
  if (shots < 3 && Date.now() - t0 > 4000 * (shots + 1)) await c.shot(S + `L${L}-${shots++}.png`);
}
const s = JSON.parse(await st()); await c.shot(S + `L${L}-end.png`);
console.log('level', L, 'rounds seen', rounds, 'levelend', s.lend, 'secs', Math.round((Date.now() - t0) / 1000));
console.log(caps.join(' | '));
const bad = cleanLogs(c.logs);
console.log('console:', bad.join('\n') || 'clean');
c.close();
if (!s.lend || bad.length) { console.error('FAIL: level did not finish or console not clean'); process.exit(1); }
