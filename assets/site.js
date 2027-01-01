(function () {
  'use strict';
  // No motion when the visitor asks for less motion. "?motion=off" does the same for a check by hand.
  // Creator page: 0 is day, 1 is night. The scroll sets it (sunset scroll).
  var sky = { night: 0, flip: 0 };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]motion=off/.test(window.location.search);

  // 1. Creator page: write the numbers of data/stats.json into the page. The HTML has the same numbers already.
  var pages = document.querySelectorAll('[data-page]');
  if (pages.length && window.fetch) {
    fetch('/data/stats.json', { cache: 'no-cache' })  /* asks the server each time, so a new number shows at once */.then(function (r) { return r.json(); }).then(function (data) {
      // 1662218 becomes 1.66M, 19946 becomes 19,946
      var fmt = function (n) {
        if (typeof n !== 'number') return null;
        if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
        if (n >= 1e5) return Math.round(n / 1e3) + 'K';
        return n.toLocaleString('en-GB');
      };
      pages.forEach(function (card) {
        var d = data[card.getAttribute('data-page')] || {};
        var values = { followers: fmt(d.followers), reach_30d: fmt(d.reach_30d) };
        Object.keys(values).forEach(function (key) {
          var el = card.querySelector('[data-stat="' + key + '"]');
          if (el && values[key]) el.textContent = values[key];
        });
      });
      // The date line: "2027-01-02" becomes "2 January 2027". A daily job on the server writes data/stats.json.
      var when = document.querySelector('.as-of time'), day = /^(\d{4})-(\d\d)-(\d\d)$/.exec(data.as_of || '');
      if (when && day) {
        when.setAttribute('datetime', data.as_of);
        when.textContent = +day[3] + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][day[2] - 1] + ' ' + day[1];
      }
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
  if (cv && cv.getContext && cv.getAttribute('data-scene') !== 'creator') {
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

  // 3b. Creator page: a globe that turns to each country of his list, one by one, and lights it.
  //     d3-geo draws the map. The map data is Natural Earth (assets/data/world.json).
  (function () {
    var gc = document.querySelector('canvas[data-scene="creator"]');
    if (!gc || !gc.getContext || !window.d3 || !d3.geoOrthographic || !window.fetch) return;
    var ctx = gc.getContext('2d'), css = getComputedStyle(document.documentElement);
    var day = { accent: css.getPropertyValue('--accent').trim(), ink: css.getPropertyValue('--coal').trim(), paper: css.getPropertyValue('--paper').trim() };
    var accent = day.accent, ink = day.ink, paper = day.paper;
    // A mix of two colours of the design system
    var blend = function (a, b, t) {
      var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = function (s) { return Math.round((x >> s & 255) + ((y >> s & 255) - (x >> s & 255)) * t); };
      return '#' + (16777216 + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
    };
    var stars = []; for (var si = 0; si < 70; si++) stars.push([Math.random(), Math.random(), .6 + Math.random() * 1.2]);
    // In the order of his first visits. The point is the capital.
    var stops = [
      ['India', 28.6, 77.2, 'in'], ['Germany', 52.5, 13.4, 'de'], ['Belgium', 50.85, 4.35, 'be'], ['Poland', 52.2, 21, 'pl'],
      ['Austria', 48.2, 16.4, 'at'], ['France', 48.85, 2.35, 'fr'], ['Slovenia', 46.05, 14.5, 'si'], ['Denmark', 55.7, 12.6, 'dk'],
      ['Sweden', 59.3, 18.1, 'se'], ['Hungary', 47.5, 19.05, 'hu'], ['Czechia', 50.1, 14.4, 'cz'], ['Netherlands', 52.4, 4.9, 'nl'],
      ['Greece', 38, 23.7, 'gr'], ['Spain', 40.4, -3.7, 'es'], ['Croatia', 45.8, 16, 'hr'], ['Slovakia', 48.15, 17.1, 'sk'],
      ['Switzerland', 46.95, 7.45, 'ch'], ['Italy', 41.9, 12.5, 'it'], ['Vatican City', 41.9, 12.45, 'va'], ['Bulgaria', 42.7, 23.3, 'bg'],
      ['United Kingdom', 51.5, -.1, 'gb']
    ];
    var W = 0, H = 0, R = 0, world = null, flipSoft = 0, MOVE = 1500, HOLD = 2100;
    // A colour of the design system with an alpha value, for the canvas
    var tone = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
    // The globe leans to the pointer, and a scroll turns it and makes it smaller.
    var aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 }, away = 0;
    var proj = d3.geoOrthographic().clipAngle(90).precision(0)  /* no resampling: the map lines have enough points, and a frame costs much less */, path = d3.geoPath(proj, ctx), lines = d3.geoGraticule10();
    var target = function (i) { return [-stops[i][2], -stops[i][1] * .7]; };
    var step = 0, t0 = null, from = target(0), rot = target(0), glow = 1;
    var nameEl = document.getElementById('stamp-name'), numEl = document.getElementById('stamp-n'), card = document.querySelector('.stamp');
    function size() {
      var rect = gc.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = rect.width; H = rect.height; R = Math.min(W, H) * .48; gc.width = W * dpr; gc.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function label() {
      if (!nameEl) return;
      nameEl.textContent = stops[step][0]; numEl.textContent = (step < 9 ? '0' : '') + (step + 1);
      if (card) { card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
    }
    function fill(shape, color, alpha) { ctx.beginPath(); path(shape); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; }
    function draw(time) {
      var shade, i, p;
      proj.translate([W / 2, H / 2]).scale(R * (1 - .2 * away)).rotate([rot[0] + lean.x * 14 + away * 50, rot[1] - lean.y * 10]);
      var night = sky.night, rr = R * (1 - .2 * away);
      flipSoft += (sky.flip - flipSoft) * .22; // the lines of the globe change colour softly, with the text
      ink = blend(day.ink, day.paper, flipSoft); paper = blend(day.paper, day.ink, night); accent = blend(day.accent, day.paper, flipSoft * .5);
      ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
      if (night > .05) { // stars come out around the globe
        ctx.fillStyle = ink;
        for (i = 0; i < stars.length; i++) {
          var sx = stars[i][0] * W, sy = stars[i][1] * H;
          if (Math.pow(sx - W / 2, 2) + Math.pow(sy - H / 2, 2) < rr * rr * 1.1) continue;
          ctx.globalAlpha = night * (.35 + .5 * Math.abs(Math.sin(time / 900 + i)));
          ctx.beginPath(); ctx.arc(sx, sy, stars[i][2], 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      fill({ type: 'Sphere' }, paper, night);
      fill({ type: 'Sphere' }, accent, .04 + night * .1);
      ctx.beginPath(); path(lines); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.globalAlpha = .13; ctx.stroke(); ctx.globalAlpha = 1;
      if (world) {
        fill(world.land, accent, .13);
        ctx.beginPath(); path(world.borders); ctx.strokeStyle = accent; ctx.lineWidth = .75; ctx.globalAlpha = .5; ctx.stroke(); ctx.globalAlpha = 1;
        for (i = 0; i < stops.length; i++) {
          if (!world.shapes[stops[i][0]]) continue;
          if (still || i < step) fill(world.shapes[stops[i][0]], accent, .5);
          else if (i === step) { fill(world.shapes[stops[i][0]], accent, .5 * glow); fill(world.shapes[stops[i][0]], ink, .45 * glow); }
        }
      }
      // A soft shade at the edge makes the round form
      var r = R * (1 - .2 * away);
      shade = ctx.createRadialGradient(W / 2 - r * .25, H / 2 - r * .3, r * .35, W / 2, H / 2, r);
      shade.addColorStop(0, tone(ink, 0)); shade.addColorStop(1, tone(ink, .14));
      ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.fillStyle = shade; ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.globalAlpha = .8; ctx.stroke(); ctx.globalAlpha = 1;
      if (still) return;
      // The point of the country, with a ring that grows
      p = proj([stops[step][2], stops[step][1]]);
      if (p && glow > 0) {
        var pulse = (time % 1400) / 1400;
        ctx.beginPath(); ctx.arc(p[0], p[1], 4 + pulse * 14, 0, Math.PI * 2); ctx.strokeStyle = ink; ctx.lineWidth = 1.25; ctx.globalAlpha = (1 - pulse) * glow; ctx.stroke();
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.globalAlpha = glow; ctx.fillStyle = paper; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    function frame(time) {
      if (t0 === null) { t0 = time - MOVE; label(); }
      var t = time - t0, f, to;
      if (t > MOVE + HOLD) { from = rot; step = (step + 1) % stops.length; t0 = time; t = 0; label(); }
      to = target(step); f = Math.min(1, t / MOVE); f = f * f * (3 - 2 * f);
      // The globe turns to the country, then it moves on slowly while the country is lit.
      rot = [from[0] + (to[0] - from[0]) * f - Math.max(0, t - MOVE) * .0012, from[1] + (to[1] - from[1]) * f];
      glow = Math.max(0, Math.min(1, (t - MOVE * .65) / 450));
      lean.x += (aim.x - lean.x) * .12; lean.y += (aim.y - lean.y) * .12;
      away = Math.max(0, Math.min(1, window.scrollY / (window.innerHeight * .8)));
      draw(time);
    }
    size();
    if (still) { rot = [-32, -30]; draw(0); }
    window.addEventListener('resize', function () { size(); if (still) draw(0); });
    fetch('/assets/data/world.json').then(function (r) { return r.json(); }).then(function (data) {
      var shapes = {};
      Object.keys(data.visited).forEach(function (name) { shapes[name] = { type: 'MultiPolygon', coordinates: data.visited[name] }; });
      world = { land: { type: 'MultiPolygon', coordinates: data.land }, borders: { type: 'MultiLineString', coordinates: data.borders }, shapes: shapes };
      if (still) draw(0);
    }).catch(function () { /* the globe stays without the map */ });
    if (still) return;
    var seen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(gc);
    window.addEventListener('pointermove', function (e) { aim.x = e.clientX / window.innerWidth - .5; aim.y = e.clientY / window.innerHeight - .5; });
    // The globe is the costly part of the page. It draws about 30 times a second, so the scroll and the sunset keep the full frame rate.
    var lastDraw = 0;
    (function loop(time) { if (seen && !document.hidden && time - lastDraw > 30) { lastDraw = time; frame(time); } requestAnimationFrame(loop); })(performance.now());
  })();

  // 3c. Link states. The link of the section in view is marked, and a link shows for a moment that the click worked.
  var marks = {};
  Array.prototype.forEach.call(document.querySelectorAll('nav a[href^="#"]'), function (a) { marks[a.getAttribute('href').slice(1)] = a; });
  if (window.IntersectionObserver) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (marks[e.target.id]) marks[e.target.id].classList.toggle('here', e.isIntersecting); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(marks).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    a.classList.add('went');
    setTimeout(function () { a.classList.remove('went'); }, 1600);
  });

  // 3b. Photo viewer: a click on a photo opens it in a frame with the place and the date.
  var viewer, smooth; // smooth = the smooth scroll of section 4, when it runs
  function openPhoto(img) {
    if (!viewer) {
      viewer = document.createElement('dialog');
      viewer.className = 'viewer';
      viewer.innerHTML = '<figure class="viewer-in"><img alt=""><figcaption><span class="viewer-place"></span><span class="label"></span></figcaption></figure>' +
        '<button class="viewer-x label" type="button">Close</button>';
      document.body.appendChild(viewer);
      // A click outside the frame closes the viewer. The Escape key closes it too (the browser does that).
      viewer.addEventListener('click', function (e) { if (!e.target.closest('.viewer-in')) viewer.close(); });
      viewer.addEventListener('close', function () { if (smooth) smooth.start(); });
    }
    var big = viewer.querySelector('img');
    big.src = img.currentSrc || img.src; big.alt = img.alt;
    big.width = img.naturalWidth; big.height = img.naturalHeight;
    viewer.querySelector('.viewer-place').textContent = img.getAttribute('data-place');
    viewer.querySelector('.label').textContent = img.getAttribute('data-date') || '';
    if (smooth) smooth.stop();
    viewer.showModal();
  }
  if (window.HTMLDialogElement) {
    document.addEventListener('click', function (e) {
      var img = e.target.closest && e.target.closest('img[data-place]');
      if (img) { e.preventDefault(); openPhoto(img); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('img[data-place]')) { e.preventDefault(); openPhoto(e.target); }
    });
  }

  if (still) return; // the page is complete without motion

  // The name of the home page forms from dots on wide screens with a pointer. The code loads after the page.
  var dots = !!document.querySelector('.top.home h1') && window.matchMedia('(min-width: 860px) and (hover: hover) and (pointer: fine)').matches;
  if (dots) {
    var root = document.documentElement, unhide = function () { root.classList.remove('dots-wait'); };
    root.classList.add('dots-wait');
    var late = setTimeout(unhide, 4000);
    window.__dotsStarted = function () { clearTimeout(late); };
    var loadDots = function () { var s = document.createElement('script'); s.src = '/assets/particles.js'; s.onerror = unhide; document.head.appendChild(s); };
    if (document.readyState === 'complete') loadDots(); else window.addEventListener('load', loadDots);
  }

  if (art) {
    var seen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
    (function loop(t) { if (seen && !document.hidden) art.render(t); requestAnimationFrame(loop); })(0);
    window.addEventListener('pointermove', function (e) { art.state.mx = e.clientX / window.innerWidth - .5; });
  }

  // 4. Smooth scroll
  if (window.Lenis) {
    var lenis = new Lenis({ autoRaf: true, anchors: true });
    smooth = lenis;
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  }

  // 5. Reveals and the line of the path
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (!dots) gsap.from('h1 i', { yPercent: 105, duration: 1, ease: 'power4.out', stagger: .12 });
    gsap.from('.top .label, .lead, .actions, .shot, .story, .facts div', { opacity: 0, y: 14, duration: .6, ease: 'power2.out', stagger: .06, delay: .45 });
    if (art) {
      gsap.to(art.state, { open: 1, duration: 1.6, ease: 'power3.out', delay: .3 });
      gsap.to(art.state, { scroll: 1, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: true } });
    }
    gsap.utils.toArray('main h2, .role, .summary, .skills, .timeline li, .rows > li, .text, .links, .pages article').forEach(function (el) {
      gsap.from(el, { opacity: 0, y: 22, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // 6. Photo stage. Each row moves sideways without a stop. A scroll pushes the rows, and the cutout moves less than the rows.
    var stage = document.querySelector('.stage');
    if (stage) {
      var loops = gsap.utils.toArray('[data-loop]').map(function (el) {
        var track = el.firstElementChild, set = Array.prototype.slice.call(track.children);
        var gap = parseFloat(getComputedStyle(track).columnGap) || 0, width = track.scrollWidth + gap, n = 0;
        // Copies fill the row, so the loop has no visible end.
        while (track.scrollWidth < window.innerWidth * 1.3 + width && n++ < 8) set.forEach(function (item) {
          var copy = item.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); if (copy.tagName === 'A') copy.tabIndex = -1; var pic = copy.querySelector('img[tabindex]'); if (pic) pic.tabIndex = -1; track.appendChild(copy);
        });
        return { track: track, width: width, dir: +el.getAttribute('data-loop'), x: 0, hold: 1 };
      });
      var lastY = window.scrollY, lastT = performance.now(), onStage = false;
      new IntersectionObserver(function (e) { onStage = e[0].isIntersecting; }).observe(stage);
      gsap.ticker.add(function () {
        var now = performance.now(), dt = Math.min(50, now - lastT), dy = window.scrollY - lastY;
        lastT = now; lastY = window.scrollY;
        if (!onStage) return;
        loops.forEach(function (l, i) {
          l.x += l.dir * (dt * (.05 + i * .012) * l.hold + dy * .55);
          l.x = ((l.x % l.width) - l.width) % l.width; // stays between -width and 0
          l.track.style.transform = 'translate3d(' + l.x + 'px,0,0)';
        });
      });
      // A row slows down while the pointer is on it.
      loops.forEach(function (l) {
        l.track.addEventListener('pointerenter', function () { gsap.to(l, { hold: .12, duration: .4 }); });
        l.track.addEventListener('pointerleave', function () { gsap.to(l, { hold: 1, duration: .8 }); });
      });
      var cut = document.querySelector('.cutout');
      if (cut) {
        gsap.fromTo(cut, { yPercent: 22 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'center center', scrub: .5 } });
        if (hover) {
          var cx = gsap.quickTo(cut, 'x', { duration: .9, ease: 'power3.out' });
          stage.addEventListener('pointermove', function (e) { cx((e.clientX / window.innerWidth - .5) * -46); });
        }
      }
      var cards = gsap.utils.toArray('.print-in');
      // The print under the pointer comes up and turns to the pointer.
      if (hover) cards.forEach(function (el) {
        gsap.set(el, { transformPerspective: 700 });
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          gsap.to(el, { rotationY: ((e.clientX - r.left) / r.width - .5) * 24, rotationX: ((e.clientY - r.top) / r.height - .5) * -20, scale: 1.08, duration: .35, ease: 'power2.out' });
        });
        el.addEventListener('pointerleave', function () { gsap.to(el, { rotationY: 0, rotationX: 0, scale: 1, duration: .7, ease: 'elastic.out(1, .55)' }); });
      });
    }

    // 7. Portrait: it opens like a shutter, then it turns to the pointer. The green frame moves the other way.
    var portrait = document.querySelector('.portrait'), rim = document.querySelector('.shot-frame');
    if (portrait && rim) {
      gsap.from(portrait, { yPercent: 12, opacity: 0, duration: 1, ease: 'power4.out', delay: .55 }); // transform and opacity only
      gsap.from(rim, { x: 0, y: 0, opacity: 0, duration: .8, ease: 'back.out(2.5)', delay: 1.2 });
      if (hover) {
        gsap.set(portrait, { transformPerspective: 600 });
        var ry = gsap.quickTo(portrait, 'rotationY', { duration: .6, ease: 'power3.out' }), rx = gsap.quickTo(portrait, 'rotationX', { duration: .6, ease: 'power3.out' });
        var fx = gsap.quickTo(rim, 'x', { duration: .9, ease: 'power3.out' }), fy = gsap.quickTo(rim, 'y', { duration: .9, ease: 'power3.out' });
        window.addEventListener('pointermove', function (e) {
          var px = e.clientX / window.innerWidth - .5, py = e.clientY / window.innerHeight - .5;
          ry(px * 22); rx(py * -16); fx(8 - px * 22); fy(8 - py * 22);
        });
      }
    }

    // 8. Sunset scroll on the creator page: the top part goes from day to night during the scroll.
    var skyEl = document.querySelector('.sky'), bar = document.querySelector('.bar');
    if (skyEl) {
      // The first scroll starts the sunset. It then runs by itself in 2 s, so the visitor sees the complete night
      // while the top part is still in view. Back at the top of the page, the day comes back.
      // The styles make the change (class "night"). The tween below only feeds the colours of the globe canvas and
      // sets the class "flip" at the middle: dark text on the bright dusk, light text on the dark one.
      gsap.to(sky, { night: 1, duration: 2, ease: 'sine.inOut', onUpdate: function () {
          var flip = sky.night > .5 ? 1 : 0;
          if (flip !== sky.flip) { sky.flip = flip; skyEl.classList.toggle('flip', !!flip); }
        },
        scrollTrigger: { start: 24, end: 'max',
          onEnter: function (self) { skyEl.classList.remove('day'); skyEl.classList.add('night'); self.animation.play(); },
          onLeaveBack: function (self) { skyEl.classList.remove('night'); skyEl.classList.add('day'); self.animation.reverse(); } } });
    }

    // 9. The route: one line goes through "My path", and each station lights up when the line is there.
    var line = document.querySelector('.timeline');
    if (line) {
      var stops = gsap.utils.toArray('.timeline li'), down = function () { return getComputedStyle(line).display !== 'grid'; };
      line.classList.add('route');
      gsap.fromTo(line, { '--progress': 0 }, { '--progress': 1, ease: 'none',
        scrollTrigger: { trigger: line, start: 'top 82%', end: function () { return down() ? 'bottom 60%' : 'top 25%'; }, scrub: true, invalidateOnRefresh: true,
          onUpdate: function (self) {
            var vertical = down();
            stops.forEach(function (li, i) {
              var at = vertical ? li.offsetTop / line.offsetHeight : i / stops.length;
              li.classList.toggle('lit', self.progress >= at + .02 || self.progress > .99);
            });
          } } });
    }
  }
})();
