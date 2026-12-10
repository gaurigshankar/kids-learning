// Checks the logic block inside picture-patches.html. Run: node tools/verify-picture-patches.mjs
// Every round must have exactly one right answer: levels 1-4 and 6-8 one patch fits one space under turning (never flipping), the decoys fit nowhere;
// level 3 two patches fit two different spaces; level 5 and 9 have exactly one way to fill the space; level 4 has one number of turns; level 7 one count.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../picture-patches.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { SHAPES, ROUNDS, BOARD, makeRound, rotN, flip, key, turnsNeeded, orients, tilings, solve, size };')();

let seed = 4242;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const inB = (cells, N) => cells.every(([x, y]) => x >= 0 && y >= 0 && x < N && y < N);
const noOverlap = (holes) => { const s = new Set(); for (const h of holes) for (const [x, y] of h.cells) { assert(!s.has(x + ',' + y), 'holes overlap'); s.add(x + ',' + y); } };
const fitsHole = (p, h) => L.turnsNeeded(p.cells, h.cells) >= 0;

// turning basics
assert.equal(L.key(L.rotN(L.SHAPES.l3, 4)), L.key(L.SHAPES.l3), 'four turns is no turn');
for (const n of ['l4', 'j4', 's4', 'z4']) { assert(L.turnsNeeded(L.SHAPES[n], L.flip(L.SHAPES[n])) < 0, n + ' is not its own mirror'); }
for (const n of ['l3', 't4', 'l4', 'j4']) assert.equal(L.orients(L.SHAPES[n]), 4, n + ' has four directions');
assert(L.turnsNeeded(L.SHAPES.l4, L.SHAPES.j4) < 0, 'L and J are mirror images, not turns of each other');
assert(L.turnsNeeded(L.SHAPES.s4, L.SHAPES.z4) < 0, 'S and Z are mirror images');
for (const [n, s] of Object.entries(L.SHAPES)) { assert.equal(L.key(s), L.key(L.rotN(s, 0)), n + ' normalised'); }

const n = {};
const count = (lv) => (n[lv] = (n[lv] || 0) + 1);
const PER = 250;
for (let lv = 1; lv <= 9; lv++) {
  assert.equal(L.ROUNDS[lv].length, 3, 'three rounds per level');
  for (let it = 0; it < PER; it++) for (let ri = 0; ri < 3; ri++) {
    const R = L.makeRound(lv, ri, rnd); count(lv);
    assert.equal(R.N, L.BOARD[lv]); assert(R.theme && R.theme.emoji);
    R.holes.forEach((h) => assert(inB(h.cells, R.N), 'hole on the board (level ' + lv + ')')); noOverlap(R.holes);
    const ids = R.patches.map((p) => p.id); assert.equal(new Set(ids).size, ids.length, 'patch ids unique');
    if (lv <= 2) {
      const h = R.holes[0]; const fits = R.patches.filter((p) => fitsHole(p, h));
      assert.equal(fits.length, 1, 'level ' + lv + ': exactly one patch fits'); assert.equal(fits[0].id, R.answer.id); assert.equal(R.patches.length, 3);
      const t = L.turnsNeeded(fits[0].cells, h.cells);
      if (lv === 1) { assert.equal(t, 0, 'level 1: it fits as it is'); R.patches.filter((p) => p.id !== R.answer.id).forEach((p) => assert.notEqual(p.cells.length, h.cells.length, 'level 1 decoys are a different size')); }
      else { assert.equal(t, 1, 'level 2: one turn'); }
    } else if (lv === 3) {
      assert.equal(R.holes.length, 2); assert.equal(R.patches.length, 2);
      const [a, b] = R.patches; const ha = R.holes.filter((h) => fitsHole(a, h)), hb = R.holes.filter((h) => fitsHole(b, h));
      assert.equal(ha.length, 1, 'each patch fits exactly one space'); assert.equal(hb.length, 1); assert.notEqual(ha[0], hb[0]);
      const turnsList = R.answer.map.map(([id, t]) => t); assert(turnsList.includes(0) && turnsList.some((t) => t > 0), 'one fits as it is, one needs a turn');
    } else if (lv === 4) {
      const p = R.patches[0], h = R.holes[0], t = L.turnsNeeded(p.cells, h.cells);
      assert(t >= 1 && t <= 3 && L.orients(p.cells) === 4, 'level 4: one clear number of turns'); assert.equal(R.ask.answer, t); assert.deepEqual(R.ask.choices, [1, 2, 3]);
    } else if (lv === 5 || lv === 9) {
      const reg = R.holes[0].cells; assert.equal(new Set(reg.map((c) => c + '')).size, reg.length);
      assert.equal(L.tilings(reg, R.patches.map((p) => p.cells), 3), 1, 'level ' + lv + ': exactly one way to fill the space');
      assert.equal(R.patches.length, lv === 5 ? 2 : 4);
      assert.equal(new Set(R.patches.map((p) => p.shape)).size, R.patches.length, 'no two patches are the same shape (they could swap places)');
      if (lv === 5) assert(reg.length >= 5 && reg.length <= 7); else assert(reg.length >= 10 && reg.length <= 14);
      assert.equal(new Set(R.patches.map((p) => p.ci)).size, R.patches.length, 'every patch its own colour');
    } else if (lv === 6) {
      const h = R.holes[0], good = R.patches.filter((p) => fitsHole(p, h)); assert.equal(good.length, 1, 'level 6: one patch can be turned to fit');
      const mir = R.patches.filter((p) => p.id === R.mirror)[0]; assert(mir && !fitsHole(mir, h), 'the mirror image fits in no turn'); assert(L.turnsNeeded(good[0].cells, h.cells) >= 1, 'the right patch has to be turned');
      assert(L.turnsNeeded(L.flip(mir.cells), h.cells) >= 0, 'but flipping it would fit (that is the trap)'); assert.equal(good[0].id, R.answer.id);
    } else if (lv === 7) {
      const h = R.holes[0], fits = R.patches.filter((p) => fitsHole(p, h)); assert.equal(fits.length, 1); assert.equal(fits[0].id, R.answer.id); assert(L.turnsNeeded(fits[0].cells, h.cells) >= 1, 'level 7: it has to be turned');
      R.patches.forEach((p) => assert.equal(p.cells.length, h.cells.length, 'all patches have the same number of squares'));
      assert.equal(R.ask.answer, h.cells.length); assert.equal(new Set(R.ask.choices).size, 3); assert(R.ask.choices.includes(R.ask.answer)); assert(R.ask.choices.every((c) => c >= 3 && c <= 8));
      assert(h.cells.length >= 5 && h.cells.length <= 6);
    } else if (lv === 8) {
      assert.equal(R.holes.length, 3); assert.equal(R.patches.length, 1);
      const fits = R.holes.filter((h) => fitsHole(R.patches[0], h)); assert.equal(fits.length, 1, 'level 8: exactly one space is the right shape');
      assert.equal(R.holes.indexOf(fits[0]), R.answer.hole); assert(L.turnsNeeded(R.patches[0].cells, fits[0].cells) >= 1, 'it has to be turned');
    }
  }
}
console.log('ok: ' + Object.values(n).reduce((a, b) => a + b, 0) + ' rounds over 9 levels (' + PER * 3 + ' per level), every round has exactly one right answer');
