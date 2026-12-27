(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, groups = [[], []], busy = false, example = false, MIN = 6, MAX = 60, run = 0;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }
  function small(canvas) { // the 32 x 32 dots the AI gets
    var c = el('canvas'), g, d, x = new Float32Array(3072), i, k; c.width = c.height = 128; g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, 128, 128); d = g.getImageData(0, 0, 128, 128).data;
    for (var y = 0; y < 32; y++) for (var q = 0; q < 32; q++) for (k = 0; k < 3; k++) { var s = 0; for (i = 0; i < 16; i++) s += d[((y * 4 + (i >> 2)) * 128 + q * 4 + (i & 3)) * 4 + k]; x[k * 1024 + y * 32 + q] = s / 2040 - 1; }
    return x;
  }
  function add(g, canvas) { if (groups[g].length < MAX) groups[g].push({ c: canvas, x: small(canvas), wolf: g }); }
  function reset() { groups = [[], []]; $('out').textContent = ''; example = false; }
  function render() {
    document.querySelectorAll('.group').forEach(function (s, g) { var t = s.querySelector('.thumbs'); t.replaceChildren(); groups[g].slice(0, 12).forEach(function (e) { t.append(e.c); }); s.querySelector('.count').textContent = groups[g].length ? groups[g].length + ' pictures' : 'At least ' + MIN + ' pictures. 20 or more is better.'; });
    $('go').disabled = busy || groups[0].length < MIN || groups[1].length < MIN;
  }
  function read(file) { // crop to a square in the middle
    return new Promise(function (ok) { var im = new Image(), u = URL.createObjectURL(file); im.onload = function () { var c = el('canvas'), m = Math.min(im.naturalWidth, im.naturalHeight); c.width = c.height = 300; if (m) c.getContext('2d').drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, 300, 300); URL.revokeObjectURL(u); ok(m ? c : null); }; im.onerror = function () { URL.revokeObjectURL(u); ok(null); }; im.src = u; });
  }
  document.querySelectorAll('.group').forEach(function (s, g) {
    s.querySelector('input[type=file]').onchange = async function () {
      if (busy) return; if (example) reset(); var files = Array.from(this.files), bad = 0; this.value = ''; for (var i = 0; i < files.length && groups[g].length < MAX; i++) { var c = await read(files[i]); if (c) add(g, c); else bad++; }
      $('note').textContent = bad ? bad + (bad === 1 ? ' file was' : ' files were') + ' not a picture this browser can open.' : groups[g].length >= MAX ? 'That is the most it can take: ' + MAX + ' in one group.' : ''; render();
    };
  });
  $('example').onclick = function () {
    if (busy) return; reset(); example = true; $('n0').value = 'Healthy'; $('n1').value = 'Sick';
    for (var i = 0; i < 80; i++) { var g = i % 2, c = el('canvas'); c.width = c.height = 300; Pictures.paint(c, Pictures.xray(g === 1, g === 1, i + 1)); add(g, c); }
    $('note').textContent = 'These are drawings, not real X-rays. Can you see the trick?'; render(); $('go').scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  function names() { return [$('n0').value.trim() || 'Group 1', $('n1').value.trim() || 'Group 2']; }
  function shifted(e, r) { // small moves and light changes, so it cannot learn a few pictures by heart
    var x = new Float32Array(3072), dx = Math.floor(r() * 5) - 2, dy = Math.floor(r() * 5) - 2, light = (r() - 0.5) * 0.2, k, y, q; for (k = 0; k < 3; k++) for (y = 0; y < 32; y++) for (q = 0; q < 32; q++) x[k * 1024 + y * 32 + q] = e.x[k * 1024 + Math.max(0, Math.min(31, y + dy)) * 32 + Math.max(0, Math.min(31, q + dx))] + light; return { x: x, wolf: e.wolf };
  }
  $('go').onclick = function () {
    busy = true; render(); var out = $('out'), bar = el('div', 'bar'), fill = el('i'), id = ++run; bar.append(fill); out.replaceChildren(el('h2', '', 'Learning your pictures...'), bar); out.scrollIntoView({ block: 'center', behavior: 'smooth' });
    // keep one picture in four as a surprise test
    var learn = [], test = [], r = Pictures.random(7); groups.forEach(function (g) { g.forEach(function (e, i) { (i % 4 === 3 ? test : learn).push(e); }); });
    var most = Math.max(groups[0].length, groups[1].length), set = [], each = Math.max(2, Math.ceil(240 / learn.length)), i;
    learn.forEach(function (e) { var n = Math.max(1, Math.round(each * most / groups[e.wolf].length)); set.push(e); for (i = 1; i < n; i++) set.push(shifted(e, r)); });
    var net = new AI.Net(3), c = AI.course(net, set, Math.max(4, Math.round(1600 / set.length)), 5);
    (function go() { if (id !== run) return; var end = performance.now() + 40, over = false; while (!over && performance.now() < end) over = c.step(); fill.style.width = c.part * 100 + '%'; if (over) show(net, test); else setTimeout(go, 0); })();
  };
  function heat(e, map) { // red where covering the picture changed the answer
    var W = 300, c = el('canvas'), g = c.getContext('2d'), top2 = el('canvas'), box = el('div', 'heat3'), m = el('canvas'), k = m.getContext('2d'), d, i, top = 0; c.width = c.height = W; m.width = m.height = 32; g.filter = 'grayscale(1) brightness(.8)'; g.drawImage(e.c, 0, 0, W, W); g.filter = 'none';
    for (i = 0; i < 1024; i++) top = Math.max(top, map[i]); d = k.createImageData(32, 32); for (i = 0; i < 1024; i++) { var v = top ? map[i] / top : 0; d.data[i * 4] = 255; d.data[i * 4 + 1] = Math.round(190 * (1 - v)); d.data[i * 4 + 2] = 0; d.data[i * 4 + 3] = Math.round(235 * Math.pow(Math.max(0, v - 0.25) / 0.75, 0.9)); }
    k.putImageData(d, 0, 0); top2.width = top2.height = W; g = top2.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, W, W); top2.className = 'red'; box.append(c, top2); return box;
  }
  function show(net, test) {
    var out = $('out'), n = names(), right = AI.score(net, test), maps = el('div', 'maps'), pick = [];
    [1, 0].forEach(function (g) { pick = pick.concat(test.filter(function (e) { return e.wolf === g; }).slice(0, 4)); });
    pick.forEach(function (e) { var f = el('figure', 'map'), says = net.wolf(e.x) > 0.5 ? 1 : 0; f.append(heat(e, AI.look(net, e.x, says === 1)), el('figcaption', '', 'AI says: ' + n[says] + (says === e.wolf ? ' ✓' : ' ✗'))); maps.append(f); });
    var ask = el('div', 'ask'), weak = right / test.length < 0.75;
    if (example) ask.append(el('p', '', 'The red spot on the sick ones is on the sticker in the corner. In this example, every sick picture came from a hospital that uses stickers.'), retest(net));
    else ask.append(el('p', '', 'Is the red on the thing itself? Good. Is it on the background, a corner, a logo or a shadow? Then it may be cheating.'), el('p', '', 'How to fix it: add pictures where that clue is missing or swapped, then try again.'));
    out.replaceChildren(el('h2', '', weak ? 'It did not learn this well.' : 'It looks at the red parts.'), el('p', '', 'It got ' + right + ' of ' + test.length + ' new pictures right.' + (weak ? ' Do not trust the red parts yet. Add more pictures.' : ' But look where it was looking:')), maps, ask);
    busy = false; render(); out.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function retest(net) { // the swap: healthy pictures with a sticker, sick ones without
    var wrong = 0, missed = 0, i, c, N = 40; for (i = 0; i < N; i++) { c = el('canvas'); c.width = c.height = 300; Pictures.paint(c, Pictures.xray(false, true, 900 + i)); if (net.wolf(small(c)) > 0.5) wrong++; c = el('canvas'); c.width = c.height = 300; Pictures.paint(c, Pictures.xray(true, false, 1900 + i)); if (net.wolf(small(c)) < 0.5) missed++; }
    window.RETEST = [wrong, missed]; return el('p', '', 'We checked. With a sticker, it calls ' + wrong + ' of ' + N + ' healthy people sick. Without one, it misses ' + missed + ' of ' + N + ' sick people.');
  }
  World.go('lab'); World.tilt(document.querySelector('.tool'));
  render(); try { sessionStorage.removeItem('retried'); } catch (e) {}
})();
