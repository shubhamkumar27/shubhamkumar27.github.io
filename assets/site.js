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
      // Creator page: a world map on a globe. One plane flies from country to country, in the order of his first visits,
      // and the view follows it. The map comes from assets/data/world.json (Natural Earth, public domain).
      var stops = [
        ['India', 28.6, 77.2], ['Germany', 52.5, 13.4], ['Belgium', 50.85, 4.35], ['Poland', 52.2, 21], ['Austria', 48.2, 16.4],
        ['France', 48.85, 2.35], ['Slovenia', 46.05, 14.5], ['Denmark', 55.7, 12.6], ['Sweden', 59.3, 18.1], ['Hungary', 47.5, 19.05],
        ['Czechia', 50.1, 14.4], ['Netherlands', 52.4, 4.9], ['Greece', 38, 23.7], ['Spain', 40.4, -3.7], ['Croatia', 45.8, 16],
        ['Slovakia', 48.15, 17.1], ['Switzerland', 46.95, 7.45], ['Italy', 41.9, 12.5], ['Vatican City', 41.9, 12.4], ['Bulgaria', 42.7, 23.3],
        ['United Kingdom', 51.5, -.1]
      ];
      function unit(lat, lon) { var a = lat * D, o = lon * D; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; }
      function angle(u, v) { return Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))); }
      stops = stops.map(function (s) { return { name: s[0], v: unit(s[1], s[2]) }; });
      var legs = stops.map(function (s, i) {
        var to = stops[(i + 1) % stops.length], w = angle(s.v, to.v);
        return { from: i, to: (i + 1) % stops.length, w: w, time: 1700 + w * 5200 };
      });
      var PAUSE = 650, lap = legs.reduce(function (sum, l) { return sum + l.time + PAUSE; }, 0);
      var cam = { lat: 49, lon: 12, zoom: 1.55 }, G = 1, last = 0, world = null;
      // A point of the unit globe to the screen. The third value is the depth: above 0 is the side that faces the viewer.
      function gp(v) {
        var o = cam.lon * D, t = cam.lat * D, x = v[0] * Math.cos(o) - v[2] * Math.sin(o), z = v[0] * Math.sin(o) + v[2] * Math.cos(o);
        return [W / 2 + x * G, H / 2 - (v[1] * Math.cos(t) - z * Math.sin(t)) * G, v[1] * Math.sin(t) + z * Math.cos(t)];
      }
      // Draws only the part of a line that is on the side that faces the viewer.
      function front(vs) {
        var prev = null, p, i;
        for (i = 0; i < vs.length; i++) {
          p = gp(vs[i]);
          if (p[2] > .02 && prev) { ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); }
          prev = p[2] > .02 ? p : null;
        }
      }
      function arc(u, v, f) {
        var w = angle(u, v);
        if (w < .002) return u;
        var p = Math.sin((1 - f) * w) / Math.sin(w), q = Math.sin(f * w) / Math.sin(w), r = 1 + .1 * Math.sin(Math.PI * f) * Math.min(1, w);
        return [(u[0] * p + v[0] * q) * r, (u[1] * p + v[1] * q) * r, (u[2] * p + v[2] * q) * r];
      }
      function vectors(flat) { var out = [], i; for (i = 0; i < flat.length; i += 2) out.push(unit(flat[i + 1], flat[i])); return out; }
      if (window.fetch && cv.getAttribute('data-scene') === 'creator') {
        fetch('/assets/data/world.json').then(function (r) { return r.json(); }).then(function (data) {
          var visited = {};
          Object.keys(data.visited).forEach(function (name) { visited[name] = data.visited[name].map(vectors); });
          world = { lines: data.lines.map(vectors), visited: visited };
          if (still) render(0);
        }).catch(function () { /* the globe stays without the map */ });
      }
      var grid = [];
      (function () {
        var k, i, pts;
        for (k = -180; k < 180; k += 10) { pts = []; for (i = -80; i <= 80; i += 4) pts.push(unit(i, k)); grid.push(pts); }
        for (k = -80; k <= 80; k += 10) { pts = []; for (i = 0; i <= 360; i += 4) pts.push(unit(k, i)); grid.push(pts); }
      })();
      function renderGlobe(time) {
        var t = time % lap, n = 0, f, leg, i, pos, done, far, dt = Math.min(100, time - last), ease;
        last = time;
        while (t > legs[n].time + PAUSE) { t -= legs[n].time + PAUSE; n++; }
        leg = legs[n]; f = Math.min(1, t / leg.time); f = f * f * (3 - 2 * f);
        if (still) { n = legs.length - 1; leg = legs[n]; f = 0; }
        pos = arc(stops[leg.from].v, stops[leg.to].v, f);
        far = leg.w > .4;
        if (!still) {
          var len = Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]);
          ease = 1 - Math.exp(-dt / 700);
          cam.lat += (Math.asin(pos[1] / len) / D - cam.lat) * ease;
          cam.lon += (Math.atan2(pos[0], pos[2]) / D + state.mx * 5 - cam.lon) * ease;
          cam.zoom += ((far ? .8 : 1.55) - cam.zoom) * (1 - Math.exp(-dt / 900));
        }
        G = Math.min(W, H) * cam.zoom * (.85 + .15 * state.open);
        ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        // The map shows in a round window.
        var lens = Math.min(W, H) * .49;
        ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, lens, 0, Math.PI * 2); ctx.clip();
        globeParts(time, n, leg, f, pos);
        ctx.restore();
        ctx.beginPath(); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.globalAlpha = .8; ctx.arc(W / 2, H / 2, lens, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      }
      function globeParts(time, n, leg, f, pos) {
        var i, done;
        // Grid and the edge of the globe
        ctx.beginPath(); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.globalAlpha = .13; grid.forEach(front); ctx.stroke();
        ctx.beginPath(); ctx.globalAlpha = .6; ctx.arc(W / 2, H / 2, G, 0, Math.PI * 2); ctx.stroke();
        done = function (index) { return still || index <= leg.from || (index === leg.to && f >= 1); };
        if (world) {
          // The countries of his list. A country gets a stronger colour when the plane was there in this round.
          stops.forEach(function (s, index) {
            (world.visited[s.name] || []).forEach(function (ring) {
              var pts = ring.map(gp);
              if (pts.some(function (q) { return q[2] <= .02; })) return;
              ctx.beginPath(); pts.forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
              ctx.closePath(); ctx.fillStyle = accent; ctx.globalAlpha = done(index) ? .3 : .09; ctx.fill();
            });
          });
          ctx.beginPath(); ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.globalAlpha = .7; world.lines.forEach(front); ctx.stroke();
        }
        // The flights of this round, then the flight of this moment
        ctx.beginPath(); ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.globalAlpha = .28;
        legs.forEach(function (l, index) {
          if (!still && index >= n) return;
          var pts = []; for (i = 0; i <= 24; i++) pts.push(arc(stops[l.from].v, stops[l.to].v, i / 24)); front(pts);
        });
        ctx.stroke();
        if (!still) {
          var now = []; for (i = 0; i <= 32; i++) now.push(arc(stops[leg.from].v, stops[leg.to].v, f * i / 32));
          ctx.beginPath(); ctx.lineWidth = 1.75; ctx.globalAlpha = 1; front(now); ctx.stroke();
        }
        // The stops
        ctx.globalAlpha = 1;
        stops.forEach(function (s, index) {
          var q = gp(s.v);
          if (q[2] <= .02) return;
          ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, Math.PI * 2); ctx.fillStyle = done(index) ? ink : paper; ctx.fill();
          ctx.strokeStyle = ink; ctx.lineWidth = 1.25; ctx.stroke();
        });
        if (still) return;
        // The plane: a small triangle that points along the flight
        var a = gp(pos), b = gp(arc(stops[leg.from].v, stops[leg.to].v, Math.min(1, f + .02))), dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
        if (f >= 1) { b = gp(arc(stops[leg.from].v, stops[leg.to].v, .98)); dir = Math.atan2(a[1] - b[1], a[0] - b[0]); }
        ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(dir);
        ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, 6); ctx.lineTo(-3, 0); ctx.lineTo(-6, -6); ctx.closePath(); ctx.fillStyle = accent; ctx.fill();
        ctx.restore();
        // The name of the country where the plane goes
        var to = gp(stops[leg.to].v), text = '// ' + stops[leg.to].name.toUpperCase(), tw;
        ctx.font = '500 11px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        tw = ctx.measureText(text).width;
        ctx.fillStyle = paper; ctx.globalAlpha = .9; ctx.fillRect(to[0] + 9, to[1] - 21, tw + 10, 16);
        ctx.fillStyle = ink; ctx.globalAlpha = 1; ctx.fillText(text, to[0] + 14, to[1] - 13);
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
