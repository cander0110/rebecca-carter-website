/* The flip book. Pages are the <article class="page"> elements in index.html, in reading order.
   Wide screens show two pages: a "leaf" is a right page (even) with the next left page (odd) on its back.
   Narrow screens show one page at a time, and each page is its own leaf.
   Every leaf has an angle, from 0 (lying on the right) to its full turn (lying on the left).
   Dragging sets the angle directly. Letting go sets a goal, and the leaf springs to it. */
(function () {
  'use strict';

  const book   = document.getElementById('book');
  const pages  = [...book.querySelectorAll('.page')];
  const prev   = document.getElementById('bookPrev');
  const next   = document.getElementById('bookNext');
  const slide  = document.getElementById('bookSlide');
  const at     = document.getElementById('bookAt');
  const tabs   = [...document.querySelectorAll('.tabs a')];
  const lift   = document.getElementById('lift');
  const narrow = matchMedia('(max-width: 899px)');
  const still  = matchMedia('(prefers-reduced-motion: reduce)');

  let one, FULL, leaves = [];
  let turned = 0;      // how many leaves lie on the left
  let tilt   = -1;     // which corner leads while a page is in the air
  let grab   = null;   // the drag in progress
  let frame  = 0, then = 0;

  /* ---------- Drawing ---------- */

  function layout(page) {
    one    = narrow.matches;
    FULL   = one ? 112 : 180;
    turned = one ? page : Math.ceil(page / 2);
    const count = one ? pages.length : pages.length / 2;
    leaves = Array.from({ length: count }, (_, i) => {
      const a = i < turned ? FULL : 0;
      return { a: a, goal: a, v: 0, wait: 0 };
    });
    draw();
    label();
  }

  function draw() {
    // Only leaves in the air and the top resting leaf on each side can be seen
    const topRight = leaves.findIndex(l => l.a === 0);
    let topLeft = -1;
    leaves.forEach((l, i) => { if (l.a === FULL) topLeft = i; });

    pages.forEach((p, i) => {
      const n    = one ? i : i >> 1;
      const back = !one && i % 2 === 1;
      const l    = leaves[n];
      const air  = l.a > 0 && l.a < FULL;
      const seen = air || (back ? n === topLeft : n === topRight);
      p.classList.toggle('seen', seen);
      if (!seen) return;
      const s    = Math.sin(l.a / FULL * Math.PI);
      const skew = tilt * 3.5 * s;
      p.style.transform = back
        ? 'rotateY(' + (180 - l.a) + 'deg) skewY(' + -skew + 'deg)'
        : 'rotateY(' + -l.a + 'deg) skewY(' + skew + 'deg)';
      p.style.zIndex = one || l.a < 90 ? 200 - n : n + 1;
      p.style.setProperty('--shade', (s * 0.3).toFixed(3));
    });
  }

  function tick(now) {
    const dt = Math.min(0.032, (now - then) / 1000 || 0.016);
    then = now;
    let busy = false;
    leaves.forEach((l, i) => {
      if (grab && grab.on && grab.leaf === i) return;
      if (l.a === l.goal && !l.v) return;
      if (l.wait > 0) { l.wait -= dt; busy = true; return; }
      l.v += ((l.goal - l.a) * 70 - l.v * 15.5) * dt;
      l.a += l.v * dt;
      if (l.a < 0 || l.a > FULL || (Math.abs(l.goal - l.a) < 0.3 && Math.abs(l.v) < 4)) {
        l.a = Math.abs(l.goal - l.a) < 8 ? l.goal : Math.max(0, Math.min(FULL, l.a));
        l.v = 0;
      }
      if (l.a !== l.goal) busy = true;
    });
    draw();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  function run() {
    if (still.matches) {
      leaves.forEach((l, i) => { if (!(grab && grab.on && grab.leaf === i)) { l.a = l.goal; l.v = 0; l.wait = 0; } });
      draw();
      return;
    }
    if (!frame) { then = performance.now(); frame = requestAnimationFrame(tick); }
  }

  /* ---------- Turning ---------- */

  const reading = () => one ? turned : Math.max(0, Math.min(pages.length - 1, turned * 2 - (turned ? 1 : 0)));

  function turn(to) {
    to = Math.max(0, Math.min(one ? leaves.length - 1 : leaves.length, to));
    const from = turned, gap = Math.min(0.055, 0.5 / (Math.abs(to - from) || 1));
    turned = to;
    let k = 0;
    const order = leaves.map((_, i) => i);
    if (to < from) order.reverse();
    order.forEach(i => {
      const l = leaves[i], goal = i < turned ? FULL : 0;
      if (Math.abs(l.goal - goal) > 90) l.wait = gap * k++;
      l.goal = goal;
    });
    label();
    run();
  }

  function label() {
    const n = reading(), last = pages.length - 1;
    const name = i => pages[i].getAttribute('aria-label').replace(/^Small Wonders: /, '');
    const shut = !one && turned === 0, done = !one && turned === leaves.length;
    at.textContent = n === 0 ? '' : n === last || one ? name(n) + '.' : name(n) + ' and ' + name(n + 1).replace(/^The 28/, 'the 28') + '.';
    pages.forEach((p, i) => { p.inert = !(i === n || (!one && !shut && !done && i === n + 1)); });
    book.classList.toggle('shut', shut);
    book.classList.toggle('done', done);
    book.style.setProperty('--left', turned * 0.9 + 'px');
    book.style.setProperty('--right', (leaves.length - turned) * 0.9 + 'px');
    prev.disabled = turned === 0;
    next.disabled = one ? n === last : done;
    slide.value = n;
    slide.setAttribute('aria-valuetext', at.textContent || 'Cover');

    let current = null;
    const right = one ? n : Math.min(n + (n ? 1 : 0), last);
    tabs.forEach(t => { if (pages.findIndex(p => '#' + p.id === t.hash) <= right) current = t; });
    tabs.forEach(t => t === current ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
    if (current) current.parentNode.scrollTo({ left: current.offsetLeft - current.parentNode.offsetLeft - 60 });
    window.claude?.hot?.snapshot(() => ({ page: reading() }));
  }

  window.turnTo = function (id) {
    const i = pages.findIndex(p => p.id === id);
    if (i >= 0) turn(one ? i : Math.ceil(i / 2));
  };

  prev.addEventListener('click', () => turn(turned - 1));
  next.addEventListener('click', () => turn(turned + 1));
  slide.addEventListener('input', () => turn(one ? +slide.value : Math.ceil(slide.value / 2)));

  /* ---------- Dragging a page by hand ---------- */

  const rightSide = e => { const r = pages[0].parentNode.getBoundingClientRect(); return e.clientX > r.left + r.width / 2; };

  book.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary || e.target.closest('button')) return;
    const r = book.getBoundingClientRect();
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, lastX: e.clientX, speed: 0, on: false, right: rightSide(e),
             w: one ? r.width : r.width / 2, spine: r.left + r.width / 2, low: e.clientY > r.top + r.height / 2 };
    clearTimeout(hint);
  });

  addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return peek(e);
    const dx = e.clientX - grab.x;
    if (!grab.on) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return;
      // On two pages the side you hold decides which leaf moves; on one page the direction does
      const forward = one ? dx < 0 : grab.right;
      const leaf = forward ? turned : turned - 1;
      if (leaf < 0 || leaf >= leaves.length || (one && forward && turned === leaves.length - 1)) { grab = null; return; }
      grab.on = true; grab.leaf = leaf; grab.forward = forward;
      grab.reach = Math.max(Math.abs(grab.x - grab.spine), grab.w * 0.5);
      tilt = grab.low ? -1 : 1;
      leaves[leaf].v = 0; leaves[leaf].wait = 0;
      try { book.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
      book.classList.add('held');
    }
    const l = leaves[grab.leaf];
    if (one) {
      const p = Math.max(0, Math.min(1, (grab.forward ? -dx : dx) / (grab.w * 0.8)));
      l.a = FULL * (grab.forward ? p : 1 - p);
    } else {
      const c = Math.max(-1, Math.min(1, (grab.forward ? 1 : -1) + dx / grab.reach));
      l.a = Math.acos(c) * 180 / Math.PI;
    }
    const dt = e.timeStamp - grab.t;
    if (dt > 0) { grab.speed = 0.6 * (e.clientX - grab.lastX) / dt + 0.4 * grab.speed; grab.lastX = e.clientX; grab.t = e.timeStamp; }
    draw();
  });

  let dragged = false;
  function drop(e) {
    if (!grab || e.pointerId !== grab.id) return;
    const g = grab;
    grab = null;
    book.classList.remove('held');
    if (!g.on) return;
    dragged = true;
    setTimeout(() => { dragged = false; }, 60);
    // A quick flick is enough; otherwise the page falls to the nearer side
    const l = leaves[g.leaf];
    const over = e.type === 'pointercancel' ? !g.forward
      : Math.abs(g.speed) > 0.35 ? g.speed < 0 : l.a > FULL * (one ? 0.35 : 0.5);
    l.v = 0;
    turn(over ? g.leaf + 1 : g.leaf);
  }
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  // Pages lift a little when a mouse comes near their outer edge
  function peek(e) {
    if (e.pointerType !== 'mouse' || one || still.matches || grab) return;
    const r = book.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    const inside = book.contains(e.target);
    const on = !inside ? -1 : x > 0.93 ? turned : x < 0.07 ? turned - 1 : -1;
    let change = false;
    leaves.forEach((l, i) => {
      const rest = i < turned ? FULL : 0, goal = i === on ? (rest ? FULL - 16 : 16) : rest;
      if (l.goal !== goal && Math.abs(l.goal - goal) < 40) { l.goal = goal; change = true; }
    });
    if (change) { tilt = e.clientY > r.top + r.height / 2 ? -1 : 1; run(); }
  }

  /* ---------- Taps: pictures lift out, blank paper turns ---------- */

  book.addEventListener('click', (e) => {
    if (dragged) { e.preventDefault(); e.stopPropagation(); return; }
    if (e.target.closest('a, button')) return;
    const print = e.target.closest('.print:not(.bleed)');
    if (print) {
      const page = print.closest('.page'), img = print.querySelector('img');
      lift.querySelector('img').src = img.src;
      lift.querySelector('img').alt = img.alt;
      lift.querySelector('p').textContent = page.classList.contains('sw')
        ? page.querySelector('h2').textContent + (print.classList.contains('b') ? ', up close' : ', 6 × 6 inches') : '';
      lift.showModal();
      return;
    }
    const r = book.getBoundingClientRect();
    const forward = one ? e.clientX > r.left + r.width * 0.3 : rightSide(e);
    tilt = e.clientY > r.top + r.height / 2 ? -1 : 1;
    turn(turned + (forward ? 1 : -1));
  }, true);
  book.addEventListener('dragstart', e => e.preventDefault());
  lift.addEventListener('click', (e) => { if (e.target === lift || e.target.closest('button')) lift.close(); });

  // A tab or link to the page already in the address still has to turn the book
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) window.turnTo(a.hash.slice(1));
  });

  document.addEventListener('keydown', (e) => {
    if (book.closest('.view').hidden || lift.open || e.target.closest('input, textarea, select')) return;
    if (scrollY > innerHeight) return;
    if (e.key === 'ArrowRight') turn(turned + 1);
    if (e.key === 'ArrowLeft') turn(turned - 1);
  });

  /* ---------- Read the 28 years forward, or from today backward ---------- */

  const lists = [...book.querySelectorAll('.years')];
  const items = lists.flatMap(l => [...l.children]);
  const choices = [...book.querySelectorAll('.choose button')];
  choices.forEach(b => b.addEventListener('click', () => {
    choices.forEach(c => c.setAttribute('aria-pressed', String(c === b)));
    const order = b.dataset.dir === '-1' ? [...items].reverse() : items;
    lists.forEach((l, i) => l.replaceChildren(...order.slice(i * 7, i * 7 + 7)));
    window.turnTo('years-1');
  }));

  // "Opens January 21" becomes "Opened January 21" once the day has come
  const d = new Date();
  const today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  document.querySelectorAll('[data-opens]').forEach(el => {
    if (today >= el.dataset.opens) el.textContent = el.textContent.replace(/pens/, 'pened');
  });

  /* ---------- Start ---------- */

  narrow.addEventListener('change', () => { grab = null; layout(reading()); });
  const linked = pages.findIndex(p => '#' + p.id === location.hash);
  layout(window.claude?.hot?.data?.page || Math.max(0, linked));
  if (linked > 0) scrollTo({ top: 0, behavior: 'instant' });

  // The cover lifts once by itself, to show that it opens
  let hint = setTimeout(() => {
    if (turned || grab || still.matches) return;
    leaves[0].goal = one ? 26 : 34; run();
    hint = setTimeout(() => { if (!turned && !grab) { leaves[0].goal = 0; run(); } }, 650);
  }, 1100);
})();
