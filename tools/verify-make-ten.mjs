// Checks the logic block inside make-ten.html: every choice set has exactly one right answer, every board is solvable.
// Run: node tools/verify-make-ten.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../make-ten.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { WORDS, ROUNDS, makeRound, makeOptions, makeBoard, outcome, isTen, findPair };')();

let seed = 4242;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
let rounds = 0, options = 0, boards = 0, cards = 0;

for (const level of [1, 2, 3]) {
  for (let ri = 0; ri < 3; ri++) {
    for (let run = 0; run < 300; run++) {
      const R = L.makeRound(level, ri, rnd); rounds++;
      assert(!R.board);
      assert(R.k >= 1 && R.k <= 9, 'k in 1..9');
      assert.equal(R.k + R.need, 10);
      if (level === 1) { assert.equal(R.opts.length, 0); continue; }
      const p = L.ROUNDS[level][ri].p;
      assert.equal(R.opts.length, p, 'number of choices');
      assert.equal(new Set(R.opts).size, p, 'choices are different');
      let right = 0;
      for (const o of R.opts) {
        options++;
        assert(o >= 1 && o <= 9, 'choice in 1..9');
        if (L.outcome(R.k, o) === 'ten') right++;
        else assert.notEqual(L.outcome(R.k, o), 'ten');
        if (level === 2) assert(o <= 9, 'dot cards fit a ten-frame card');
      }
      assert.equal(right, 1, 'exactly one choice makes ten');
      assert(R.opts.includes(R.need));
    }
  }
}
// levels 2-3 only ever use needs the dot cards can show
for (const r of L.ROUNDS[2]) assert(10 - r.k <= 5);

// boards: every card has exactly one friend, and the board can always be cleared whatever pair is taken first
const clearable = (cs, gone) => {
  const p = L.findPair(cs, gone); if (!p) return gone.every(Boolean);
  // try every legal first move, not just the first found
  for (let i = 0; i < cs.length; i++) if (!gone[i]) for (let j = i + 1; j < cs.length; j++) if (!gone[j] && L.isTen(cs[i], cs[j])) {
    const g = gone.slice(); g[i] = g[j] = true; if (!clearable(cs, g)) return false;
  }
  return true;
};
for (let ri = 0; ri < 3; ri++) {
  for (let run = 0; run < 300; run++) {
    const R = L.makeRound(4, ri, rnd); boards++;
    assert(R.board); assert.equal(R.cards.length, R.pairs * 2);
    cards += R.cards.length;
    R.cards.forEach((v, i) => {
      assert(v >= 1 && v <= 9);
      const friends = R.cards.filter((w, j) => j !== i && L.isTen(v, w)).length;
      assert.equal(friends, 1, 'each card has exactly one friend');
    });
    assert(clearable(R.cards, R.cards.map(() => false)), 'board can always be cleared');
  }
}
assert.equal(L.outcome(7, 3), 'ten'); assert.equal(L.outcome(7, 2), 'short'); assert.equal(L.outcome(7, 5), 'over');
assert.equal(L.findPair([5, 5, 3], [false, false, false]).join(), '0,1');
assert.equal(L.findPair([4, 3], [false, false]), null);
assert.equal(L.WORDS[10], 'ten');
console.log(`OK: ${rounds} basket rounds (${options} choices, exactly one makes ten each), ${boards} boards (${cards} cards, each with exactly one friend, always clearable)`);
