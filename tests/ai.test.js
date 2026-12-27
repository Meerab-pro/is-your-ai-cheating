const test = require('node:test'), assert = require('node:assert'), path = require('path'), at = f => path.join(__dirname, '..', 'js', f);
const P = require(at('pictures.js')); globalThis.Pictures = P; const A = require(at('ai.js'));
const seed = +process.env.SEED || 1, train = (n, set, rounds) => { const c = A.course(n, set, rounds, seed + 9); while (!c.step()); return n; };
test('the maths of learning is right (checked against slow, simple maths)', () => {
  const n = new A.Net(2), e = A.lessons('mixed', 3, 40), loss = () => e.reduce((s, q) => { const w = n.wolf(q.x); return s - Math.log(q.wolf ? w : 1 - w); }, 0) / e.length;
  const copy = n.w.map(a => a.slice()); n.learn(e); const g = n.g.map(a => a.slice()); copy.forEach((a, k) => n.w[k].set(a));
  let checked = 0; for (const k of [0, 1, 2, 3, 4, 5]) for (let i = 0; i < n.w[k].length; i += Math.ceil(n.w[k].length / 12)) { const o = n.w[k][i], h = 1e-2; n.w[k][i] = o + h; const u = loss(); n.w[k][i] = o - h; const d = loss(); n.w[k][i] = o; assert.ok(Math.abs((u - d) / (2 * h) - g[k][i]) < 0.02 + 0.08 * Math.abs(g[k][i]), `part ${k}, number ${i}: ${(u - d) / (2 * h)} and ${g[k][i]}`); checked++; }
  assert.ok(checked > 40);
});
test('wolves in snow and dogs on grass teach it to cheat, and only mixed pictures fix it', () => {
  const base = A.lessons('usual', 200, seed * 1000), usual = A.lessons('usual', 200, 500000), swapped = A.lessons('swapped', 200, 600000);
  const n = train(new A.Net(seed), base, 6); assert.ok(A.score(n, usual) >= 195); assert.ok(A.score(n, swapped) <= 20);
  assert.ok(n.wolf(P.dots(P.make({ animal: 'nothing', place: 'snow', seed: 42 }))) > 0.9);
  const same = train(new A.Net(seed), base.concat(A.lessons('usual', 200, seed * 1000 + 300)), 8); assert.ok(A.score(same, swapped) <= 20);
  const mixed = train(new A.Net(seed), base.concat(A.lessons('mixed', 200, seed * 1000 + 300)), 8); assert.ok(A.score(mixed, swapped) >= 180, 'fixed: ' + A.score(mixed, swapped)); assert.ok(A.score(mixed, usual) >= 180);
});
test('the test pictures were never used for learning', () => { const learn = new Set(A.lessons('mixed', 200, seed * 1000 + 300).concat(A.lessons('usual', 200, seed * 1000)).map(e => e.o.seed)); for (const e of A.lessons('usual', 200, 500000).concat(A.lessons('swapped', 200, 600000))) assert.ok(!learn.has(e.o.seed)); });
test('fur colour gives nothing away', () => { const c = a => new Set(Array.from({ length: 80 }, (_, i) => P.make({ animal: a, place: 'snow', seed: i }).at(-(a === 'wolf' ? 14 : 13)).c)); assert.ok(c('wolf').size >= 4 || c('dog').size >= 4); });
