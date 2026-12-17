// Home page: swipe demo, match moment, feature tour, Daily Spark, privacy playground.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var data = JSON.parse($('home-data').textContent);

  /* ---------- swipe deck ---------- */
  var people = data.samples, deck = $('deck'), idx = 0, busy = false, tapping = false;
  // Load every sample photo up front, so the next card never appears half-loaded after a swipe.
  people.forEach(function (p) { new Image().src = p.image; });

  /* ---------- petal burst (the app's own): peach-blossom petals and gold sparks flung out from a point ----------
     layer: a zero-size, absolutely positioned element sitting on the spot the burst starts from.
     k: size scale (the app's numbers are for a 390px-wide phone). o: how many, how far, how high, how far they fall. */
  function petalBurst(layer, k, o) {
    var rnd = function (a, b) { return a + Math.random() * (b - a); }, list = [], i, total = o.petals + o.sparks;
    var PETAL = 'M12 12 C7.5 10.3 6.5 5.7 8.9 2.5 C9.9 1.3 11 1.1 12 2.3 C13 1.1 14.1 1.3 15.1 2.5 C17.5 5.7 16.5 10.3 12 12 Z';
    var SPARK = 'M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5Z';
    for (i = 0; i < total; i++) {
      var petal = i < o.petals, a = rnd(0, Math.PI * 2), d = (petal ? rnd(0.4, 1) : rnd(0.5, 1.15)) * o.spread * k;
      var size = (petal ? rnd(15, 27) : rnd(9, 17)) * k * 1.15;
      var el = document.createElement('div'); el.className = 'm-p';
      el.innerHTML = petal
        ? '<svg width="' + size + '" height="' + size * 1.08 + '" viewBox="6.4 1 11.2 11.2" aria-hidden="true"><path d="' + PETAL + '" fill="url(#mPetalGrad)"/></svg>'
        : '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + SPARK + '" fill="#F3E3BE"/></svg>';
      layer.appendChild(el);
      list.push({ el: el, petal: petal, size: size, h: petal ? size * 1.08 : size, dx: Math.cos(a) * d, dy: Math.sin(a) * d - o.lift * (petal ? 1 : 0.5) * k,
        fall: o.fall * (petal ? 1 : 0.3) * k, r0: petal ? rnd(0, 6.28) : 0, vr: petal ? rnd(-4, 4) : 0, phase: rnd(0, 6.28), freq: rnd(5, 9), life: petal ? rnd(1900, 3100) : rnd(650, 1050) });
    }
    var start = performance.now();
    (function step(now) {
      var t = now - start, alive = false;
      list.forEach(function (p) {
        if (!p.el.isConnected) return; // the layer was cleared (scene replayed): stop quietly
        var u = Math.min(1, t / p.life), e = 1 - (1 - u) * (1 - u);
        if (u >= 1) { p.el.remove(); return; }
        alive = true;
        var flutter = p.petal ? Math.abs(Math.cos(u * p.freq + p.phase)) * 0.75 + 0.25 : 1, shrink = p.petal ? 1 : 1 - u * 0.6;
        p.el.style.opacity = u < 0.7 ? 1 : Math.max(0, (1 - u) / 0.3);
        p.el.style.transform = 'translate(' + (p.dx * e - p.size / 2) + 'px,' + (p.dy * e + p.fall * u * u - p.h / 2) + 'px) rotate(' + (p.r0 + p.vr * u) + 'rad) scale(' + flutter * shrink + ',' + shrink + ')';
      });
      if (alive) requestAnimationFrame(step);
    })(start);
    return list;
  }
  // Super Like on the swipe demo: a puff of petals from the blossom button, as in the app.
  var deckLayer = null;
  function deckBurst() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var screen = deck.parentNode, sr = screen.getBoundingClientRect(), br = $('starBtn').getBoundingClientRect();
    if (!deckLayer) {
      deckLayer = document.createElement('div');
      deckLayer.setAttribute('aria-hidden', 'true');
      deckLayer.style.cssText = 'position:absolute;width:0;height:0;z-index:30;pointer-events:none';
      screen.appendChild(deckLayer);
    }
    deckLayer.style.left = (br.left + br.width / 2 - sr.left) + 'px';
    deckLayer.style.top = (br.top + br.height / 2 - sr.top) + 'px';
    petalBurst(deckLayer, sr.width / 390, { petals: 16, sparks: 10, spread: 150, lift: 110, fall: 90 });
  }
  var PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  // Each porcelain button plays its own moment: the cross shakes its head, the tick writes itself, the blossom blooms.
  function cheer(id) { var b = $(id); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
  function mk(p) {
    var el = document.createElement('div');
    el.className = 'card-p';
    el.style.backgroundImage = 'url(' + p.image + ')';
    el.innerHTML = '<div class="stamp like">LIKE</div><div class="stamp pass">NOPE</div><div class="stamp super">SUPER LIKE</div><div class="info"><div class="nm">' + p.name + '<span>, ' + p.age + '</span></div><div class="meta">' + PIN + ' <span>' + p.distance + '</span><b class="now">Active now</b></div></div>';
    var flower = document.querySelector('#starBtn .blossom');
    if (flower) el.querySelector('.stamp.super').prepend(flower.cloneNode(true));
    return el;
  }
  function render() {
    deck.innerHTML = '';
    [2, 1, 0].forEach(function (o) {
      var el = mk(people[(idx + o) % people.length]);
      // Every card is full size and sits exactly under the top one (no scale or offset). A smaller card behind showed
      // white screen around it while the top card flew away, then jumped to full size when it became the top card.
      el.style.zIndex = 10 - o; el.dataset.o = o; deck.appendChild(el);
      if (o === 0) attach(el);
    });
  }
  var FLING_MS = 800; // how long a card takes to leave the screen after a finger lets go
  var BTN_FLING_MS = 1300, BTN_WAIT_MS = 500; // the three buttons: a longer pause on the stamp, then a slower exit
  function fling(el, dir, ms) {
    if (busy) return; busy = true;
    var dur = ms || FLING_MS;
    el.style.transition = 'transform ' + dur + 'ms cubic-bezier(.25,.6,.35,1),opacity ' + dur + 'ms ease-in';
    el.style.transform = dir === 0 ? 'translate(0,-560px) scale(.92)' : 'translate(' + (dir * 420) + 'px,-30px) rotate(' + (dir * 22) + 'deg)';
    el.style.opacity = '0';
    setTimeout(function () { idx = (idx + 1) % people.length; busy = false; render(); }, dur);
  }
  function attach(el) {
    // Left/right swipe only. Vertical touches are left to the browser (touch-action: pan-y on the card),
    // so a finger on the card can still scroll the page; the browser then cancels the drag and the card springs back.
    var sx = 0, dx = 0, drag = false, like = el.querySelector('.stamp.like'), pass = el.querySelector('.stamp.pass');
    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    el.addEventListener('pointerdown', function (e) { drag = true; sx = e.clientX; dx = 0; el.classList.add('dragging'); el.style.transition = 'none'; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return; dx = e.clientX - sx;
      el.style.transform = 'translate(' + dx + 'px,0) rotate(' + (dx / 18) + 'deg)';
      like.style.opacity = clamp(dx / 90); pass.style.opacity = clamp(-dx / 90);
    });
    function end() {
      if (!drag) return; drag = false; el.classList.remove('dragging');
      if (Math.abs(dx) > 90) { cheer(dx > 0 ? 'likeBtn' : 'passBtn'); fling(el, dx > 0 ? 1 : -1); }
      else { el.style.transition = 'transform .3s'; el.style.transform = ''; like.style.opacity = 0; pass.style.opacity = 0; }
      dx = 0;
    }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  function top() { return deck.querySelector('.card-p[data-o="0"]'); }
  function btn(id, dir) {
    $(id).addEventListener('click', function () {
      var el = top(); if (!el || busy || tapping) return; // one tap at a time, until the card has gone
      tapping = true;
      var stamp = el.querySelector(dir === 0 ? '.stamp.super' : dir > 0 ? '.stamp.like' : '.stamp.pass');
      stamp.style.transition = 'opacity .3s'; // fades in, so it can be read before the card leaves
      stamp.style.opacity = 1;
      cheer(id);
      if (dir === 0) deckBurst();
      setTimeout(function () { tapping = false; fling(el, dir, BTN_FLING_MS); }, BTN_WAIT_MS);
    });
  }
  btn('passBtn', -1); btn('likeBtn', 1); btn('starBtn', 0);
  render();

  /* ---------- feature tour: plays by itself, pauses when touched ---------- */
  var steps = [].slice.call(document.querySelectorAll('.step')), panels = steps.map(function (_, i) { return $('p' + i); });
  var cur = 0, timer = null, box = $('howBox'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i) {
    cur = i;
    steps.forEach(function (s, k) { s.setAttribute('aria-selected', String(k === i)); var bar = s.querySelector('.bar-p i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; });
    panels.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    schedule();
  }
  function schedule() { clearTimeout(timer); if (reduce || box.classList.contains('paused')) return; timer = setTimeout(function () { show((cur + 1) % steps.length); }, 6000); }
  steps.forEach(function (s) { s.addEventListener('click', function () { show(+s.dataset.i); }); });
  ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { box.classList.add('paused'); clearTimeout(timer); }); });
  ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { box.classList.remove('paused'); schedule(); }); });
  schedule();

  /* ---------- privacy playground ---------- */
  var pv = $('pv'), state = { age: true, active: true, hide: false };
  function paint() {
    $('pvAge').textContent = state.age ? ', 29' : '';
    pv.classList.toggle('active', state.active);
    pv.classList.toggle('is-hidden', state.hide); // not "hidden": that class hides the whole element
  }
  [].slice.call(document.querySelectorAll('.sw')).forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on)); state[b.dataset.k] = on; paint();
    });
  });
  var km = $('km'); km.addEventListener('input', function () { $('kmv').textContent = km.value; });
  paint();

  /* ---------- the match moment, "light draws the petal" ----------
     The app's own (mobile/src/components/MatchPetal.tsx), on the same 390 x 844 phone: two ribbons of light fly in and
     write the two halves of the petal, the two photos fill them from the bottom, the halves close and the petal beats. */
  var scene = $('mscene');
  if (scene) {
    var NS = 'http://www.w3.org/2000/svg';
    var at = function (sel) { return scene.querySelector(sel); };
    var all = function (sel) { return [].slice.call(scene.querySelectorAll(sel)); };
    var HIT = 1.85, END = 4;
    var UNIT = 321 / 724, LEFT = 34.5, TOP = 57, HEIGHT = 321 * 824 / 724;
    var COS = Math.cos(7 * Math.PI / 180), SIN = Math.sin(7 * Math.PI / 180);
    var CENTRE = { x: 195, y: TOP + HEIGHT * 0.43 };

    var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
    var span = function (t, a, b) { return clamp((t - a) / (b - a)); };
    var lerp = function (a, b, p) { return a + (b - a) * p; };
    var easeOut = function (p) { return 1 - Math.pow(1 - p, 3); };
    var inOut = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
    var bump = function (p) { return Math.sin(Math.PI * p); };
    var along = function (c, t) {
      var u = 1 - t;
      return { x: u * u * u * c[0].x + 3 * u * u * t * c[1].x + 3 * u * t * t * c[2].x + t * t * t * c[3].x,
               y: u * u * u * c[0].y + 3 * u * u * t * c[1].y + 3 * u * t * t * c[2].y + t * t * t * c[3].y };
    };
    // The outline of one half as evenly spaced points, read from the drawing on the page.
    var outline = function (d) {
      var n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), fine = [{ x: n[0], y: n[1] }], i, s;
      for (i = 2; i + 5 < n.length; i += 6) {
        var c = [fine[fine.length - 1], { x: n[i], y: n[i + 1] }, { x: n[i + 2], y: n[i + 3] }, { x: n[i + 4], y: n[i + 5] }];
        for (s = 1; s <= 40; s++) fine.push(along(c, s / 40));
      }
      var len = [0];
      for (i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
      var total = len[len.length - 1], j = 1, out = [];
      for (i = 0; i <= 100; i++) {
        var want = total * i / 100;
        while (j < fine.length - 1 && len[j] < want) j++;
        var t = clamp((want - len[j - 1]) / (len[j] - len[j - 1] || 1));
        out.push({ x: lerp(fine[j - 1].x, fine[j].x, t), y: lerp(fine[j - 1].y, fine[j].y, t) });
      }
      return out;
    };
    var trail = function (pts, from, to) {
      if (to - from < 0.3) return 'M0 0';
      var point = function (p) {
        var i = Math.min(pts.length - 2, Math.floor(p)), t = p - i;
        return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t };
      };
      var r = function (v) { return Math.round(v * 10) / 10; }, a = point(from), d = 'M' + r(a.x) + ' ' + r(a.y), i;
      for (i = Math.floor(from) + 1; i < to; i++) d += ' L' + r(pts[i].x) + ' ' + r(pts[i].y);
      var z = point(to);
      return d + ' L' + r(z.x) + ' ' + r(z.y);
    };

    // Where each ribbon goes: in from a bottom corner, then once round its own half.
    var ways = ['left', 'right'].map(function (side) {
      var dx = side === 'left' ? -34 : 34;
      var d = at('.m-half[data-side="' + side + '"] .m-edge path').getAttribute('d');
      var round = outline(d).map(function (p) {
        var qx = p.x + dx - 515, qy = p.y - 520;
        return { x: LEFT + (qx * COS - qy * SIN + 512 - 150) * UNIT, y: TOP + (qx * SIN + qy * COS + 512 - 100) * UNIT };
      });
      if (side === 'right') round.reverse();
      var x = function (v) { return side === 'left' ? v : 390 - v; };
      var way = [{ x: x(-40), y: CENTRE.y + 346 }, { x: x(40), y: CENTRE.y + 166 }, { x: x(120), y: CENTRE.y + 286 }, round[0]];
      var lead = [], i;
      for (i = 0; i < 60; i++) lead.push(along(way, i / 60));
      return lead.concat(round);
    });

    var ribbonBox = at('.m-ribbons'), glintBox = at('.m-glints');
    var stroke = function (colour, width) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('fill', 'none'); p.setAttribute('stroke', colour); p.setAttribute('stroke-width', width);
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('d', 'M0 0');
      ribbonBox.appendChild(p);
      return p;
    };
    var FLY = [[0, 20, 0.12], [0, 1.6, 0.55], [0.42, 3, 0.65], [0.68, 4.6, 0.8], [0.86, 6, 0.95]];
    var strokes = [];
    ['#96FAF4', '#E9E0FF'].forEach(function (colour, i) {
      var pts = ways[i];
      [[9, 0.25], [2.6, 1]].forEach(function (w) { strokes.push({ el: stroke(colour, w[0]), pts: pts, written: true, o: w[1] }); });
      FLY.forEach(function (f) { strokes.push({ el: stroke(colour, f[1]), pts: pts, from: f[0], o: f[2] }); });
    });
    var glints = [[-115, -94, 0], [123, -106, 0.12], [139, 86, 0.3], [-133, 94, 0.45], [1, -152, 0.2]].map(function (g) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M0 -12 L2.6 -2.6 L12 0 L2.6 2.6 L0 12 L-2.6 2.6 L-12 0 L-2.6 -2.6 Z'); p.setAttribute('fill', '#FFF1D2'); p.setAttribute('opacity', '0');
      glintBox.appendChild(p);
      return { el: p, x: CENTRE.x + g[0], y: CENTRE.y + g[1], start: HIT + g[2] };
    });

    var halves = all('.m-half'), rise = at('#mRiseBox'), beat = at('.m-beat'), glow = at('.m-glow'), rings = [at('.m-ring.r1'), at('.m-ring.r2')];
    var bg = at('.m-bg');
    var words = [all('.m-r0'), [at('.m-r1')], [at('.m-r2')], [at('.m-r3')], [at('.m-r4')], [at('.m-r5')], [at('.m-r6')]];
    var WORD_AT = [0, 0, 0.17, 0.34, 0.44, 0.54, 0.68];
    var set = function (el, name, v) { el.setAttribute(name, v); };

    var frame = function (t) {
      bg.style.opacity = span(t, 0, 0.38);
      // the halves stand apart while the light writes them, then close
      var extra = (34 - 16) * (1 - easeOut(span(t, HIT - 0.12, HIT + 0.16)));
      var fill = inOut(span(t, 1.05, HIT));
      var down = Math.max(0, lerp(900, 90, fill) - 100) * UNIT;
      set(rise, 'y', (TOP + down).toFixed(1));
      halves.forEach(function (h) {
        var dir = h.getAttribute('data-side') === 'left' ? -1 : 1;
        set(h, 'transform', 'translate(' + (dir * extra * COS * UNIT).toFixed(2) + ' ' + (dir * extra * SIN * UNIT).toFixed(2) + ')');
        set(h.querySelector('.m-fill'), 'opacity', clamp(fill * 3.5));
        var edge = span(t, HIT - 0.2, HIT);
        set(h.querySelector('.m-edge'), 'opacity', edge); set(h.querySelector('.m-shade'), 'opacity', edge);
        set(h.querySelector('.m-shade'), 'fill', 'rgba(12,0,50,.3)');
      });
      var scale = 1 + 0.07 * bump(span(t, HIT + 0.1, HIT + 0.5)) + 0.035 * bump(span(t, HIT + 0.52, HIT + 0.86));
      set(beat, 'transform', 'translate(195 ' + CENTRE.y + ') scale(' + scale.toFixed(4) + ') translate(-195 ' + -CENTRE.y + ')');
      var lit = span(t, HIT, HIT + 0.1) * (1 - span(t, HIT + 0.1, HIT + 1.2));
      set(glow, 'opacity', (0.15 * span(t, 0.9, HIT) + 0.6 * lit).toFixed(3));
      [[HIT, HIT + 1, 90, 270], [HIT + 0.45, HIT + 1.5, 90, 300]].forEach(function (w, i) {
        var p = span(t, w[0], w[1]);
        set(rings[i], 'opacity', p <= 0 || p >= 1 ? 0 : (0.95 * (1 - p)).toFixed(3));
        set(rings[i], 'r', lerp(w[2], w[3], easeOut(p)).toFixed(1));
      });
      strokes.forEach(function (s) {
        var n = s.pts.length - 1, head = inOut(span(t, 0.15, 1.5)) * n;
        if (s.written) {
          set(s.el, 'd', trail(s.pts, 60, head));
          set(s.el, 'stroke-opacity', s.o * (1 - span(t, HIT - 0.2, HIT)));
        } else {
          var tail = Math.min(head, inOut(span(t, 0.7, 1.9)) * n);
          set(s.el, 'd', trail(s.pts, lerp(tail, head, s.from), head));
          set(s.el, 'stroke-opacity', s.o * (1 - span(t, 1.6, 1.95)));
        }
      });
      ribbonBox.style.display = t >= 2 ? 'none' : '';
      glints.forEach(function (g) {
        var p = span(t, g.start, g.start + 0.6), b = p <= 0 || p >= 1 ? 0 : bump(p);
        set(g.el, 'opacity', b.toFixed(3));
        set(g.el, 'transform', 'translate(' + g.x + ' ' + g.y + ') scale(' + (0.4 + 0.6 * b).toFixed(3) + ')');
      });
      words.forEach(function (list, i) {
        var v = span(t, HIT + 0.26 + WORD_AT[i], HIT + 0.76 + WORD_AT[i]), e = easeOut(v);
        list.forEach(function (el) { el.style.opacity = e; el.style.transform = 'translateY(' + (1 - e) * 12 + 'px)'; });
      });
    };
    set(at('.m-half .m-shade'), 'fill', 'rgba(12,0,50,.3)');
    all('.m-shade').forEach(function (el) { set(el, 'fill', 'rgba(12,0,50,.3)'); });

    var raf = 0, t0 = 0, seen = false;
    var loop = function (now) {
      var t = (now - t0) / 1000;
      frame(Math.min(t, END));
      raf = t < END ? requestAnimationFrame(loop) : 0;
    };
    var play = function () {
      cancelAnimationFrame(raf);
      if (reduce) { frame(END); return; } // reduced motion: the finished scene, no movement
      frame(0);
      t0 = performance.now();
      raf = requestAnimationFrame(loop);
    };
    frame(reduce || !('IntersectionObserver' in window) ? END : 0);
    // Plays the first time the phone is mostly on screen; "Watch it again" plays it any time.
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting && !seen) { seen = true; obs.disconnect(); play(); }
      }, { threshold: 0.6 }).observe(scene);
    }
    $('matchReplay').addEventListener('click', function () { seen = true; play(); });
  }

  /* ---------- Daily Spark: choose a side, then see who picked the same ---------- */
  var spark = $('spark');
  if (spark) {
    var sides = [].slice.call(spark.querySelectorAll('.sk')), stage = spark.querySelector('.sparks');
    var ask = spark.querySelector('.sres .ask'), got = spark.querySelector('.sres .got');
    sides.forEach(function (b) {
      b.addEventListener('click', function () {
        sides.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        stage.classList.add('chosen');
        $('spicked').textContent = b.getAttribute('data-picked');
        ask.hidden = true; got.hidden = false;
      });
    });
  }
})();
