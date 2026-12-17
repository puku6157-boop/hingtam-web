// Shared by every page: light/dark switch, Readable text switch, and the phone menu.
// The saved choices live only in this visitor's browser (nothing is sent anywhere).
(function () {
  var root = document.documentElement, body = document.body;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  if (load('hg-read') === '1') {
    body.dataset.readable = '1';
    var rb = document.getElementById('readBtn');
    if (rb) rb.setAttribute('aria-pressed', 'true');
  }
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('hg-theme', next);
  });
  var readBtn = document.getElementById('readBtn');
  if (readBtn) readBtn.addEventListener('click', function () {
    var on = body.dataset.readable === '1';
    if (on) delete body.dataset.readable; else body.dataset.readable = '1';
    readBtn.setAttribute('aria-pressed', String(!on));
    store('hg-read', on ? '0' : '1');
  });
  var menuBtn = document.getElementById('menuBtn'), nav = document.getElementById('mainNav');
  if (menuBtn && nav) {
    function setMenu(open) {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    }
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    // Close when the visitor taps anywhere else, taps a menu link, or presses Escape.
    document.addEventListener('pointerdown', function (e) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(e.target) || menuBtn.contains(e.target)) return;
      setMenu(false);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
  }
  // The header is clear over the violet sky and turns to glass once the page moves.
  var header = document.querySelector('header.site');
  var dark = [].slice.call(document.querySelectorAll('.hero, .night, .pagehead, .about, .notfound, footer.site'));
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 18);
    // over a dark part of the page the glass stays dark, so the bar never turns milky
    var line = header.offsetHeight / 2;
    header.classList.toggle('over-dark', dark.some(function (el) { var r = el.getBoundingClientRect(); return r.top <= line && r.bottom > line; }));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Sections ease in as they come into view.
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });
})();
