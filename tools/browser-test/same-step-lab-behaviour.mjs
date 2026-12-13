// Behaviour checks for same-step-lab.html (stick dead end and take-back, miss flows, demo cancel, tab hide). Exits 1 on any FAIL.
// Usage: python3 -m http.server 8123 --bind 127.0.0.1 &   then   node tools/browser-test/same-step-lab-behaviour.mjs
import { open, cleanLogs } from './cdp.mjs';
const out = [];
const T = (n, ok, extra = '') => { out.push((ok ? 'PASS ' : 'FAIL ') + n + (extra ? ' ' + extra : '')); };
async function game(level, w = 390, h = 844) {
  const c = await open(w, h, 'same-step-lab.html');
  await c.eval(`localStorage.setItem('ss_v1', JSON.stringify({level:${level}})); location.reload()`); await c.wait(900);
  await c.eval("document.getElementById('play').click()");
  // wait out the intro demo
  for (let i = 0; i < 40; i++) { await c.wait(500); if ((await c.eval("document.getElementById('ctxt').textContent")) === 'Now you!') break; }
  await c.wait(400); return c;
}
const q = (c, e) => c.eval(e);
// ---- L5: too long, dead end, remove any stick
{
  const c = await game(5); let ok = true;
  // intro put a 2-stick in. target 5. add 3 -> full (complete). Instead test: reload round with target by clicking supplies
  const state = () => q(c, "JSON.stringify({units:[...document.querySelectorAll('#scene .u.blk')].length, slots:[...document.querySelectorAll('#scene .u.slot')].length, cap:document.getElementById('ctxt').textContent})");
  let s = JSON.parse(await state()); T('L5 intro laid one 2-stick', s.units === 2, JSON.stringify(s));
  await q(c, "document.querySelector('[data-len=\"2\"]').click()"); await c.wait(300); s = JSON.parse(await state());
  T('L5 second 2-stick leaves one slot (dead end)', s.units === 4 && s.slots === 1, JSON.stringify(s));
  await q(c, "document.querySelector('[data-len=\"3\"]').click()"); await c.wait(300); s = JSON.parse(await state());
  T('L5 a too-long stick is refused and says so', s.units === 4 && s.cap === 'That one is too long.', JSON.stringify(s));
  await c.wait(1800);
  await q(c, "document.querySelectorAll('#scene .u.blk')[0].click()"); await c.wait(300); s = JSON.parse(await state());
  T('L5 tapping a placed stick takes it back (one tap)', s.units === 2, JSON.stringify(s));
  await q(c, "document.querySelector('[data-len=\"3\"]').click()"); await c.wait(500); s = JSON.parse(await state());
  T('L5 exact length completes the round', /built/.test(s.cap) || s.cap === 'You built it!', JSON.stringify(s));
  T('L5 console clean', cleanLogs(c.logs).length === 0, cleanLogs(c.logs).join('|')); c.close();
}
// ---- L1: remove a placed block, miss flow, wrong card returns then glow, final tap by the child
{
  const c = await game(1); let ok = true;
  const n = () => q(c, "document.querySelectorAll('#scene .u.blk').length");
  const before = await n();
  await q(c, "document.querySelector('.pile').click()"); await c.wait(200); await q(c, "document.querySelector('.pile').click()"); await c.wait(200);
  T('L1 two taps add two blocks', (await n()) === before + 2);
  await q(c, "document.querySelectorAll('#scene .u.blk')[0].click()"); await c.wait(200);
  T('L1 tapping a placed block takes it back', (await n()) === before + 1);
  const slots = await q(c, "document.querySelectorAll('#scene .u.slot').length");
  for (let i = 0; i < slots; i++) { await q(c, "document.querySelector('.pile').click()"); await c.wait(150); }
  await c.wait(300);
  const cards = await q(c, "JSON.stringify([...document.querySelectorAll('#pal .pick')].map(b=>b.dataset.c))");
  T('L1 three answer cards appear when the ribbon is covered', JSON.parse(cards).length === 3, cards);
  const nblk = await n();
  const wrong = await q(c, "(function(){var b=[...document.querySelectorAll('#pal .pick')].filter(x=>+x.dataset.c!==" + nblk + ")[0]; b.click(); return b.dataset.c})()");
  await c.wait(300);
  const capL1 = await q(c, "document.getElementById('ctxt').textContent");
  await c.wait(1400);
  T('L1 a wrong card counts the blocks one by one', capL1 === 'Count with me.' && await q(c, "document.querySelector('#scene .u.blk').textContent") === '1' && await q(c, "[...document.querySelectorAll('#scene .u.blk')].some(u=>u.textContent==='')"));
  await c.wait(6000);
  T('L1 then the right card glows and asks for a tap', (await q(c, "document.getElementById('ctxt').textContent")) === 'Tap the glowing one.' && await q(c, "!!document.querySelector('#pal .pick.hint')"));
  await q(c, "document.querySelector('#pal .pick.hint').click()"); await c.wait(600);
  T('L1 the child finishes the round with the right tap', /blocks long/.test(await q(c, "document.getElementById('ctxt').textContent")));
  T('exactly one celebration overlay shows while celebrating', await q(c, "document.querySelectorAll('.reward').length") === 1);
  await c.wait(7000);
  T('the celebration overlay is gone when the next round starts', await q(c, "document.querySelectorAll('.reward').length") === 0);
  T('L1 console clean', cleanLogs(c.logs).length === 0); c.close();
}
// ---- L4 and L6 miss flows
for (const L of [4, 6]) {
  const c = await game(L);
  const ans = await q(c, "JSON.stringify([...document.querySelectorAll('#pal .pick')].map(b=>b.dataset.c||b.textContent))");
  // click the first card; if it is the right one the round completes (fine), otherwise miss flow
  await q(c, "document.querySelectorAll('#pal .pick')[0].click()"); await c.wait(400);
  const cap = await q(c, "document.getElementById('ctxt').textContent");
  const missed = !/!$/.test(cap) || /blocks:/.test(cap);
  if (/blocks:|Count the extra/.test(cap)) { await c.wait(5200); T('L' + L + ' miss shows the evidence then the glowing card (L4: or a right pick, which also counts)', await (async () => { const k = await q(c, "document.getElementById('ctxt').textContent"); return (k === 'Tap the glowing one.' && await q(c, "!!document.querySelector('#pal .pick.hint')")) || (L === 4 && /Same worm|Which needs/.test(k)); })() , cap); }
  else T('L' + L + ' first card happened to be right (round completes)', /!/.test(cap), cap);
  if (L === 4) {
    // a right prediction is also tested: both coverings show before the round ends
    const d = await game(4);
    const right = await q(d, "(function(){var h=document.querySelector('#pal .pick.hint'); return !!h})()");
    await q(d, "document.getElementById('bobo').click()"); await d.wait(300);
    for (let i = 0; i < 8 && !(await q(d, "!!document.querySelector('#pal .pick.hint')")); i++) { await q(d, "document.getElementById('bobo').click()"); await d.wait(900); }
    await q(d, "document.querySelector('#pal .pick.hint').click()"); await d.wait(500);
    const cap4 = await q(d, "document.getElementById('ctxt').textContent");
    T('L4 a right prediction shows the counting reveal before celebrating', !/Same worm/.test(cap4) && /block/i.test(cap4), cap4);
    T('L4 reveal console clean', cleanLogs(d.logs).length === 0, cleanLogs(d.logs).join('|')); d.close();
  }
  T('L' + L + ' console clean', cleanLogs(c.logs).length === 0, cleanLogs(c.logs).join('|')); c.close();
}
// ---- double-tap on Hedgy during a demo, hide/show tab mid-resolve, pause during the intro
{
  const c = await game(3);
  await q(c, "document.getElementById('bobo').click()"); await q(c, "document.getElementById('bobo').click()"); await q(c, "document.getElementById('bobo').click()");
  await c.wait(1800); await q(c, "document.getElementById('ctxt').textContent='x'; document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); await c.wait(100); await q(c, "document.getElementById('bobo').click()"); await c.wait(300);
  T('Hedgy tap right after a touch cancelled the demo starts no second demo', (await q(c, "document.getElementById('ctxt').textContent")) === 'x');
  await c.wait(700); await q(c, "document.getElementById('bobo').click()"); await c.wait(300);
  T('a later Hedgy tap does give the next hint again', (await q(c, "document.getElementById('ctxt').textContent")) !== 'x');
  await q(c, "Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange'))"); await c.wait(300);
  await q(c, "Object.defineProperty(document,'hidden',{value:false,configurable:true}); document.dispatchEvent(new Event('visibilitychange'))"); await c.wait(800);
  T('hide/show the tab keeps the round playable', await q(c, "document.querySelectorAll('.frame').length") === 3);
  T('L3 console clean', cleanLogs(c.logs).length === 0); c.close();
}
// ---- a touch during the first-round demo cancels it and hands the round over
{
  const c = await open(390, 844, 'same-step-lab.html');
  await c.eval(`localStorage.setItem('ss_v1', JSON.stringify({level:2})); location.reload()`); await c.wait(900);
  await c.eval("document.getElementById('play').click()"); await c.wait(1500);
  await q(c, "document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); await c.wait(200);
  await q(c, "document.querySelector('.pile') && document.querySelector('.pile').click()"); await c.wait(300);
  const n1 = await q(c, "document.querySelectorAll('#scene .u.blk').length");
  await c.wait(3500);
  const n2 = await q(c, "document.querySelectorAll('#scene .u.blk').length");
  T('a touch cancels the first-round demo: the child tap counts and the hand adds nothing more', n1 >= 1 && n2 === n1, n1 + ' -> ' + n2);
  T('ghost hand hidden after cancel', await q(c, "document.getElementById('ghost').hidden"));
  T('console clean', cleanLogs(c.logs).length === 0); c.close();
}
console.log(out.join('\n'));
process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
