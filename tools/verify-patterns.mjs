// Checks the logic block inside pattern-train.html: every puzzle has exactly one right answer per empty wagon.
// Run: node tools/verify-patterns.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../pattern-train.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { THEMES, THEME_KEYS, ROUNDS, makeRound, isFit, nextEmpty, findUnit, unitIndex };')();

// a tiny seeded random so the run is repeatable
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

const isPeriodic = (seq, p, upto = seq.length) => { for (let i = p; i < upto; i++) if (seq[i] !== seq[i - p]) return false; return true; };
let puzzles = 0, wrongChecked = 0;

for (const level of [1, 2, 3]) {
  for (let ri = 0; ri < 3; ri++) {
    for (let run = 0; run < 300; run++) {
      const R = L.makeRound(level, ri, rnd);
      puzzles++;
      const U = R.unit.length;
      assert(U >= 2 && U <= 3, 'unit length');
      assert.equal(R.seq.length, R.n);
      assert(isPeriodic(R.seq, U), 'sequence repeats its unit');
      for (let p = 1; p < U; p++) assert(!isPeriodic(R.seq, p), `unit "${R.unit}" must be the shortest repeat (period ${p})`);
      // at least two whole units are visible before the first gap
      assert(Math.min(...R.gaps) >= 2 * U, `two whole units shown before the first gap (level ${level} round ${ri})`);
      // shown pieces are exactly the non-gaps
      R.shown.forEach((s, i) => assert.equal(s, !R.gaps.includes(i)));
      // the choices contain every right answer, are distinct, belong to the theme, and have the promised count
      assert.equal(new Set(R.palette).size, R.palette.length);
      assert(R.palette.every((x) => x >= 0 && x < L.THEMES[R.theme].length));
      assert.equal(R.palette.length, L.ROUNDS[level][ri].p);
      for (const g of R.gaps) assert(R.palette.includes(R.seq[g]), 'right answer is among the choices');
      // exactly one right answer: any other choice in a gap breaks the repeat against a neighbour U away
      for (const g of R.gaps) {
        for (const d of R.palette) {
          if (d === R.seq[g]) { assert(L.isFit(R, g, d)); continue; }
          assert(!L.isFit(R, g, d), 'isFit rejects a wrong choice');
          const alt = R.seq.slice(); alt[g] = d;
          assert(!isPeriodic(alt, U), `wrong choice at ${g} must break the repeat (level ${level} round ${ri})`);
          wrongChecked++;
        }
      }
      // unit index groups wagons into whole units
      assert.equal(L.unitIndex(R, 0), 0);
      assert.equal(L.unitIndex(R, U), 1);
    }
  }
}

// themes: five distinct pictures each, no red circle (colour is never the only signal either way)
for (const k of L.THEME_KEYS) {
  assert.equal(new Set(L.THEMES[k]).size, 5, k);
  assert(!L.THEMES[k].includes('🔴'));
}

// free building (level 4): everything fits, nothing is pre-filled
for (let ri = 0; ri < 3; ri++) {
  const R = L.makeRound(4, ri, rnd);
  assert(R.free && R.n === 6 && R.palette.length === 4 && R.shown.every((s) => !s));
  assert(L.isFit(R, 0, R.palette[0]) && L.isFit(R, 5, R.palette[3]));
}

// finding the repeating part of a child's own train
assert.equal(L.findUnit([0, 1, 0, 1, 0, 1]), 2);
assert.equal(L.findUnit([2, 2, 2, 2, 2, 2]), 1);
assert.equal(L.findUnit([0, 0, 1, 0, 0, 1]), 3);
assert.equal(L.findUnit([0, 1, 2, 3, 0, 1]), 0);   // no repeat of length 1-3
assert.equal(L.findUnit([0, 1, 0, 2, 0, 1]), 0);
assert.equal(L.findUnit([0, 1]), 0);                // too short to call a repeat
assert.equal(L.nextEmpty([1, 2, -1, -1]), 2);
assert.equal(L.nextEmpty([1, 2]), -1);

console.log(`OK: ${puzzles} generated puzzles, ${wrongChecked} wrong choices all break the repeat; units are shortest, two units shown first; free-build and findUnit checks pass`);
