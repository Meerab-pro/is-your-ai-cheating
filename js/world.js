/* The 3D look: tilting scenes, the eye, the ring of pictures, and the landscape behind the page. It never touches the AI. */
(function () {
  'use strict';
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, air = document.getElementById('air'), g = air.getContext('2d'), bits = [], mx = 0, my = 0, tx = 0, ty = 0, last = 0, touched = 0, hills = document.querySelectorAll('.hill');
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function go(place) { document.body.dataset.place = place; }
  function eye() { var e = el('div', 'eye'); e.setAttribute('aria-hidden', 'true'); return e; }
  function sheet(shapes, depth) { var c = el('canvas'); c.width = c.height = 800; Pictures.paint(c, shapes); c.style.setProperty('--d', depth); return c; }
  function scene(o) {
    var out = el('div', 'one'), card = el('div', 'card3'), box = el('div', 'box3'), far = [0, 9, 17, 31, 44];
    Pictures.sheets(o).forEach(function (s, i) { var c = sheet(s, far[i]); if (i === 3) c.className = 'pop'; box.append(c); });
    box.setAttribute('role', 'img'); box.setAttribute('aria-label', (o.animal === 'nothing' ? 'No animal' : 'A ' + o.animal) + (o.place === 'snow' ? ' in the snow' : ' on the grass')); card.append(box); out.append(card); return out;
  }
  function flyAway(o) { var c = sheet(Pictures.sheets(o)[3], 31), b = document.querySelector('.box3'); c.className = 'pop gone'; b.append(c); setTimeout(function () { c.remove(); }, 1500); }
  function ring(pics) { var box = el('div', 'ringbox'), r = el('div', 'ring'); pics.forEach(function (c, i) { c.style.setProperty('--i', i); r.append(c); }); box.append(eye(), r); return box; }
  function tilt() { addEventListener('pointermove', function (e) { touched = performance.now(); tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true }); }
  function size() { air.width = innerWidth; air.height = innerHeight; }
  addEventListener('resize', size); size();
  for (var i = 0; i < 90; i++) bits.push({ x: Math.random(), y: Math.random(), z: 0.25 + Math.random(), s: Math.random() * 6.28 });
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0), place = document.body.dataset.place; last = now;
    if (!calm && now - touched > 2500) { tx = Math.sin(now / 1700) * 0.55; ty = Math.cos(now / 2300) * 0.4; } // sways by itself when nobody moves
    if (!calm) { mx += (tx - mx) * 0.09; my += (ty - my) * 0.09; root.style.setProperty('--mx', mx.toFixed(3)); root.style.setProperty('--my', my.toFixed(3)); }
    hills.forEach(function (h, k) { h.style.transform = 'translateX(' + (-mx * (k + 1) * 9).toFixed(1) + 'px)'; });
    g.clearRect(0, 0, air.width, air.height); var snow = place === 'snow', n = snow ? 90 : place === 'lab' ? 46 : 22;
    for (var k = 0; k < n; k++) { var b = bits[k]; if (!calm) { b.s += dt; b.y += dt * b.z * (snow ? 0.13 : -0.022); b.x += Math.sin(b.s) * 0.0004; if (b.y > 1.03) b.y = -0.03; if (b.y < -0.03) b.y = 1.03; }
      g.globalAlpha = snow ? 0.95 : place === 'lab' ? 0.35 : 0.75; g.fillStyle = place === 'lab' ? '#8fc1ff' : '#fff'; g.beginPath(); g.arc(b.x * air.width - mx * b.z * 26, b.y * air.height, b.z * (snow ? 4.6 : 2.6), 0, 7); g.fill(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.World = { go: go, eye: eye, scene: scene, flyAway: flyAway, ring: ring, tilt: tilt };
})();
