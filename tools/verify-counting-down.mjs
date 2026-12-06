// Brute-force check of the logic block inside counting-down.html.
// Run: node tools/verify-counting-down.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../counting-down.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { legalTakes, isSafe, winningTakes, pickTake, hintTake };')();

// Independent minimax: does the player to move win with r berries left? (last berry wins)
const memo = {};
function wins(r) {
  if (r <= 0) return false;                      // the previous player took the last one
  if (memo[r] !== undefined) return memo[r];
  let w = false;
  for (const t of [1, 2]) if (t <= r && !wins(r - t)) w = true;
  return (memo[r] = w);
}
for (let r = 1; r <= 30; r++) {
  assert.equal(wins(r), r % 3 !== 0, `r=${r}`);                 // multiples of 3 are lost for the player to move
  assert.equal(L.isSafe(r), !wins(r), `isSafe r=${r}`);
  const expect = [1, 2].filter((t) => t <= r && !wins(r - t));
  assert.deepEqual(L.winningTakes(r), expect, `winningTakes r=${r}`);
  assert.deepEqual(L.legalTakes(r), [1, 2].filter((t) => t <= r));
}
// the child's discoveries: from 7..10 the first player wins except 9; leave 3, 6, 9
const startOk = [4, 5, 7, 8, 10].every((n) => wins(n)) && !wins(9) && !wins(6) && !wins(3);
assert(startOk);
assert.deepEqual([5, 4, 8, 7, 10].map(L.hintTake), [2, 1, 2, 1, 1]);   // leave 3, 3, 6, 6, 9   // leave 3, 3, 6, 6, 9

// full-game simulation: smart never loses from a winning position; friendly opens sometimes; every pick is legal
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
// level-1 'gentle' style never takes the winning amount when it has a choice
for (const n of [3, 4, 5, 7, 8, 10]) for (let t = 0; t < 300; t++) {
  const pick = L.pickTake(n, 'gentle', rnd);
  assert(L.legalTakes(n).includes(pick));
  if (L.legalTakes(n).length === 2) assert(!L.isSafe(n - pick), `gentle played the winning take at ${n}`);
}
for (let n = 1; n <= 10; n++) for (const style of ['smart', 'friendly', 'random']) for (let t = 0; t < 300; t++) {
  const pick = L.pickTake(n, style, rnd);
  assert(L.legalTakes(n).includes(pick), `${style} illegal at ${n}`);
  if (style === 'smart' && wins(n)) assert(!wins(n - pick), `smart missed win at ${n}`);
}
for (const n of [4, 5, 7, 8, 10]) {
  let w = 0; for (let t = 0; t < 2000; t++) if (L.isSafe(n - L.pickTake(n, 'friendly', rnd))) w++;
  const rate = w / 2000;
  assert(rate > 0.2 && rate < 0.5, `friendly win-rate ${rate} at ${n}`);
}
// simulated games: smart vs friendly, smart starts on a winning count -> smart always wins
for (const n of [4, 5, 7, 8, 10]) for (let g = 0; g < 200; g++) {
  let r = n, turn = 0;
  while (r > 0) { r -= L.pickTake(r, turn === 0 ? 'smart' : 'friendly', rnd); if (r === 0) { assert.equal(turn, 0); break; } turn ^= 1; }
}
console.log('OK: counts 1-30 match minimax (multiples of 3 are lost for the mover); hints leave 3/6/9; smart never misses; friendly wins ~1 in 3');
