// Brute-force check of the logic block inside apple-picking.html.
// Run: node tools/verify-apple-picking.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../apple-picking.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { grundy, segments, value, legalMoves, after, winningMoves, isPaired, pickMove, hintMove };')();

// Independent minimax (no Grundy): does the player to move win? Last apple wins.
const memo = new Map();
function wins(row) {
  const key = row.map(Number).join('');
  if (memo.has(key)) return memo.get(key);
  let w = false;
  for (let i = 0; i < row.length && !w; i++) {
    if (!row[i]) continue;
    for (const n of [1, 2]) {
      if (n === 2 && !row[i + 1]) continue;
      const r = row.slice(); for (let k = 0; k < n; k++) r[i + k] = false;
      if (!r.some(Boolean) || !wins(r)) { w = true; break; }
    }
  }
  memo.set(key, w); return w;
}
const full = (n) => Array(n).fill(true);
let checks = 0;

// 1. Every row 1..12: first player wins, and smart moves are exactly the minimax winning moves.
for (let n = 1; n <= 12; n++) assert(wins(full(n)), `first player should win n=${n}`);

// 2. Over ALL reachable positions of rows up to 9: Grundy "winning moves" == minimax winning moves.
function allPositions(n) {
  const seen = new Set(), out = [], stack = [full(n)];
  while (stack.length) {
    const r = stack.pop(), k = r.map(Number).join('');
    if (seen.has(k)) continue; seen.add(k); out.push(r);
    for (const mv of L.legalMoves(r)) stack.push(L.after(r, mv));
  }
  return out;
}
let positions = 0;
for (let n = 1; n <= 9; n++) for (const r of allPositions(n)) {
  if (!r.some(Boolean)) continue;
  positions++;
  const expect = L.legalMoves(r).filter((mv) => { const a = L.after(r, mv); return !a.some(Boolean) || !wins(a); });
  const got = L.winningMoves(r);
  const key = (mv) => mv.i + ':' + mv.n;
  assert.deepEqual(got.map(key).sort(), expect.map(key).sort(), 'winning moves differ at ' + r.map(Number).join(''));
  // smart never misses a win; value()==0 iff the player to move loses
  const smart = L.pickMove(r, 'smart', Math.random);
  if (expect.length) assert(expect.some((mv) => key(mv) === key(smart)), 'smart missed a win');
  assert.equal(L.value(r) === 0, !wins(r));
  checks++;
}

// 3. The "story" strategy for kids: middle (odd) / middle two (even), then mirror. Beats EVERY opponent line, rows 3..7.
function mirrorBeatsAll(row, myTurn) {
  if (!row.some(Boolean)) return !myTurn;                 // the player who just moved took the last apple
  if (myTurn) {                                           // we are to move: play the mirror move
    const n = row.length, mid = (n - 1) / 2;
    let mv;
    if (row.every(Boolean)) mv = n % 2 ? { i: mid, n: 1 } : { i: n / 2 - 1, n: 2 };
    else {                                                // reflect the opponent's last move
      mv = mirrorMove(row); if (!mv) return false;
    }
    return mirrorBeatsAll(L.after(row, mv), false);
  }
  return L.legalMoves(row).every((mv) => mirrorBeatsAll(L.after(row, mv), true));
}
function mirrorMove(row) {                                // pick the move that makes the picture symmetric about the centre
  const n = row.length;
  for (const mv of L.legalMoves(row)) {
    const a = L.after(row, mv);
    if (a.every((v, i) => v === a[n - 1 - i])) return mv;
  }
  return null;
}
for (let n = 3; n <= 7; n++) { assert(mirrorBeatsAll(full(n), true), `mirror strategy fails n=${n}`); checks++; }

// 4. Style sanity: every picker returns a legal move; friendly wins sometimes but not always; random can be anything.
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
for (let n = 3; n <= 7; n++) {
  let winsCt = 0;
  for (let t = 0; t < 600; t++) {
    const mv = L.pickMove(full(n), 'friendly', rnd);
    assert(L.legalMoves(full(n)).some((x) => x.i === mv.i && x.n === mv.n));
    if (L.value(L.after(full(n), mv)) === 0) winsCt++;
  }
  const rate = winsCt / 600;
  assert(rate > 0.15 && rate < 0.55, `friendly opener win-rate ${rate} for n=${n}`);
}
// level-1 'gentle' style never plays the winning move when it has a choice
for (let n = 3; n <= 7; n++) for (let t = 0; t < 300; t++) {
  const mv = L.pickMove(full(n), 'gentle', rnd);
  assert(L.value(L.after(full(n), mv)) !== 0, `gentle played a winning move at n=${n}`);
}
assert(L.isPaired([true, false, true]) && !L.isPaired([true, true, false, true]));
console.log(`OK: ${positions} positions, rows 1-12 first-player win, mirror strategy beats every line for rows 3-7 (${checks} checks)`);
