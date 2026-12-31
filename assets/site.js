(function () {
  'use strict';
  // No motion when the visitor asks for less motion. "?motion=off" does the same for a check by hand.
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]motion=off/.test(window.location.search);

  // 1. Creator page: write the numbers of data/stats.json into the page. The HTML has the same numbers already.
  var pages = document.querySelectorAll('[data-page]');
  if (pages.length && window.fetch) {
    fetch('/data/stats.json').then(function (r) { return r.json(); }).then(function (data) {
      var fmt = function (n) { return typeof n === 'number' ? n.toLocaleString('en-GB') : null; };
      pages.forEach(function (card) {
        var d = data[card.getAttribute('data-page')] || {};
        var values = { followers: fmt(d.followers), reach_30d: fmt(d.reach_30d),
          best_post: d.best_post && d.best_post.title && fmt(d.best_post.views) ? d.best_post.title + ' (' + fmt(d.best_post.views) + ' views)' : null };
        Object.keys(values).forEach(function (key) {
          var el = card.querySelector('[data-stat="' + key + '"]');
          if (el && values[key]) el.textContent = values[key];
        });
      });
    }).catch(function () { /* the numbers of the HTML stay */ });
  }

  // 2. Local time in Berlin
  var clock = document.getElementById('clock');
  function tick() {
    try {
      clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(new Date()) + ' Berlin';
    } catch (e) { /* the word "Berlin" stays */ }
  }
  if (clock) { tick(); setInterval(tick, 30000); }

  // 3. Top drawing: a payment system in three layers. Small squares are payments that go through it.
  //    Own code on a 2D canvas. There is no 3D library.
  var art = null;
  var cv = document.getElementById('top-art');
  if (cv && cv.getContext) {
    art = (function () {
      var ctx = cv.getContext('2d'), css = getComputedStyle(document.documentElement);
      var accent = css.getPropertyValue('--accent').trim(), ink = css.getPropertyValue('--ink').trim();
      var D = Math.PI / 180, W = 0, H = 0, N = 3;
      var state = { yaw: 45, pitch: 24, open: still ? 1 : 0, scroll: 0, mx: 0 };
      var names = ['// API', '// WORKFLOWS', '// LEDGER'];
      // A route is a list of points [layer, x, z] on the grid. A change of layer is a step down.
      var routes = [
        [[0, -3, -1], [0, -1, -1], [0, -1, 1], [1, -1, 1], [1, 2, 1], [1, 2, -2], [2, 2, -2], [2, 0, -2], [2, 0, -3]],
        [[0, 3, 2], [0, 1, 2], [0, 1, 0], [1, 1, 0], [1, -2, 0], [1, -2, 2], [2, -2, 2], [2, 1, 2], [2, 1, 3]],
        [[0, 0, -3], [0, 0, -2], [1, 0, -2], [1, 0, -3]]
      ];
      var boxes = [];
      routes.forEach(function (r) {
        for (var i = 1; i < r.length; i++) if (r[i][0] !== r[i - 1][0]) { boxes.push(r[i - 1]); boxes.push(r[i]); }
      });
      function world(p) { var gap = .62 + state.open * .24 + state.scroll * .4; return [p[1] / N, (1 - p[0]) * gap, p[2] / N]; }
      function project(v, yaw) {
        var a = yaw * D, t = state.pitch * D;
        var x = v[0] * Math.cos(a) - v[2] * Math.sin(a), z = v[0] * Math.sin(a) + v[2] * Math.cos(a);
        var y = v[1] * Math.cos(t) - z * Math.sin(t); z = v[1] * Math.sin(t) + z * Math.cos(t);
        var k = 6 / (6 - z), R = Math.min(W, H) * .27;
        return [W / 2 + x * R * k, H / 2 - y * R * k];
      }
      function seg(a, b, yaw) { var p = project(a, yaw), q = project(b, yaw); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      function lengths(r) {
        var out = [0];
        for (var i = 1; i < r.length; i++) out.push(out[i - 1] + (r[i][0] !== r[i - 1][0] ? 1.5 : Math.abs(r[i][1] - r[i - 1][1]) + Math.abs(r[i][2] - r[i - 1][2])));
        return out;
      }
      var sums = routes.map(lengths);
      function at(ri, dist) {
        var r = routes[ri], s = sums[ri], i = 1;
        while (i < s.length - 1 && s[i] < dist) i++;
        var f = (dist - s[i - 1]) / (s[i] - s[i - 1]), a = world(r[i - 1]), b = world(r[i]);
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      }
      function size() {
        var rect = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = rect.width; H = rect.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function render(time) {
        var yaw = state.yaw + (still ? 0 : Math.sin(time / 8000) * 5) + state.mx * 8 + state.scroll * 30, i, j, layer;
        ctx.clearRect(0, 0, W, H);
        ctx.strokeStyle = accent;
        for (layer = 2; layer >= 0; layer--) {
          ctx.globalAlpha = .28; ctx.lineWidth = 1; ctx.beginPath();
          for (i = -N + 1; i < N; i++) {
            seg(world([layer, i, -N]), world([layer, i, N]), yaw); seg(world([layer, -N, i]), world([layer, N, i]), yaw);
          }
          ctx.stroke();
          ctx.globalAlpha = .8; ctx.beginPath();
          seg(world([layer, -N, -N]), world([layer, N, -N]), yaw); seg(world([layer, N, -N]), world([layer, N, N]), yaw);
          seg(world([layer, N, N]), world([layer, -N, N]), yaw); seg(world([layer, -N, N]), world([layer, -N, -N]), yaw);
          ctx.stroke();
        }
        // Boxes where a payment changes the layer
        ctx.globalAlpha = .9; ctx.beginPath();
        boxes.forEach(function (b) {
          var c = world(b), s = .075, h = .13, x, z, pts = [];
          for (x = -1; x <= 1; x += 2) for (z = -1; z <= 1; z += 2) pts.push([c[0] + x * s, c[2] + z * s]);
          [[0, 1], [1, 3], [3, 2], [2, 0]].forEach(function (e) {
            seg([pts[e[0]][0], c[1], pts[e[0]][1]], [pts[e[1]][0], c[1], pts[e[1]][1]], yaw);
            seg([pts[e[0]][0], c[1] + h, pts[e[0]][1]], [pts[e[1]][0], c[1] + h, pts[e[1]][1]], yaw);
          });
          pts.forEach(function (p) { seg([p[0], c[1], p[1]], [p[0], c[1] + h, p[1]], yaw); });
        });
        ctx.stroke();
        // Routes
        ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.globalAlpha = 1;
        routes.forEach(function (r) {
          for (i = 1; i < r.length; i++) {
            ctx.beginPath(); ctx.setLineDash(r[i][0] !== r[i - 1][0] ? [3, 4] : []);
            seg(world(r[i - 1]), world(r[i]), yaw); ctx.stroke();
          }
        });
        ctx.setLineDash([]);
        // Payments
        ctx.fillStyle = accent;
        routes.forEach(function (r, ri) {
          var total = sums[ri][sums[ri].length - 1], count = total > 8 ? 3 : 1;
          for (j = 0; j < count; j++) {
            var p = project(at(ri, ((still ? 2.4 : time / 900) + j * total / count + ri * 1.7) % total), yaw);
            ctx.fillRect(p[0] - 4, p[1] - 4, 8, 8);
          }
        });
        // Names of the layers
        if (W > 560) {
          ctx.font = '500 11px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.fillStyle = ink;
          for (layer = 0; layer < 3; layer++) { var c = project(world([layer, -N, N]), yaw); ctx.fillText(names[layer], c[0] - 12, c[1]); }
        }
      }
      size(); render(0);
      window.addEventListener('resize', function () { size(); render(0); });
      return { state: state, render: render };
    })();
  }

  if (still) return; // the page is complete without motion

  if (art) {
    var seen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
    (function loop(t) { if (seen && !document.hidden) art.render(t); requestAnimationFrame(loop); })(0);
    window.addEventListener('pointermove', function (e) { art.state.mx = e.clientX / window.innerWidth - .5; });
  }

  // 4. Smooth scroll
  if (window.Lenis) {
    var lenis = new Lenis({ autoRaf: true, anchors: true });
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  }

  // 5. Reveals and the line of the path
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('h1 i', { yPercent: 105, duration: 1, ease: 'power4.out', stagger: .12 });
    gsap.from('.top .label, .under > *, .story, .facts div', { opacity: 0, y: 14, duration: .6, ease: 'power2.out', stagger: .06, delay: .45 });
    if (art) {
      gsap.to(art.state, { open: 1, duration: 1.6, ease: 'power3.out', delay: .3 });
      gsap.to(art.state, { scroll: 1, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: true } });
    }
    gsap.utils.toArray('main h2, main .head > p, .summary, .skills, .timeline li, .rows > li, .text, .links, .pages article, .photo').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 22, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    var line = document.querySelector('.timeline');
    if (line) {
      gsap.fromTo(line, { '--progress': 0 }, { '--progress': 1, ease: 'none',
        scrollTrigger: { trigger: line, start: 'top 80%', end: 'top 30%', scrub: true } });
    }
  }
})();
