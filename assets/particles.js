/* Home page, wide screens only: the name forms from small dots, then the real text shows.
   Near the pointer the text opens and its dots move away and come back. The h1 text stays in the HTML.
   site.js loads this file after the page load, and never for visitors who ask for less motion. */
(function () {
  'use strict';
  var h1 = document.querySelector('.top.home h1'), top = document.querySelector('.top.home');
  var root = document.documentElement;
  var show = function () { root.classList.remove('dots-wait'); };
  if (!h1 || !top) return show();
  var cv = document.createElement('canvas'), ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return show();
  cv.className = 'dots'; cv.setAttribute('aria-hidden', 'true'); top.appendChild(cv);
  var ink = getComputedStyle(root).getPropertyValue('--coal').trim() || '#151412';
  var dpr = Math.min(window.devicePixelRatio || 1, 2), M = 64, STEP = 3, SIZE = 2.2, R = 112, IN = 1500;
  var parts = [], box = null, mode = 'in', t0 = 0, ptr = null, last = { x: 0, y: 0 }, hole = 0, running = false;

  function build() {
    var hr = h1.getBoundingClientRect(), tr = top.getBoundingClientRect(), x, y, i;
    box = { x: hr.left - tr.left - M, y: hr.top - tr.top - M, w: hr.width + 2 * M, h: hr.height + 2 * M };
    cv.style.left = box.x + 'px'; cv.style.top = box.y + 'px'; cv.style.width = box.w + 'px'; cv.style.height = box.h + 'px';
    cv.width = box.w * dpr; cv.height = box.h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Draw the name as the browser draws it, then read where its pixels are.
    var off = document.createElement('canvas'); off.width = Math.ceil(hr.width); off.height = Math.ceil(hr.height + M);
    var o = off.getContext('2d', { willReadFrequently: true });
    Array.prototype.forEach.call(h1.querySelectorAll('i'), function (el) {
      var cs = getComputedStyle(el), r = el.getBoundingClientRect(), m;
      o.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
      if ('fontKerning' in o) o.fontKerning = 'normal';
      o.textBaseline = 'alphabetic'; m = o.measureText('Hg');
      o.fillText(el.textContent, r.left - hr.left, r.top - hr.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent);
    });
    var data = o.getImageData(0, 0, off.width, off.height).data, old = parts.length;
    parts = [];
    for (y = 0; y < off.height; y += STEP) for (x = 0; x < off.width; x += STEP) {
      if (data[(y * off.width + x) * 4 + 3] < 128) continue;
      i = Math.random() * Math.PI * 2;
      parts.push({ tx: x + M, ty: y + M, sx: x + M + Math.cos(i) * (120 + Math.random() * 420), sy: y + M + Math.sin(i) * (80 + Math.random() * 260),
        wait: Math.random() * .35, ox: 0, oy: 0 });
    }
    return old;
  }

  function frame(now) {
    var i, p, k, dx, dy, d, push, a, moving = false;
    ctx.clearRect(0, 0, box.w, box.h); ctx.fillStyle = ink;
    if (mode === 'in') {
      var t = (now - t0) / IN;
      for (i = 0; i < parts.length; i++) {
        p = parts[i]; k = Math.max(0, Math.min(1, (t - p.wait) / (1 - .35))); k = 1 - Math.pow(1 - k, 3);
        ctx.globalAlpha = .25 + .75 * k;
        ctx.fillRect(p.sx + (p.tx - p.sx) * k - SIZE / 2, p.sy + (p.ty - p.sy) * k - SIZE / 2, SIZE, SIZE);
      }
      ctx.globalAlpha = 1;
      if (t >= 1) { mode = 'out'; t0 = now; show(); }
      return requestAnimationFrame(frame);
    }
    if (mode === 'out') { // the real text comes in, the dots go
      a = 1 - (now - t0) / 350;
      if (a <= 0) { mode = 'idle'; running = false; ctx.clearRect(0, 0, box.w, box.h); return; }
      ctx.globalAlpha = a;
      for (i = 0; i < parts.length; i++) ctx.fillRect(parts[i].tx - SIZE / 2, parts[i].ty - SIZE / 2, SIZE, SIZE);
      ctx.globalAlpha = 1;
      return requestAnimationFrame(frame);
    }
    // Idle: the text has a hole at the pointer, and the dots in the hole move away from it.
    hole += ((ptr ? R : 0) - hole) * .14;
    if (ptr) last = ptr;
    for (i = 0; i < parts.length; i++) {
      p = parts[i]; dx = p.tx - last.x; dy = p.ty - last.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
      push = d < hole ? Math.pow(1 - d / hole, 2) * 46 : 0;
      p.ox += (dx / d * push - p.ox) * .16; p.oy += (dy / d * push - p.oy) * .16;
      a = Math.max(0, Math.min(1, (hole - d) / (hole * .3 + 1)));
      if (a <= 0 && Math.abs(p.ox) + Math.abs(p.oy) < .4) continue;
      moving = true;
      ctx.globalAlpha = Math.max(a, .35);
      ctx.fillRect(p.tx + p.ox - SIZE / 2, p.ty + p.oy - SIZE / 2, SIZE, SIZE);
    }
    ctx.globalAlpha = 1;
    var mask = hole > 2 ? 'radial-gradient(circle ' + hole.toFixed(1) + 'px at ' + (last.x - M).toFixed(1) + 'px ' + (last.y - M).toFixed(1) + 'px, transparent 0, transparent 68%, #000 100%)' : '';
    h1.style.webkitMaskImage = mask; h1.style.maskImage = mask;
    if (ptr || moving || hole > 2) return requestAnimationFrame(frame);
    running = false; ctx.clearRect(0, 0, box.w, box.h);
  }

  window.addEventListener('pointermove', function (e) {
    if (mode !== 'idle') return;
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    ptr = x > M / 2 && y > M / 2 && x < r.width - M / 2 && y < r.height - M / 2 ? { x: x, y: y } : null;
    if (ptr && !running) { running = true; requestAnimationFrame(frame); }
  });
  document.addEventListener('pointerleave', function () { ptr = null; });
  var again;
  window.addEventListener('resize', function () { clearTimeout(again); again = setTimeout(function () { if (mode === 'idle') build(); }, 200); });

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    build();
    if (!parts.length) return show();
    if (window.__dotsStarted) window.__dotsStarted();
    running = true; t0 = performance.now(); requestAnimationFrame(frame);
  });
})();
