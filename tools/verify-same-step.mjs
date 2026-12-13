// Checks the logic block inside same-step-lab.html. Run: node tools/verify-same-step.mjs
// Seeded sampling plus an exact coverage check of the allowed round space (not a proof about the DOM, touch, audio or comprehension).
// Every round has exactly one right answer; every picture's defect is measured from its geometry; the stick levels cannot strand a child;
// the "fair measure" layout fits at the four test sizes.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../same-step-lab.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { LEVELS, makeRound, measure, defectOf, fairLayout, stickAdd, stickStep, stickSum, stickGraph, choices3 };')();
assert.equal(L.LEVELS, 6);

// A seeded generator, so every run is the same, with enough draws to reach every combination (checked below).
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rng = mulberry32(20260711);
const N = 2000, per = {}, seen = { 1: new Set(), 2: new Set(), 3: new Set(), 4: new Set(), 5: new Set(), 6: new Set() };
const distinct = (a) => new Set(a).size === a.length;
for (let lv = 1; lv <= 6; lv++) for (let it = 0; it < N; it++) for (let ri = 0; ri < 3; ri++) {
  const R = L.makeRound(lv, ri, rng); per[lv] = (per[lv] || 0) + 1;
  assert.equal(R.level, lv);
  if (lv === 1) seen[1].add(`${ri}:${R.lanes}`);
  if (lv === 2) seen[2].add(`${ri}:${[...R.lanes].sort((a, b) => a - b)}`);
  if (lv === 3) R.pics.forEach((p) => { if (p.defect !== 'none') seen[3].add(`${R.L}:${p.defect}:${p.mark}`); });
  if (lv === 4) seen[4].add(`${ri}:${[...R.sizes].sort()}:${R.W}:${R.ask.mode}:${R.ask.answer}`);
  if (lv === 5) seen[5].add(`${ri}:${R.T}`);
  if (lv === 6) seen[6].add(`${ri}:${R.s}-${R.l}`);
  if (lv === 1) {
    assert.deepEqual(R.lanes, [[4, 6, 8][ri]]);
    assert(distinct(R.ask.choices) && R.ask.choices.length === 3 && R.ask.choices.includes(R.ask.answer) && R.ask.answer === R.lanes[0], 'L1 choices');
  }
  if (lv === 2) {
    const [a, b] = R.lanes, d = Math.abs(a - b);
    assert(a !== b && a >= 3 && b >= 3 && a <= 7 && b <= 7, 'L2 lanes unequal and 3..7');
    assert.equal(R.ask.answer, d); assert(d >= 1 && d <= 4);
    assert(distinct(R.ask.choices) && R.ask.choices.length === 3 && R.ask.choices.includes(d), 'L2 choices');
  }
  if (lv === 3) {
    assert(R.L >= 4 && R.L <= 6 && R.pics.length === 3);
    let fair = 0; const defects = [];
    R.pics.forEach((p, i) => {
      const found = L.defectOf(p, R.L);                       // measured from the geometry
      if (p.defect === 'none') { fair++; assert.deepEqual(found, [], 'fair picture has no defect'); const mm = L.measure(p, R.L); assert(mm.start === 0 && mm.end === R.L && mm.gap === 0 && mm.overlap === 0 && mm.sizes === 1); assert.equal(i, R.ask.answer); }
      else { assert.deepEqual(found, [p.defect], 'a decoy has exactly its one defect: ' + p.defect + ' got ' + found); defects.push(p.defect); }
    });
    assert.equal(fair, 1); assert(distinct(defects), 'decoys have different defects');
    assert(R.pics.every((p) => p.blocks.every((q) => q.x >= 0 && q.x + q.w <= R.L)), 'blocks stay inside the pencil');
  }
  if (lv === 4) {
    assert(R.sizes.every((s) => R.W % s === 0), 'every unit divides the worm');
    assert(distinct(R.counts), 'counts differ'); assert(R.counts.every((c, i) => c === R.W / R.sizes[i]));
    const best = (R.ask.mode === 'more' || R.ask.mode === 'most') ? Math.max(...R.counts) : Math.min(...R.counts);
    assert.equal(R.counts.filter((c) => c === best).length, 1, 'exactly one right card'); assert.equal(R.counts[R.ask.answer], best);
    assert(R.W <= 8);
  }
  if (lv === 5) {
    assert([4, 5, 6, 7, 8, 9].includes(R.T)); assert.deepEqual(R.sticks, [2, 3]);
    assert(R.T > 3, 'the target is never one stick');
  }
  if (lv === 6) {
    assert(R.s < R.l && R.l <= 7 && R.l - R.s >= 1 && R.l - R.s <= 4);
    assert.equal(R.ask.answer, R.l - R.s); assert(distinct(R.ask.choices) && R.ask.choices.length === 3 && R.ask.choices.includes(R.ask.answer));
  }
}

// level 4 and 5 round order: targets for the three rounds
for (let it = 0; it < 200; it++) { assert.equal(L.makeRound(5, 0, rng).T, 5); assert([4, 7].includes(L.makeRound(5, 1, rng).T)); assert([6, 8, 9].includes(L.makeRound(5, 2, rng).T)); }

// coverage: the generator reaches every combination the plan allows, and nothing outside it (an independent list of the allowed space)
const same = (name, got, want) => { const g = [...new Set(got)].sort().join('|'), w = [...new Set(want)].sort().join('|'); assert.equal(g, w, `${name}: the generator's space differs from the allowed space\n got  ${g}\n want ${w}`); };
same('level 1', seen[1], ['0:4', '1:6', '2:8']);
{ const want = []; [[1, 2], [2, 3], [3, 4]].forEach(([lo, hi], ri) => { for (let d = lo; d <= hi; d++) for (let a = 3; a <= 7 - d; a++) want.push(`${ri}:${a},${a + d}`); }); same('level 2', seen[2], want); }
{ const want = []; for (const len of [4, 5, 6]) { want.push(`${len}:late:0`); for (let k = 1; k <= len - 2; k++) want.push(`${len}:gap:${k}`); for (let k = 1; k <= len - 1; k++) want.push(`${len}:overlap:${k}`); for (let k = 0; k <= len - 2; k++) want.push(`${len}:big:${k}`); } same('level 3', seen[3], want); }
{ const want = [], best = (sizes, W, mode) => { const c = sizes.map((x) => W / x), b = (mode === 'more' || mode === 'most') ? Math.max(...c) : Math.min(...c); return c.indexOf(b); };
  // the answer index depends on the shuffled order, so list every order
  const orders = (a) => a.length === 2 ? [a, [a[1], a[0]]] : [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
  for (const W of [4, 6, 8]) for (const mode of ['more', 'fewer']) orders([1, 2]).forEach((o) => want.push(`0:${[...o].sort()}:${W}:${mode}:${best(o, W, mode)}`));
  for (const sz of [[2, 3], [1, 3]]) for (const mode of ['more', 'fewer']) orders(sz).forEach((o) => want.push(`1:${[...o].sort()}:6:${mode}:${best(o, 6, mode)}`));
  for (const mode of ['most', 'fewest']) orders([1, 2, 3]).forEach((o) => want.push(`2:${[...o].sort()}:6:${mode}:${best(o, 6, mode)}`));
  same('level 4', seen[4], want); }
same('level 5', seen[5], ['0:5', '1:4', '1:7', '2:6', '2:8', '2:9']);
same('level 6', seen[6], [['2-3', '3-4', '4-5', '5-6'], ['2-4', '3-5', '4-6', '5-7'], ['2-5', '3-6', '4-7', '2-6']].flatMap((row, ri) => row.map((x) => `${ri}:${x}`)));

// level 5: the finite graph of every build the child can reach; nobody is stranded
let nStates = 0;
for (const T of [4, 5, 6, 7, 8, 9]) {
  const g = L.stickGraph(T);
  assert(g.states.length > 1);
  g.states.forEach((s) => {
    nStates++; assert(L.stickSum(s) <= T);
    assert(g.canFinish[s.join(',')], 'from ' + JSON.stringify(s) + ' (T=' + T + ') the hints finish the target');
    // empty is reachable by removals (a remove can take any stick), and a stick that overshoots is rejected, never lost
    [2, 3].forEach((len) => { const n = L.stickAdd(T, s, len); assert(n === null ? L.stickSum(s) + len > T : L.stickSum(n) <= T); });
  });
  assert(g.states.some((s) => L.stickSum(s) === T), 'the target is reachable');
  assert(g.states.some((s) => L.stickSum(s) === T - 1), 'the dead end (one slot left) exists and is covered by the checks above');
}

// level 3 layout at the four test sizes (stage sizes measured with tools/browser-test/screens.mjs)
const stages = { 'phone portrait 390x844': [366, 690], 'phone landscape 844x390': [820, 244], 'ipad portrait 820x1180': [796, 1026], 'ipad landscape 1180x820': [1156, 666], 'small phone 320x568': [296, 414] };   // measured with the page open, level 3 (no tray)
for (const [name, [w, h]] of Object.entries(stages)) for (const len of [4, 5, 6]) {
  const lay = L.fairLayout(w, h, len);
  assert(lay.total <= lay.availH, `${name}: three pictures and the reference strip fit (${lay.total} <= ${lay.availH})`);
  assert(lay.fh >= 64, `${name}: each picture is at least 64 px high`); assert(lay.u >= 28, `${name}: units at least 28 px (got ${lay.u})`);
}

console.log(`ok: ${Object.values(per).reduce((a, b) => a + b, 0)} seeded rounds over 6 levels (${N * 3} per level), every allowed combination reached (${Object.values(seen).map((x) => x.size).join('/')} per level); ${nStates} stick states, none stranded; level 3 defects measured from geometry`);
