/* Draws every picture from simple shapes. People see them big. The AI sees the same shapes as 32 x 32 dots. */
(function (root) {
  'use strict';
  function random(seed) { var a = seed | 0; return function () { a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // Both animals use the same fur colours, so colour cannot give the answer away.
  var FUR = [['#8d949c', '#5f666e'], ['#a9794f', '#754d2c'], ['#d9b98a', '#a88452'], ['#5a5350', '#38322f'], ['#c9ccd0', '#8f959c']];

  function smooth(p) { // rounds the corners of a list of points
    var out = [], n = p.length, i, t;
    for (i = 0; i < n; i++) { var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
      for (t = 0; t < 1; t += 0.2) { var t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
    return out;
  }
  function round(x, y, rx, ry, turn) { var out = [], c = Math.cos(turn || 0), s = Math.sin(turn || 0); for (var i = 0; i < 28; i++) { var a = i / 28 * 2 * Math.PI, u = Math.cos(a) * rx, v = Math.sin(a) * ry; out.push([x + u * c - v * s, y + u * s + v * c]); } return out; }
  function both(points) { var m = points.slice().reverse().map(function (p) { return [-p[0], p[1]]; }); return points.concat(m); }
  function mirror(shape) { return { c: shape.c, p: shape.p.map(function (p) { return [-p[0], p[1]]; }) }; }

  function wolf(fur) {
    var ear = { c: fur[1], p: [[-0.82, -0.35], [-0.8, -1.55], [-0.12, -0.8]] }, inner = { c: '#e9b9ab', p: [[-0.68, -0.6], [-0.7, -1.22], [-0.32, -0.8]] };
    var brow = { c: fur[1], p: [[-0.68, -0.33], [-0.22, -0.13], [-0.24, -0.25], [-0.62, -0.47]] }, eye = { c: '#f2b632', p: [[-0.58, -0.2], [-0.26, -0.02], [-0.34, 0.06], [-0.52, 0]] }, dot = { c: '#1d1d1f', p: round(-0.4, -0.03, 0.075, 0.085) };
    return [{ c: fur[1], p: smooth(both([[0, 0.7], [0.75, 0.75], [1.25, 1.5], [1.4, 3], [0, 3]])) }, { c: '#f4f1ec', p: smooth(both([[0, 0.8], [0.45, 0.95], [0.6, 1.7], [0, 2.4]])) }, ear, mirror(ear), inner, mirror(inner),
      { c: fur[0], p: smooth(both([[0, -0.95], [0.55, -0.8], [0.88, -0.25], [1.12, 0.32], [0.72, 0.5], [0.42, 0.95], [0, 1.18]])) },
      { c: '#f4f1ec', p: smooth(both([[0, 0.05], [0.3, 0.2], [0.85, 0.22], [0.66, 0.5], [0.36, 0.92], [0, 1.1]])) }, { c: fur[0], p: smooth(both([[0, -0.4], [0.17, 0], [0.16, 0.5], [0, 0.6]])) },
      brow, mirror(brow), eye, mirror(eye), dot, mirror(dot), { c: '#1d1d1f', p: smooth(both([[0, 0.5], [0.2, 0.54], [0.12, 0.72], [0, 0.78]])) }];
  }
  function dog(fur) {
    var ear = { c: fur[1], p: smooth([[-0.5, -0.88], [-0.98, -0.72], [-1.3, 0], [-1.22, 0.72], [-0.88, 0.78], [-0.72, 0.1]]) }, eye = { c: '#1d1d1f', p: round(-0.36, -0.12, 0.13, 0.15) }, shine = { c: '#ffffff', p: round(-0.32, -0.18, 0.045, 0.05) };
    return [{ c: fur[1], p: smooth(both([[0, 0.7], [0.75, 0.8], [1.15, 1.6], [1.25, 3], [0, 3]])) }, { c: '#f4f1ec', p: smooth(both([[0, 0.9], [0.4, 1], [0.5, 1.7], [0, 2.3]])) },
      { c: fur[0], p: round(0, 0, 0.88, 0.98) }, { c: '#f4f1ec', p: smooth(both([[0, -0.85], [0.14, -0.5], [0.17, 0.1], [0, 0.4]])) }, ear, mirror(ear), { c: '#f4f1ec', p: round(0, 0.46, 0.5, 0.42) },
      { c: '#e8697b', p: round(0, 0.9, 0.17, 0.24) }, { c: '#8a5a50', p: round(0, 0.72, 0.24, 0.05) }, eye, mirror(eye), shine, { c: '#ffffff', p: round(0.4, -0.18, 0.045, 0.05) }, { c: '#1d1d1f', p: round(0, 0.3, 0.19, 0.13) }];
  }
  function place(kind, r) {
    var s = [], i, a = 0.3 + r() * 0.12, x = r() * 0.5;
    var box = function (c, y0, y1) { s.push({ c: c, p: [[0, y0], [1, y0], [1, y1], [0, y1]] }); };
    if (kind === 'snow') {
      box('#cfe3f3', 0, 1); s.push({ c: '#a9c3da', p: [[x - 0.4, 0.62], [x, a - 0.12], [x + 0.42, 0.62]] }, { c: '#ffffff', p: [[x - 0.12, a + 0.03], [x, a - 0.12], [x + 0.13, a + 0.03], [x + 0.04, a], [x - 0.04, a + 0.05]] }, { c: '#b9d0e3', p: [[x + 0.2, 0.62], [x + 0.62, a - 0.05], [x + 1.05, 0.62]] });
      s.push({ c: '#f7fbff', p: smooth([[-0.2, 0.6], [0.25, 0.54 + r() * 0.05], [0.7, 0.58], [1.2, 0.54], [1.2, 1.2], [-0.2, 1.2]]) });
      for (i = 0; i < 16; i++) s.push({ c: '#ffffff', p: round(r(), r() * 0.6, 0.007 + r() * 0.006, 0.007 + r() * 0.006) });
    } else {
      box('#a5d8f3', 0, 1); s.push({ c: '#ffd95a', p: round(0.12 + r() * 0.76, 0.13, 0.065, 0.065) }, { c: '#8cc56a', p: smooth([[-0.3, 0.62], [x, a + 0.05], [x + 0.5, 0.56], [1.3, a + 0.06], [1.3, 1.2], [-0.3, 1.2]]) });
      s.push({ c: '#6bb04a', p: smooth([[-0.2, 0.6], [0.25, 0.56 + r() * 0.05], [0.7, 0.6], [1.2, 0.56], [1.2, 1.2], [-0.2, 1.2]]) });
      for (i = 0; i < 9; i++) s.push({ c: r() < 0.5 ? '#ffffff' : '#ffd95a', p: round(r(), 0.66 + r() * 0.32, 0.012, 0.012) });
    }
    return s;
  }
  /* o: { animal: 'wolf' | 'dog' | 'nothing', place: 'snow' | 'grass', seed } */
  function make(o) {
    var r = random(o.seed * 101 + 7); r(); var bg = place(o.place, random(o.seed * 7 + 3)), fur = FUR[Math.floor(r() * FUR.length)];
    var size = 0.2 + r() * 0.06, x = 0.5 + (r() - 0.5) * 0.2, y = 0.52 + (r() - 0.5) * 0.1, tilt = (r() - 0.5) * 0.24, c = Math.cos(tilt), s = Math.sin(tilt);
    var body = o.animal === 'nothing' ? [] : (o.animal === 'wolf' ? wolf : dog)(fur).map(function (q) { return { c: q.c, p: q.p.map(function (p) { return [x + size * (p[0] * c - p[1] * s), y + size * (p[0] * s + p[1] * c)]; }) }; });
    return bg.concat(body);
  }
  /* the same picture, cut into sheets from far to near, for the 3D scenes */
  function sheets(o) {
    var all = make(o), snow = o.place === 'snow', n = snow ? 21 : 13;
    return snow ? [all.slice(0, 1), all.slice(1, 4), all.slice(4, 5), all.slice(n), all.slice(5, n)] : [all.slice(0, 2), all.slice(2, 3), all.slice(3, 4), all.slice(n), all.slice(4, n)];
  }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  /* What the AI gets: 32 x 32 dots, three colours, nothing else. No labels, no "this is snow". */
  function dots(shapes) {
    var N = 32, M = 64, big = new Float32Array(M * M * 3), out = new Float32Array(N * N * 3), i, j, k, y, x;
    shapes.forEach(function (sh) {
      var col = rgb(sh.c), p = sh.p, n = p.length;
      for (y = 0; y < M; y++) { var v = (y + 0.5) / M, hit = [];
        for (i = 0, j = n - 1; i < n; j = i++) if ((p[i][1] > v) !== (p[j][1] > v)) hit.push(p[i][0] + (v - p[i][1]) / (p[j][1] - p[i][1]) * (p[j][0] - p[i][0]));
        hit.sort(function (a, b) { return a - b; });
        for (k = 0; k + 1 < hit.length; k += 2) for (x = Math.max(0, Math.ceil(hit[k] * M - 0.5)); x < M && (x + 0.5) / M < hit[k + 1]; x++) { var at = (y * M + x) * 3; big[at] = col[0]; big[at + 1] = col[1]; big[at + 2] = col[2]; } }
    });
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) for (k = 0; k < 3; k++) out[k * N * N + y * N + x] = (big[(2 * y * M + 2 * x) * 3 + k] + big[(2 * y * M + 2 * x + 1) * 3 + k] + big[((2 * y + 1) * M + 2 * x) * 3 + k] + big[((2 * y + 1) * M + 2 * x + 1) * 3 + k]) / 2 - 1;
    return out;
  }
  function paint(canvas, shapes) { var g = canvas.getContext('2d'), W = canvas.width; shapes.forEach(function (s) { g.fillStyle = s.c; g.strokeStyle = s.c; g.lineWidth = 0.6; g.beginPath(); s.p.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * W); }); g.closePath(); g.fill(); g.stroke(); }); }
  root.Pictures = { make: make, sheets: sheets, dots: dots, paint: paint, random: random };
  if (typeof module !== 'undefined') module.exports = root.Pictures;
})(typeof window !== 'undefined' ? window : globalThis);
/* Pretend X-rays for the example. Drawings only, never real people. Every "sick" one has a small cloud in a lung,
   and also a white sticker in the corner, because in this story they come from a different hospital. */
(function (root) {
  'use strict';
  root.Pictures.xray = function (sick, sticker, seed) {
    var r = root.Pictures.random(seed * 53 + 11), s = [{ c: '#0d1117', p: [[0, 0], [1, 0], [1, 1], [0, 1]] }], i, x = 0.5 + (r() - 0.5) * 0.05, w = 0.95 + r() * 0.1;
    var egg = function (cx, cy, rx, ry, turn, c) { var p = []; for (var k = 0; k < 30; k++) { var a = k / 30 * 6.283185, u = Math.cos(a) * rx, v = Math.sin(a) * ry * (Math.sin(a) > 0 ? 1.12 : 0.9); p.push([cx + u * Math.cos(turn) - v * Math.sin(turn), cy + u * Math.sin(turn) + v * Math.cos(turn)]); } s.push({ c: c, p: p }); };
    egg(x, 0.62, 0.42 * w, 0.52, 0, '#4a5560'); egg(x, 0.12, 0.12, 0.16, 0, '#5d6873'); egg(x - 0.19 * w, 0.52, 0.135, 0.27, 0.1, '#161c24'); egg(x + 0.19 * w, 0.52, 0.135, 0.27, -0.1, '#161c24');
    for (i = 0; i < 6; i++) [-1, 1].forEach(function (d) { var y = 0.3 + i * 0.075; s.push({ c: '#333d48', p: [[x + d * 0.05, y - 0.02], [x + d * 0.2 * w, y - 0.045], [x + d * 0.34 * w, y + 0.04], [x + d * 0.34 * w, y + 0.058], [x + d * 0.2 * w, y - 0.025], [x + d * 0.05, y]] }); });
    s.push({ c: '#77828d', p: [[x - 0.035, 0.05], [x + 0.035, 0.05], [x + 0.035, 0.95], [x - 0.035, 0.95]] }); egg(x + 0.07, 0.62, 0.11, 0.12, 0.5, '#66717c');
    if (sick) { var d = r() < 0.5 ? -1 : 1, cx = x + d * 0.2, cy = 0.42 + r() * 0.22; egg(cx, cy, 0.075, 0.06, r(), '#3f4954'); egg(cx + 0.02, cy + 0.02, 0.045, 0.035, r(), '#525d68'); }
    if (sticker) { s.push({ c: '#f2f4f6', p: [[0.8, 0.05], [0.95, 0.05], [0.95, 0.2], [0.8, 0.2]] }, { c: '#1d1d1f', p: [[0.845, 0.08], [0.865, 0.08], [0.865, 0.155], [0.91, 0.155], [0.91, 0.172], [0.845, 0.172]] }); }
    return s;
  };
})(typeof window !== 'undefined' ? window : globalThis);
