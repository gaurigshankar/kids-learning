// Checks the logic block inside secret-hoop.html. Run: node tools/verify-secret-hoop.mjs
// Levels 1-3 sort into labelled groups (kind; size; a 2x2 grid of kind AND size). Level 4 finds a rule from two hoops that already hold three things each,
// then sorts four new things (the rule is unique: the other attribute is mixed in both hoops). Level 5 is a free sort that can be grouped by kind OR size.
// Levels 6-7 are picture graphs (counts all different) with a question: most / fewest, how many more, how many altogether (one right number, three choices).
// Level 8 is the mystery hoop: four things to try, three to choose from with exactly one right, every choice settled by what was tried.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../secret-hoop.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:BEGIN[^\n]*\n([\s\S]*?)\/\* LOGIC:END \*\//);
assert(m, 'LOGIC block not found');
const L = new Function(m[1] + '; return { WORDS, KINDS, KIND_NAMES, ROUNDS, EXAMPLES, fits, makeRound };')();

// labels and header pictures must never also be things in a pile
const icons = [...html.match(/var KIND_ICON = \{([^}]*)\}/)[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
assert.equal(icons.length, 3, 'three row labels');
const heads = [...html.match(/var KIND_HEAD = \{([^}]*)\}/)[1].matchAll(/'([^']+)'/g)].map((x) => [...x[1]]).flat();
assert.equal(heads.length, 6, 'two examples per kind header');
for (const k of Object.keys(L.KINDS)) for (const ic of [...icons, ...heads]) assert(!L.KINDS[k].includes(ic), 'label ' + ic + ' is also an item');

let seed = 777;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const n = { sort: 0, find: 0, graph: 0, hoop: 0, things: 0 };
const uniq = (R) => assert.equal(new Set(R.items.map((t) => t.e)).size, R.items.length, 'pictures unique');

for (let level = 1; level <= 5; level++) for (let ri = 0; ri < 3; ri++) for (let run = 0; run < 400; run++) {
  const R = L.makeRound(level, ri, rnd);
  assert(R.graph && R.sort && !R.ask); uniq(R);
  if (level === 1) {
    n.sort++; assert.equal(R.items.length, 6); assert.equal(R.kinds.length, 2); assert.notEqual(R.kinds[0], R.kinds[1]);
    R.kinds.forEach((k) => assert.equal(R.items.filter((t) => t.g === k).length, 3));
    R.items.forEach((t) => { assert(R.kinds.includes(t.g)); assert.equal(t.g, t.kind); assert(L.KINDS[t.kind].includes(t.e)); });
  } else if (level === 2) {
    n.sort++; assert.equal(R.items.length, 6); assert.deepEqual([...R.kinds].sort(), ['big', 'small']);
    R.kinds.forEach((k) => assert.equal(R.items.filter((t) => t.g === k).length, 3));
    R.items.forEach((t) => assert.equal(t.g, t.s === 'b' ? 'big' : 'small'));
    L.KIND_NAMES.forEach((k) => { assert.equal(R.items.filter((t) => t.kind === k && t.s === 'b').length, 1); assert.equal(R.items.filter((t) => t.kind === k && t.s === 's').length, 1); });
  } else if (level === 3) {
    n.sort++; assert(R.grid); assert.equal(R.items.length, 8); assert.equal(R.kinds.length, 4); assert.equal(new Set(R.kinds).size, 4);
    R.kinds.forEach((g) => assert.equal(R.items.filter((t) => t.g === g).length, 2, 'two in each box'));
    R.items.forEach((t) => { assert.equal(t.g, (t.s === 'b' ? 'big ' : 'small ') + t.kind); assert(L.KINDS[t.kind].includes(t.e)); assert(R.kinds.includes(t.g)); });
    assert.equal(new Set(R.items.map((t) => t.kind)).size, 2, 'two kinds');
    assert((R.free ? R.items.length : 2) <= R.slots);
  } else if (level === 4) {
    n.find++; assert(R.find); assert.equal(R.pre, 6); assert.equal(R.items.length, 10); assert.deepEqual(R.kinds, ['a', 'b']);
    const pre = R.items.slice(0, 6), nw = R.items.slice(6);
    ['a', 'b'].forEach((h) => { assert.equal(pre.filter((t) => t.g === h).length, 3); assert.equal(nw.filter((t) => t.g === h).length, 2); });
    assert(R.items.length > 0 && 5 <= R.slots);
    const rule = ROUND_KIND(level, ri);
    if (rule === 'kind') {
      // the rule is the kind: each hoop is one kind, and BOTH hoops mix big and small, so size cannot be the rule
      ['a', 'b'].forEach((h) => { const g = R.items.filter((t) => t.g === h); assert.equal(new Set(g.map((t) => t.kind)).size, 1, 'one kind per hoop'); });
      ['a', 'b'].forEach((h) => assert.equal(new Set(pre.filter((t) => t.g === h).map((t) => t.s)).size, 2, 'both hoops mix sizes'));
      assert.notEqual(R.items.find((t) => t.g === 'a').kind, R.items.find((t) => t.g === 'b').kind);
    } else {
      // the rule is the size: each hoop is one size, and EVERY kind is in both hoops, so kind cannot be the rule
      ['a', 'b'].forEach((h) => { const g = R.items.filter((t) => t.g === h); assert.equal(new Set(g.map((t) => t.s)).size, 1, 'one size per hoop'); });
      ['a', 'b'].forEach((h) => assert.equal(new Set(pre.filter((t) => t.g === h).map((t) => t.kind)).size, 3, 'all kinds in both hoops'));
      assert.notEqual(R.items.find((t) => t.g === 'a').s, R.items.find((t) => t.g === 'b').s);
    }
    R.names.forEach((nm) => assert(['fruit', 'animal', 'vehicle', 'big', 'small'].includes(nm)));
  } else {
    n.sort++; assert(R.free); assert.equal(R.items.length, 5); assert.deepEqual(R.kinds, ['a', 'b']); assert.equal(new Set(R.items.map((t) => t.kind)).size, 2);
    assert.equal(new Set(R.items.map((t) => t.s)).size, 2, 'both sizes present');
    assert.equal(new Set(R.items.filter((t) => t.s === 'b').map((t) => t.kind)).size, 2, 'size and kind are different rules');
  }
}
function ROUND_KIND(level, ri) { return L.ROUNDS[level][ri].find; }

const layouts = new Set();
for (const level of [6, 7]) for (let ri = 0; ri < 3; ri++) for (let run = 0; run < 400; run++) {
  const G = L.makeRound(level, ri, rnd); n.graph++;
  assert(G.graph && G.ask); assert.deepEqual([...G.kinds].sort(), [...L.KIND_NAMES].sort());
  assert.equal(new Set(G.counts).size, 3, 'counts are all different'); assert(G.counts.every((c) => c >= 1 && c <= 5));
  const total = G.counts.reduce((a, b) => a + b, 0); assert.equal(G.items.length, total); assert(total <= 12);
  G.kinds.forEach((k, i) => assert.equal(G.items.filter((t) => t.kind === k).length, G.counts[i]));
  G.items.forEach((t) => { assert.equal(t.g, t.kind); assert(L.KINDS[t.kind].includes(t.e)); }); uniq(G);
  const cnt = (k) => G.counts[G.kinds.indexOf(k)];
  if (G.ask === 'most' || G.ask === 'fewest') {
    assert(!G.choices); assert.equal(cnt(G.answer), G.ask === 'most' ? Math.max(...G.counts) : Math.min(...G.counts));
  } else {
    assert(G.choices && G.qa && G.qb && G.qa !== G.qb); assert(G.kinds.includes(G.qa) && G.kinds.includes(G.qb));
    const want = G.ask === 'more' ? cnt(G.qa) - cnt(G.qb) : cnt(G.qa) + cnt(G.qb);
    assert.equal(G.answerN, want); if (G.ask === 'more') assert(cnt(G.qa) > cnt(G.qb), 'asks about the larger group first');
    assert.equal(G.choices.length, 3); assert.equal(new Set(G.choices).size, 3, 'three different choices');
    assert(G.choices.includes(G.answerN), 'the answer is offered'); assert(G.choices.every((v) => v >= 1 && v <= 10));
    assert.equal(G.choices.filter((v) => v === G.answerN).length, 1);
  }
  layouts.add(G.counts.join());
}

for (let ri = 0; ri < 3; ri++) for (let run = 0; run < 400; run++) {
  const R = L.makeRound(8, ri, rnd); n.hoop++; assert(!R.graph);
  const { ex, tests, picks, rule } = R, nEx = rule.type === 'num' ? 0 : L.EXAMPLES[8];
  assert.equal(ex.inn.length, nEx); assert.equal(ex.out.length, nEx);
  assert(ex.inn.every((t) => L.fits(rule, t))); assert(ex.out.every((t) => !L.fits(rule, t)));
  assert.equal(tests.length, 4); assert.equal(tests.filter((t) => L.fits(rule, t)).length, 2);
  assert.equal(picks.length, 3); assert.equal(picks.filter((t) => L.fits(rule, t)).length, 1, 'exactly one pick fits');
  const all = [...ex.inn, ...ex.out, ...tests, ...picks]; n.things += all.length;
  assert.equal(new Set(all.map((t) => t.id)).size, all.length);
  if (rule.type !== 'num') assert.equal(new Set(all.map((t) => t.e)).size, all.length, 'pictures unique');
  if (rule.type === 'size') {
    const kin = new Set(all.filter((t) => L.fits(rule, t)).map((t) => t.kind)), kout = new Set(all.filter((t) => !L.fits(rule, t)).map((t) => t.kind));
    assert([...kin].filter((k) => kout.has(k)).length >= 2, 'kind is not the clue');
    const rp = picks.find((t) => L.fits(rule, t)); assert(picks.some((t) => t !== rp && t.kind === rp.kind));
  }
  if (rule.type === 'num') {
    assert(all.every((t) => t.n >= 1 && t.n <= 5));
    const seen = [...ex.inn, ...ex.out, ...tests], up = rule.min !== undefined;
    const fs = seen.filter((t) => L.fits(rule, t)).map((t) => t.n), os = seen.filter((t) => !L.fits(rule, t)).map((t) => t.n);
    for (const p of picks) assert(L.fits(rule, p) ? fs.some((u) => (up ? p.n >= u : p.n <= u)) : os.some((w) => (up ? p.n <= w : p.n >= w)), 'pick is a guess');
  }
}
console.log(`ok: ${n.sort} sort rounds, ${n.find} find-the-rule rounds, ${n.graph} graph/number rounds (${layouts.size} count layouts), ${n.hoop} mystery hoop rounds (${n.things} things)`);
