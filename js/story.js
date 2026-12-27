(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, stage = $('stage'), does = $('does'), P = Pictures, SEED = 1, net, base, tests, turn = 0;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }
  function pic(o, size) { var c = el('canvas'); c.width = c.height = size || 240; P.paint(c, P.make(o)); c.setAttribute('role', 'img'); c.setAttribute('aria-label', (o.animal === 'nothing' ? 'No animal' : 'A ' + o.animal) + (o.place === 'snow' ? ' in the snow' : ' on the grass')); return c; }
  function screen(say, sub) { turn++; World.go('grass'); $('say').textContent = say; $('sub').textContent = sub || ''; stage.textContent = ''; does.textContent = ''; for (var i = 2; i < arguments.length; i++) stage.append(arguments[i]); return turn; }
  function button(text, fn, soft) { var b = el('button', soft ? 'soft' : 'big', text); b.type = 'button'; b.onclick = fn; does.append(b); if (does.children.length === 1 && turn > 1) b.focus({ preventScroll: true }); return b; }
  function ask(o) { var w = net.wolf(P.dots(P.make(o))), a = w > 0.5 ? 'wolf' : 'dog', sure = Math.floor(Math.max(w, 1 - w) * 100); return { a: a, text: a + ', ' + (sure >= 99 ? '99' : sure) + '% sure', right: a === o.animal }; }

  /* Really trains, a little at a time so the page stays alive. */
  function train(n, set, rounds, done) {
    var bar = el('div', 'bar'), i = el('i'), c = AI.course(n, set, rounds, SEED + 9), t = turn; bar.append(i); stage.append(World.ring(set.filter(function (e, k) { return k % Math.floor(set.length / 10) < 1; }).slice(0, 10).map(function (e, k) { return pic(set[k * 2 % 200 + (k % 2) + (set.length > 200 && k > 4 ? 200 : 0)].o, 200); })), bar); bar.setAttribute('role', 'progressbar');
    (function go() { if (t !== turn) return; var end = performance.now() + 22, over = false; while (!over && performance.now() < end) over = c.step(); i.style.width = c.part * 100 + '%'; if (over) done(); else setTimeout(go, 0); })();
  }
  function start() {
    screen('This AI is learning to tell a wolf from a dog.', 'It starts knowing nothing. It learns right here, in your browser.');
    net = new AI.Net(SEED); setTimeout(function () { base = AI.lessons('usual', 200, SEED * 1000); tests = tests || { usual: AI.lessons('usual', 200, 500000), swapped: AI.lessons('swapped', 200, 600000) }; train(net, base, 6, perfect); }, 60);
  }
  function answers(list) { var g = el('div', 'grid'); list.forEach(function (o) { var f = el('figure'), r = ask(o); f.style.setProperty('--n', g.children.length); f.append(pic(o), el('figcaption', r.right ? '' : 'no', (r.right ? '✓ ' : '✗ ') + r.a)); g.append(f); }); return g; }
  function perfect() {
    var n = AI.score(net, tests.usual), eight = tests.usual.slice(0, 8).map(function (e) { return e.o; });
    screen(n === 200 ? 'It got every one right!' : 'It got ' + n + ' of 200 right!', n + ' out of 200 new pictures. Would you trust it?', answers(eight)); button('Let me test it', first);
  }
  function one(o) { var r = ask(o), d = el('div'), b = World.scene(o), s = el('div', 'says' + (r.right ? ' yes' : ' no')); s.append(World.eye(), el('span', '', 'AI says: ' + r.text)); b.querySelector('.card3').append(s); d.append(b); return d; }
  function first() { screen('Here is a dog.', 'The AI is right. So far, so good.', one({ animal: 'dog', place: 'grass', seed: 42 })); button('Put the dog in the snow', second); }
  function second() { screen('Wait. That is still a dog!', 'Same dog. Only the snow is new.', one({ animal: 'dog', place: 'snow', seed: 42 })); World.go('snow'); button('Take the dog away', third); }
  function third() { screen('There is no animal at all!', 'It never looked at the animal. It only looked at the snow.', one({ animal: 'nothing', place: 'snow', seed: 42 })); World.go('snow'); World.flyAway({ animal: 'dog', place: 'snow', seed: 42 }); button('Why did it cheat?', why); }
  function why() {
    var d = el('div', 'lessons'), row = function (t, a, p) { var b = el('div'), g = el('div', 'pics'); b.append(el('b', '', t)); for (var i = 0; i < 8; i++) g.append(pic({ animal: a, place: p, seed: SEED * 1000 + i * 2 + (a === 'dog' ? 1 : 0) }, 120)); b.append(g); return b; };
    d.append(row('Every wolf was in the snow', 'wolf', 'snow'), row('Every dog was on the grass', 'dog', 'grass'));
    screen('We taught it badly.', 'Snow was an easy trick, so it learned the trick. How do you fix it?', d); button('Show it 200 more like these', function () { fix('usual'); }, true); button('Mix them: dogs in snow, wolves on grass', function () { fix('mixed'); });
  }
  function fix(kind) {
    screen('Learning again...', kind === 'mixed' ? '200 new pictures: every animal in every place.' : '200 more pictures, just like before.');
    var fresh = new AI.Net(SEED); setTimeout(function () { train(fresh, base.concat(AI.lessons(kind, 200, SEED * 1000 + 300)), 8, function () {
      var before = AI.score(net, tests.swapped), after = AI.score(fresh, tests.swapped), b = el('div', 'score'), row = function (t, n) { var p = el('p'), k = el('div', 'track' + (n < 120 ? ' bad' : '')), i = el('i'); p.append(el('span', '', t), el('span', '', n + ' of 200')); i.style.width = n / 2 + '%'; k.append(i); b.append(p, k); };
      row('Before', before); row('Now', after); b.append(el('span', 'small', 'Test: dogs in the snow and wolves on the grass, all new pictures.'));
      if (kind === 'usual') { screen('More pictures did not help.', 'It still uses the same trick.', b); button('Mix them instead', function () { fix('mixed'); }); }
      else { net = fresh; screen('Now it looks at the animal.', 'It did not need more pictures. It needed different ones.', b); button('Does this happen in real life?', real); }
    }); }, 60);
  }
  function real() {
    var d = el('div', 'real'), p = el('p'), a = el('a', '', 'Read the study'); a.href = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6219764/'; a.target = '_blank'; a.rel = 'noopener';
    p.append('In 2018, scientists studied AIs that look for pneumonia in X-rays. The AIs could tell almost perfectly ', el('b', '', 'which hospital'), ' a picture came from. In 3 out of 5 tests, they did worse on pictures from other hospitals. The scientists warned that they may use clues that are not about the illness. ', a, '.');
    d.append(p, el('p', '', 'So a high score is not enough. Always ask: what is it really looking at?')); screen('Yes. Even with X-rays.', '', d); World.go('lab');
    var b = el('a', 'big', 'Check my own pictures'); b.href = 'check.html'; does.append(b); button('Play again', start, true);
  }
  World.tilt(stage);
  window.STORY = { get net() { return net; } }; start(); try { sessionStorage.removeItem('retried'); } catch (e) {}
})();
