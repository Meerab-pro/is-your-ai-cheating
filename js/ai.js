/* A small neural network, written from scratch. It starts knowing nothing and learns from pictures.
   dots (32x32x3) -> 8 small filters -> 16 small filters -> one answer: how sure it is that this is a wolf. */
(function (root) {
  'use strict';
  var N = 32, A = 8, B = 16, K1 = 5, K2 = 3;
  function Net(seed) {
    var r = root.Pictures.random(seed * 31 + 5), bell = function () { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()); };
    var fill = function (n, s) { var a = new Float32Array(n); for (var i = 0; i < n; i++) a[i] = bell() * s; return a; };
    this.w = [fill(A * 3 * K1 * K1, Math.sqrt(2 / (3 * K1 * K1))), new Float32Array(A), fill(B * A * K2 * K2, Math.sqrt(2 / (A * K2 * K2))), new Float32Array(B), fill(B * 64, 0.02), new Float32Array(1)];
    this.g = this.w.map(function (a) { return new Float32Array(a.length); }); this.m = this.g.map(function (a) { return new Float32Array(a.length); }); this.v = this.g.map(function (a) { return new Float32Array(a.length); });
    this.h1 = new Float32Array(A * 256); this.h2 = new Float32Array(B * 64); this.d1 = new Float32Array(A * 256); this.t = 0;
  }
  /* slide small filters over the picture, moving two steps at a time */
  function slide(x, inC, inN, w, b, outC, k, y) {
    var out = inN / 2, pad = k >> 1, o, i, j, c, u, v;
    for (o = 0; o < outC; o++) for (i = 0; i < out; i++) for (j = 0; j < out; j++) { var s = b[o];
      for (c = 0; c < inC; c++) for (u = 0; u < k; u++) { var yy = i * 2 + u - pad; if (yy < 0 || yy >= inN) continue; for (v = 0; v < k; v++) { var xx = j * 2 + v - pad; if (xx < 0 || xx >= inN) continue; s += x[(c * inN + yy) * inN + xx] * w[((o * inC + c) * k + u) * k + v]; } }
      y[(o * out + i) * out + j] = s > 0 ? s : 0; }
  }
  function slideBack(x, inC, inN, w, outC, k, y, dy, gw, gb, dx) {
    var out = inN / 2, pad = k >> 1, o, i, j, c, u, v; if (dx) dx.fill(0);
    for (o = 0; o < outC; o++) for (i = 0; i < out; i++) for (j = 0; j < out; j++) { var at = (o * out + i) * out + j, d = dy[at]; if (y[at] <= 0 || d === 0) continue; gb[o] += d;
      for (c = 0; c < inC; c++) for (u = 0; u < k; u++) { var yy = i * 2 + u - pad; if (yy < 0 || yy >= inN) continue; for (v = 0; v < k; v++) { var xx = j * 2 + v - pad; if (xx < 0 || xx >= inN) continue; var p = (c * inN + yy) * inN + xx, q = ((o * inC + c) * k + u) * k + v; gw[q] += d * x[p]; if (dx) dx[p] += d * w[q]; } } }
  }
  Net.prototype.wolf = function (x) { return 1 / (1 + Math.exp(-this.lean(x))); }; // 0 = surely a dog, 1 = surely a wolf
  Net.prototype.lean = function (x) { // below 0 leans to the first answer, above 0 to the second
    slide(x, 3, N, this.w[0], this.w[1], A, K1, this.h1); slide(this.h1, A, 16, this.w[2], this.w[3], B, K2, this.h2);
    for (var i = 0, s = this.w[5][0]; i < this.h2.length; i++) s += this.h2[i] * this.w[4][i]; return s;
  };
  Net.prototype.learn = function (batch) { // batch: [{ x, wolf: 0 or 1 }]
    var me = this, dh2 = new Float32Array(this.h2.length), i, k; this.g.forEach(function (a) { a.fill(0); });
    batch.forEach(function (e) { var d = (me.wolf(e.x) - e.wolf) / batch.length; me.g[5][0] += d; for (i = 0; i < dh2.length; i++) { me.g[4][i] += d * me.h2[i]; dh2[i] = d * me.w[4][i]; }
      slideBack(me.h1, A, 16, me.w[2], B, K2, me.h2, dh2, me.g[2], me.g[3], me.d1); slideBack(e.x, 3, N, me.w[0], A, K1, me.h1, me.d1, me.g[0], me.g[1], null); });
    this.t++; var f = 0.003 * Math.sqrt(1 - Math.pow(0.999, this.t)) / (1 - Math.pow(0.9, this.t));
    for (k = 0; k < 6; k++) for (i = 0; i < this.w[k].length; i++) { var g = this.g[k][i]; this.m[k][i] = 0.9 * this.m[k][i] + 0.1 * g; this.v[k][i] = 0.999 * this.v[k][i] + 0.001 * g * g; this.w[k][i] -= f * this.m[k][i] / (Math.sqrt(this.v[k][i]) + 1e-8); }
  };

  /* Lessons. usual: wolves in snow, dogs on grass. mixed: every animal in every place. swapped: the other way round. */
  function lessons(kind, count, seed) {
    var out = []; for (var i = 0; i < count; i++) { var w = i % 2 === 0, snow = kind === 'usual' ? w : kind === 'swapped' ? !w : i % 4 < 2; if (kind === 'mixed') w = i % 2 === 0;
      var o = { animal: w ? 'wolf' : 'dog', place: snow ? 'snow' : 'grass', seed: seed + i }; out.push({ o: o, x: root.Pictures.dots(root.Pictures.make(o)), wolf: w ? 1 : 0 }); } return out;
  }
  /* A lesson plan you can run bit by bit, so the page can show it learning. */
  function course(net, set, rounds, seed) {
    var r = root.Pictures.random(seed), total = Math.ceil(set.length / 16) * rounds, done = 0, order = [];
    return { total: total, step: function () { if (order.length < 16) { var o = set.slice(), i, j, t; for (i = o.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = o[i]; o[i] = o[j]; o[j] = t; } order = order.concat(o); } net.learn(order.splice(0, 16)); return ++done >= total; }, get part() { return done / total; } };
  }
  function score(net, set) { return set.filter(function (e) { return (net.wolf(e.x) > 0.5) === (e.wolf === 1); }).length; }
  /* Where does it look? Cover one small square at a time. If the answer changes a lot, that square mattered. */
  function look(net, x, second) {
    var S = 8, STEP = 4, map = new Float32Array(N * N), hits = new Float32Array(N * N), sign = second ? 1 : -1, full = net.lean(x) * sign, mean = [0, 0, 0], c, i, j, u, v;
    for (c = 0; c < 3; c++) { for (i = 0; i < N * N; i++) mean[c] += x[c * N * N + i]; mean[c] /= N * N; }
    for (i = 0; i <= N - S; i += STEP) for (j = 0; j <= N - S; j += STEP) { var y = x.slice();
      for (c = 0; c < 3; c++) for (u = 0; u < S; u++) for (v = 0; v < S; v++) y[c * N * N + (i + u) * N + j + v] = mean[c];
      var drop = Math.max(0, full - net.lean(y) * sign); for (u = 0; u < S; u++) for (v = 0; v < S; v++) { map[(i + u) * N + j + v] += drop; hits[(i + u) * N + j + v]++; } }
    for (i = 0; i < N * N; i++) map[i] /= hits[i]; return map;
  }
  root.AI = { look: look, Net: Net, lessons: lessons, course: course, score: score };
  if (typeof module !== 'undefined') module.exports = root.AI;
})(typeof window !== 'undefined' ? window : globalThis);
