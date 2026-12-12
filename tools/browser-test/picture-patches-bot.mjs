import { open, cleanLogs } from './cdp.mjs';
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
// Worked example: plays one level of picture-patches.html through the real UI using only hints and taps.
// Clicks with element.click(): this exercises the hint system and the game flow, not the touch/pointer/drag code.
// Usage: python3 -m http.server 8123 --bind 127.0.0.1 &   then   node tools/browser-test/picture-patches-bot.mjs <level> [w] [h] [maxms]
const S = mkdtempSync(join(tmpdir(), 'bot-')) + '/'; console.log('screenshots in', S);
const L = Number(process.argv[2]);
if (!Number.isInteger(L) || L < 1 || L > 9) { console.error('usage: picture-patches-bot.mjs <level 1-9> [w] [h] [maxms]'); process.exit(2); }
const W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), MAXMS = +(process.argv[5] || 150000);
const c = await open(W, H, 'picture-patches.html');
await c.eval(`localStorage.setItem('pp_v1', JSON.stringify({level:${L}})); location.reload()`); await c.wait(900);
await c.eval("document.getElementById('play').click()"); await c.wait(500);
const st = () => c.eval(`JSON.stringify({cap:document.getElementById('ctxt').textContent, stars:[...document.querySelectorAll('#dots span.on')].length, lend:!document.getElementById('levelend').hidden, patches:[...document.querySelectorAll('#pal .pick')].map(b=>b.className.replace('pick ','')), hint:document.querySelectorAll('.hint,.cell.look').length})`);
const t0 = Date.now(); let shots = 0, rounds = 0, lastStars = 0; const caps = [];
while (Date.now() - t0 < MAXMS) {
  const s = JSON.parse(await st()); if (!caps.length || caps[caps.length - 1] !== s.cap) caps.push(s.cap);
  if (s.lend) break;
  if (s.stars !== lastStars) { lastStars = s.stars; rounds++; }
  // answer-card rounds: tap a random card (fuzzing); otherwise ask Hedgy for a hint and tap the hinted control
  const r = await c.eval(`(function(){
    var b=document.getElementById('bobo');
    function click(e){ e.click(); return true; }
    var ask=document.querySelector('#pal .pick[data-n]');
    if(ask){ var cards=[...document.querySelectorAll('#pal .pick[data-n]')]; var i=Math.floor(Math.random()*cards.length); return click(cards[i])?'card':''; }
    var h=document.querySelector('#pal .pick.hint, #turn.hint, .cell .dot.hint, .cell.look');
    if(!h){ b.click(); return 'hint'; }
    h.click(); return 'click '+(h.id||h.className);
  })()`);
  if (process.env.V) console.log(r, JSON.stringify(s.patches), s.cap, s.hint);
  await c.wait(r === 'hint' ? 400 : 1300);
  if (shots < 3 && Date.now() - t0 > 4000 * (shots + 1)) { await c.shot(S + `L${L}-${shots++}.png`); }
}
const s = JSON.parse(await st()); await c.shot(S + `L${L}-end.png`);
console.log('level', L, 'rounds seen', rounds, 'levelend', s.lend, 'secs', Math.round((Date.now() - t0) / 1000));
console.log(caps.join(' | '));
const bad = cleanLogs(c.logs);
console.log('console:', bad.join('\n') || 'clean');
c.close();
if (!s.lend || bad.length) { console.error('FAIL: level did not finish or console not clean'); process.exit(1); }
