// Checks ?level=N and the grown-up level picker in same-step-lab.html (server on :8123). Exits 1 on any FAIL.
import { open, cleanLogs } from './cdp.mjs';
const out=[]; const T=(n,ok,x='')=>out.push((ok?'PASS ':'FAIL ')+n+(x?' '+x:''));
const c = await open(390,844,'same-step-lab.html?level=5');
await c.wait(900); await c.eval("document.getElementById('play').click()"); await c.wait(1500);
T('?level=5 opens level 5 (sticks tray)', await c.eval("!!document.querySelector('[data-len=\"2\"]')"));
await c.eval("document.getElementById('dots').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); await c.wait(2400);
T('gate opens', await c.eval("!document.getElementById('gate').hidden"));
const ans = await c.eval("(function(){var m=document.getElementById('sum').textContent.match(/(\\d+) × (\\d+)/);return +m[1]*+m[2]})()");
await c.eval(`[...document.querySelectorAll('#sumopts .opt')].find(b=>b.textContent==='${ans}').click()`); await c.wait(300);
T('picker lists 6 levels', await c.eval("document.querySelectorAll('#s-level button').length") === 6);
await c.eval("document.querySelectorAll('#s-level button')[2].click()"); await c.wait(1200);
T('picking 3 shows level 3 pictures', await c.eval("document.querySelectorAll('.frame').length") === 3);
T('panels closed', await c.eval("document.getElementById('parent').hidden && document.getElementById('gate').hidden"));
T('choice saved', JSON.parse(await c.eval("localStorage.getItem('ss_v1')")).level === 3);
T('console clean', cleanLogs(c.logs).length===0, cleanLogs(c.logs).join('|'));
console.log(out.join('\n')); c.close(); process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
