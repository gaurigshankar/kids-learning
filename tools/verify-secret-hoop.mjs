// Checks the logic block inside secret-hoop.html.
// Hoop rounds (levels 1-3): four things to try (two fit, two do not), three to choose from with exactly one right, unique pictures,
// and the clue is never a different feature (every kind appears both inside and outside for size rules; picks share a kind across the rule).
// Graph rounds (level 4): three groups with different counts, one correct answer, a pile that matches the counts.
// Run: node tools/verify-secret-hoop.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../secret-hoop.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { WORDS, KINDS, KIND_NAMES, ROUNDS, EXAMPLES, fits, makeHoop, makeGraph, makeRound };')();

// the row labels in the picture graph must never also be things in the pile
const icons = [...html.match(/var KIND_ICON = \{([^}]*)\}/)[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
assert.equal(icons.length, 3, 'three row labels');
for (const k of Object.keys(L.KINDS)) for (const ic of icons) assert(!L.KINDS[k].includes(ic), 'label ' + ic + ' is also an item');

let seed = 777;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
let hoops = 0, graphs = 0, items = 0;

for (const level of [1, 2, 3]) {
  for (let ri = 0; ri < 3; ri++) {
    for (let run = 0; run < 400; run++) {
      const R = L.makeRound(level, ri, rnd); hoops++;
      assert(!R.graph);
      const { ex, tests, picks, rule } = R;
      const nEx = L.EXAMPLES[level];
      assert.equal(ex.inn.length, nEx); assert.equal(ex.out.length, nEx);
      assert(ex.inn.every((t) => L.fits(rule, t)), 'example inside fits');
      assert(ex.out.every((t) => !L.fits(rule, t)), 'example outside does not fit');
      assert.equal(tests.length, 4);
      assert.equal(tests.filter((t) => L.fits(rule, t)).length, 2, 'two of the four fit');
      assert.equal(picks.length, 3);
      assert.equal(picks.filter((t) => L.fits(rule, t)).length, 1, 'exactly one pick fits');
      const all = [...ex.inn, ...ex.out, ...tests, ...picks]; items += all.length;
      assert.equal(new Set(all.map((t) => t.id)).size, all.length, 'ids unique');
      if (level !== 3) assert.equal(new Set(all.map((t) => t.e)).size, all.length, 'pictures unique');
      if (level === 1) assert(all.every((t) => t.kind === rule.inK || t.kind === rule.outK));
      if (level === 2) {
        assert(all.every((t) => t.s === 'b' || t.s === 's'));
        // kind is never a clue: at least two kinds appear both inside and outside
        const kin = new Set(all.filter((t) => L.fits(rule, t)).map((t) => t.kind)), kout = new Set(all.filter((t) => !L.fits(rule, t)).map((t) => t.kind));
        assert([...kin].filter((k) => kout.has(k)).length >= 2, 'kind is not the clue');
        // the right pick shares its kind with a pick that does not fit
        const rp = picks.find((t) => L.fits(rule, t));
        assert(picks.some((t) => t !== rp && t.kind === rp.kind), 'right pick shares a kind with a wrong pick');
      }
      if (level === 3) {
        assert(all.every((t) => t.n >= 1 && t.n <= 5));
        assert.equal(new Set(tests.filter((t) => L.fits(rule, t)).map((t) => t.n)).size, 2, 'two different fitting numbers to try');
        assert.equal(new Set(picks.filter((t) => !L.fits(rule, t)).map((t) => t.n)).size, 2, 'the two wrong picks look different');
        // every pick is settled by what was tried: no pick may sit in the gap between the fitting and non-fitting numbers tried
        const seen = [...ex.inn, ...ex.out, ...tests], up = rule.min !== undefined;
        const fitSeen = seen.filter((t) => L.fits(rule, t)).map((t) => t.n), outSeen = seen.filter((t) => !L.fits(rule, t)).map((t) => t.n);
        for (const p of picks) {
          const settled = L.fits(rule, p) ? fitSeen.some((u) => (up ? p.n >= u : p.n <= u)) : outSeen.some((w) => (up ? p.n <= w : p.n >= w));
          assert(settled, 'pick ' + p.n + ' is a guess for rule ' + JSON.stringify(rule));
        }
      }
    }
  }
}

const counts = new Set();
for (let ri = 0; ri < 3; ri++) {
  for (let run = 0; run < 400; run++) {
    const G = L.makeRound(4, ri, rnd); graphs++;
    assert(G.graph);
    assert.deepEqual([...G.kinds].sort(), [...L.KIND_NAMES].sort());
    assert.equal(new Set(G.counts).size, 3, 'counts are all different, so the answer is unique');
    assert(G.counts.every((c) => c >= 1 && c <= 5));
    const total = G.counts.reduce((a, b) => a + b, 0);
    assert.equal(G.items.length, total); assert(total <= 12, 'at most 12 on a phone');
    G.kinds.forEach((k, i) => assert.equal(G.items.filter((t) => t.kind === k).length, G.counts[i]));
    assert.equal(new Set(G.items.map((t) => t.e)).size, G.items.length, 'pictures unique');
    const target = G.ask === 'most' ? Math.max(...G.counts) : Math.min(...G.counts);
    assert.equal(G.counts[G.kinds.indexOf(G.answer)], target, 'answer is the asked group');
    G.items.forEach((t) => assert(L.KINDS[t.kind].includes(t.e)));
    counts.add(G.counts.join());
  }
}
console.log(`ok: ${hoops} hoop rounds (${items} things), ${graphs} graph rounds (${counts.size} count layouts)`);
