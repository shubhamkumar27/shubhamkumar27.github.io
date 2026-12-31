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

  // 3. Top drawing. Home page: the way of a payment. A card and a phone with a QR code pay at a terminal,
  //    and the money goes to a bank. Small squares are the payments.
  //    Own code on a 2D canvas. There is no 3D library.
  var art = null;
  var cv = document.getElementById('top-art');
  if (cv && cv.getContext) {
    art = (function () {
      var ctx = cv.getContext('2d'), css = getComputedStyle(document.documentElement);
      var accent = css.getPropertyValue('--accent').trim(), ink = css.getPropertyValue('--ink').trim(), paper = css.getPropertyValue('--bg').trim();
      var D = Math.PI / 180, W = 0, H = 0, R = 0, yaw = 45;
      var state = { yaw: 45, pitch: 26, open: still ? 1 : 0, scroll: 0, mx: 0 };

      function turn(v) {
        var a = yaw * D, t = state.pitch * D;
        var x = v[0] * Math.cos(a) - v[2] * Math.sin(a), z = v[0] * Math.sin(a) + v[2] * Math.cos(a);
        return [x, v[1] * Math.cos(t) - z * Math.sin(t), v[1] * Math.sin(t) + z * Math.cos(t)];
      }
      function px(v) { var r = turn(v), k = 6 / (6 - r[2]); return [W / 2 + r[0] * R * k, H / 2 + R * .12 - r[1] * R * k]; }
      function path(pts, close) {
        ctx.beginPath();
        for (var i = 0; i < pts.length; i++) { var q = px(pts[i]); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
        if (close) ctx.closePath();
      }
      function line(pts, color, width, dash) {
        ctx.strokeStyle = color || accent; ctx.lineWidth = width || 1; ctx.setLineDash(dash || []); path(pts); ctx.stroke(); ctx.setLineDash([]);
      }
      // A face shows only when it points to the viewer. The paper fill hides the lines behind it.
      function face(pts, normal) {
        if (turn(normal)[2] <= 0) return;
        path(pts, true); ctx.fillStyle = paper; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.stroke();
      }
      function box(x0, x1, y0, y1, z0, z1) {
        face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]);
        face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]);
        face([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]);
        face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]);
        face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]);
      }
      // A point on the top of a slab: u goes along x, v goes along z, both from 0 to 1.
      function on(s, u, v) { return [s.x0 + (s.x1 - s.x0) * u, s.y, s.z0 + (s.z1 - s.z0) * v]; }
      function rect(s, u0, v0, u1, v1) { return [on(s, u0, v0), on(s, u1, v0), on(s, u1, v1), on(s, u0, v1), on(s, u0, v0)]; }
      function dot(s, u0, v0, u1, v1, color) { path(rect(s, u0, v0, u1, v1), true); ctx.fillStyle = color || ink; ctx.fill(); }
      function shadow(x0, x1, z0, z1) { line([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [x0, 0, z0]], accent, 1, [3, 4]); }

      function card() {
        var y = .16 + .14 * state.open + .1 * state.scroll, s = { x0: -.92, x1: -.2, z0: -.78, z1: -.32, y: y + .025 };
        box(s.x0, s.x1, y, s.y, s.z0, s.z1);
        line(rect(s, .1, .3, .3, .62), ink, 1.5); line([on(s, .1, .46), on(s, .3, .46)], ink, 1); line([on(s, .2, .3), on(s, .2, .62)], ink, 1);
        for (var i = 0; i < 3; i++) line([on(s, .38 + i * .05, .34), on(s, .41 + i * .05, .46), on(s, .38 + i * .05, .58)]);
        for (i = 0; i < 4; i++) line([on(s, .1 + i * .21, .78), on(s, .26 + i * .21, .78)], ink, 1.5);
        line([on(s, .1, .9), on(s, .48, .9)]);
      }
      function phone() {
        var y = .12 + .12 * state.open + .1 * state.scroll, s = { x0: -.86, x1: -.44, z0: .12, z1: .9, y: y + .03 }, i, j;
        box(s.x0, s.x1, y, s.y, s.z0, s.z1);
        line(rect(s, .09, .06, .91, .94));
        line([on(s, .4, .1), on(s, .6, .1)], ink, 1.5);
        for (i = 0; i < 9; i++) for (j = 0; j < 9; j++) {
          var a = i < 3 ? i : i > 5 ? i - 6 : -1, b = j < 3 ? j : j > 5 ? j - 6 : -1;
          var finder = a >= 0 && b >= 0 && !(i > 5 && j > 5), full = finder ? !(a === 1 && b === 1) : (i * 7 + j * 13 + i * j) % 3 === 0;
          if (full) dot(s, .2 + i * .0667, .3 + j * .036, .2 + (i + 1) * .0667 - .008, .3 + (j + 1) * .036 - .004);
        }
        line([on(s, .3, .74), on(s, .7, .74)]);
      }
      function terminal() {
        var s = { x0: -.08, x1: .3, z0: -.14, z1: .4, y: .2 * (.4 + .6 * state.open) }, i, j;
        box(s.x0, s.x1, 0, s.y, s.z0, s.z1);
        line(rect(s, .14, .1, .86, .36), ink, 1.5);
        for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) dot(s, .2 + i * .24, .48 + j * .115, .32 + i * .24, .54 + j * .115, accent);
        // Receipt
        var top = s.y + .3 * state.open, x0 = s.x0 + .08, x1 = s.x1 - .08, z = s.z0 + .03;
        if (state.open > .05) {
          path([[x0, s.y, z], [x1, s.y, z], [x1, top, z], [x0, top, z]], true); ctx.fillStyle = paper; ctx.fill(); ctx.strokeStyle = accent; ctx.stroke();
          for (i = 1; i < 4; i++) line([[x0 + .04, s.y + (top - s.y) * i / 4, z], [x1 - (i === 3 ? .1 : .04), s.y + (top - s.y) * i / 4, z]], ink, 1);
        }
      }
      function bank() {
        var x0 = .44, x1 = 1, z0 = -.9, z1 = -.44, h = .1 + .3 * state.open, i, xs = [], order;
        box(x0 - .04, x1 + .04, 0, .05, z0 - .04, z1 + .04);
        for (i = 0; i < 4; i++) xs.push(x0 + .03 + i * (x1 - x0 - .12) / 3);
        order = [];
        xs.forEach(function (x) { order.push([x, z0 + .03]); order.push([x, z1 - .09]); });
        order.sort(function (a, b) { return turn([a[0], 0, a[1]])[2] - turn([b[0], 0, b[1]])[2]; });
        order.forEach(function (c) { box(c[0], c[0] + .06, .05, .05 + h, c[1], c[1] + .06); });
        var r = .05 + h, mid = (x0 + x1) / 2, apex = r + .06 + .14 * state.open;
        box(x0 - .02, x1 + .02, r, r + .05, z0 - .02, z1 + .02);
        r += .05;
        face([[x0 - .02, r, z0 - .02], [mid, apex, z0 - .02], [mid, apex, z1 + .02], [x0 - .02, r, z1 + .02]], [-.6, .8, 0]);
        face([[x1 + .02, r, z0 - .02], [mid, apex, z0 - .02], [mid, apex, z1 + .02], [x1 + .02, r, z1 + .02]], [.6, .8, 0]);
        face([[x0 - .02, r, z0 - .02], [x1 + .02, r, z0 - .02], [mid, apex, z0 - .02]], [0, 0, -1]);
        face([[x0 - .02, r, z1 + .02], [x1 + .02, r, z1 + .02], [mid, apex, z1 + .02]], [0, 0, 1]);
      }
      // Creator page: a globe with the flights between the cities of his path.
      // Only cities that are certain are here. Add the visited countries when he gives the list.
      var cities = [
        { name: '// BERLIN', at: [52.5, 13.4] }, { name: '// LONDON', at: [51.5, -.1], left: true },
        { name: '// DELHI', at: [28.6, 77.2] }, { name: '// BENGALURU', at: [13, 77.6] }
      ];
      var flights = [[2, 3], [3, 0], [0, 1], [0, 2]];
      function unit(lat, lon) { var a = lat * D, o = lon * D; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; }
      // A point of the unit globe to the screen. The third value is the depth: above 0 is the front side.
      function gp(v, rot, G) {
        var o = rot * D, t = 30 * D, x = v[0] * Math.cos(o) - v[2] * Math.sin(o), z = v[0] * Math.sin(o) + v[2] * Math.cos(o);
        return [W / 2 + x * G, H / 2 - (v[1] * Math.cos(t) - z * Math.sin(t)) * G, v[1] * Math.sin(t) + z * Math.cos(t)];
      }
      function strip(pts, color, width, front, back) {
        [1, 0].forEach(function (side) {
          ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = side ? front : back;
          for (var i = 1; i < pts.length; i++) if ((pts[i][2] + pts[i - 1][2] > 0) == side) { ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); }
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
      function arc(a, b, f) {
        var u = unit(a[0], a[1]), v = unit(b[0], b[1]), w = Math.acos(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]);
        var p = Math.sin((1 - f) * w) / Math.sin(w), q = Math.sin(f * w) / Math.sin(w), r = 1 + .16 * Math.sin(Math.PI * f) * Math.min(1, w * 1.2);
        return [(u[0] * p + v[0] * q) * r, (u[1] * p + v[1] * q) * r, (u[2] * p + v[2] * q) * r];
      }
      function renderGlobe(time) {
        var G = Math.min(W * .4, H * .42), rot = 46 + (still ? 0 : Math.sin(time / 9000) * 10) + state.mx * 14 + state.scroll * 40, i, k, pts;
        ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
        for (k = -150; k <= 180; k += 30) { pts = []; for (i = -90; i <= 90; i += 5) pts.push(gp(unit(i, k), rot, G)); strip(pts, accent, 1, .45, .12); }
        for (k = -60; k <= 60; k += 30) { pts = []; for (i = 0; i <= 360; i += 5) pts.push(gp(unit(k, i), rot, G)); strip(pts, accent, 1, .45, .12); }
        ctx.beginPath(); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.globalAlpha = .8; ctx.arc(W / 2, H / 2, G, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
        flights.forEach(function (fl, n) {
          var a = cities[fl[0]].at, b = cities[fl[1]].at, end = Math.round(40 * state.open), f;
          pts = []; for (i = 0; i <= end; i++) pts.push(gp(arc(a, b, i / 40), rot, G));
          strip(pts, ink, 1.5, 1, .2);
          f = ((still ? .55 : time / 5200) + n * .23) % 1;
          if (f <= state.open) { var p = gp(arc(a, b, f), rot, G); ctx.globalAlpha = p[2] > 0 ? 1 : .25; ctx.fillStyle = accent; ctx.fillRect(p[0] - 4, p[1] - 4, 8, 8); ctx.globalAlpha = 1; }
        });
        ctx.font = '500 11px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle';
        cities.forEach(function (c) {
          var p = gp(unit(c.at[0], c.at[1]), rot, G);
          if (p[2] <= 0) return;
          ctx.beginPath(); ctx.fillStyle = paper; ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (W > 420) { ctx.fillStyle = ink; ctx.textAlign = c.left ? 'right' : 'left'; ctx.fillText(c.name, p[0] + (c.left ? -10 : 10), p[1] - 8); }
        });
      }
      var scenes = {
        pay: {
          things: [
            { at: [-.56, 0, -.55], draw: card, name: '// CARD', tag: [-.92, .3, -.32] },
            { at: [-.65, 0, .5], draw: phone, name: '// UPI QR', tag: [-.86, .26, .9] },
            { at: [.11, 0, .13], draw: terminal, name: '// TERMINAL', tag: [.3, 0, .4], below: true },
            { at: [.72, 0, -.67], draw: bank, name: '// BANK', tag: [.4, 0, -.4] }
          ],
          routes: [
            [[-.65, .5], [.11, .5], [.11, .4]],
            [[-.56, -.55], [-.56, .02], [-.08, .02]],
            [[.3, .13], [.72, .13], [.72, -.4]]
          ],
          shadows: [[-.92, -.2, -.78, -.32], [-.86, -.44, .12, .9]]
        },
        creator: { globe: true, things: [], routes: [], shadows: [] }
      };
      var scene = scenes[cv.getAttribute('data-scene')] || scenes.pay, things = scene.things, routes = scene.routes;
      var sums = routes.map(function (r) {
        var out = [0];
        for (var i = 1; i < r.length; i++) out.push(out[i - 1] + Math.abs(r[i][0] - r[i - 1][0]) + Math.abs(r[i][1] - r[i - 1][1]));
        return out;
      });
      function along(ri, dist) {
        var r = routes[ri], s = sums[ri], i = 1;
        while (i < s.length - 1 && s[i] < dist) i++;
        var f = (dist - s[i - 1]) / (s[i] - s[i - 1]);
        return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * f, .001, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * f];
      }
      function size() {
        var rect = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = rect.width; H = rect.height; R = Math.min(W * .27, H * .44); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function render(time) {
        if (scene.globe) return renderGlobe(time);
        var i, n = 5;
        yaw = state.yaw + (still ? 0 : Math.sin(time / 8000) * 4) + state.mx * 8 + state.scroll * 22;
        ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
        // Ground
        ctx.globalAlpha = .3;
        for (i = -n + 1; i < n; i++) { line([[i / n * 1.15, 0, -1.15], [i / n * 1.15, 0, 1.15]]); line([[-1.15, 0, i / n * 1.15], [1.15, 0, i / n * 1.15]]); }
        ctx.globalAlpha = .8;
        line([[-1.15, 0, -1.15], [1.15, 0, -1.15], [1.15, 0, 1.15], [-1.15, 0, 1.15], [-1.15, 0, -1.15]]);
        ctx.globalAlpha = 1;
        scene.shadows.forEach(function (s) { shadow(s[0], s[1], s[2], s[3]); });
        // Routes and payments
        routes.forEach(function (r) { line(r.map(function (p) { return [p[0], .001, p[1]]; }), ink, 1.5); });
        ctx.fillStyle = accent;
        routes.forEach(function (r, ri) {
          var total = sums[ri][sums[ri].length - 1];
          for (var j = 0; j < 2; j++) {
            var p = px(along(ri, ((still ? .5 : time / 1400) + j * total / 2 + ri * .37) % total));
            ctx.fillRect(p[0] - 4, p[1] - 4, 8, 8);
          }
        });
        // Things, the far ones first
        things.slice().sort(function (a, b) { return turn(a.at)[2] - turn(b.at)[2]; }).forEach(function (t) { t.draw(); });
        if (W > 560) {
          ctx.font = '500 11px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right'; ctx.fillStyle = ink;
          things.forEach(function (t) { var c = px(t.tag); ctx.textAlign = t.below ? 'center' : 'right'; ctx.fillText(t.name, c[0] - (t.below ? 0 : 12), c[1] + (t.below ? 18 : 4)); });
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
    gsap.from('.top .label, .lead, .actions, .shot, .story, .facts div', { opacity: 0, y: 14, duration: .6, ease: 'power2.out', stagger: .06, delay: .45 });
    if (art) {
      gsap.to(art.state, { open: 1, duration: 1.6, ease: 'power3.out', delay: .3 });
      gsap.to(art.state, { scroll: 1, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: true } });
    }
    gsap.utils.toArray('main h2, .role, .summary, .skills, .timeline li, .rows > li, .text, .links, .pages article, .photo').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 22, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    var line = document.querySelector('.timeline');
    if (line) {
      gsap.fromTo(line, { '--progress': 0 }, { '--progress': 1, ease: 'none',
        scrollTrigger: { trigger: line, start: 'top 80%', end: 'top 30%', scrub: true } });
    }
  }
})();
