/* Stickers cut from Rebecca's paintings trail behind the mouse, then pop away.
   They show only on the first screen, while the scrapbook is closed on its front cover.
   Mouse only: nothing happens on touch screens or when the visitor asks for less motion. */
(function () {
  'use strict';

  const GAP   = 80;    // how far the mouse travels between stickers, in pixels
  const STAY  = 750;   // how long each one stays, in milliseconds
  const NAMES = ['tulip1', 'drop2', 'star2', 'bead', 'lily3', 'rc', 'tulip3', 'drop1', 'star3', 'bloom', 'drop3'];
  const TILT  = [-14, 9, -5, 16, -10, 6, 12, -16, 4];

  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const layer = document.createElement('div');
  layer.className = 'stickers';
  layer.setAttribute('aria-hidden', 'true');
  const pool = NAMES.map(name => {
    const img = new Image();
    img.src = 'assets/stickers/' + name + '.webp';
    img.alt = '';
    layer.append(img);
    return img;
  });
  document.body.append(layer);

  let count = 0, last = null;

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still.matches) return;
    // Only around the closed book, and not while its cover is being dragged open
    const onCover = document.getElementById('bookSlide').value === '0' && e.target.closest?.('.desk');
    if (!onCover || e.buttons || e.target.closest('.riffle')) { last = null; return; }
    if (!last) { last = { x: e.clientX, y: e.clientY }; return; }
    const dx = e.clientX - last.x, dy = e.clientY - last.y, far = Math.hypot(dx, dy);
    if (far < GAP) return;

    // Drop it a little behind the pointer, so whatever you point at stays clear
    const x = e.clientX - dx / far * 52, y = e.clientY - dy / far * 52;
    const img = pool[count % pool.length], tilt = TILT[count % TILT.length];
    const at = s => 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' + tilt + 'deg) scale(' + s + ')';
    img.style.zIndex = ++count;
    img.getAnimations().forEach(a => a.cancel());
    img.animate([
      { transform: at(0.3), opacity: 0, easing: 'cubic-bezier(.2, 1.5, .4, 1)' },
      { transform: at(1), opacity: 1, offset: 0.24 },
      { transform: at(1), opacity: 1, offset: 0.76, easing: 'ease-in' },
      { transform: at(0.2), opacity: 0 }
    ], STAY);
    last = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => { last = null; });
})();
