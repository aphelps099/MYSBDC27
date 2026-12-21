/* Line patterns: six thin parallel lines that turn through 45 and 90 degree corners, drawn behind the
   cutout in a collage (colour block, then lines, then the person). Preview only, December 2026.

   Each pattern is one centre line on a 224 x 208 grid plus one corner radius. The six lines are that
   centre line offset by -15, -9, -3, 3, 9 and 15. Every corner is a true circular arc that shares its
   centre with its neighbours, so the spacing between lines never changes through a turn.

   Markup: <svg class="lp" data-lp="03"> is filled in here. An <svg class="lp"> that already holds its
   paths (as on the Advising page) is left as written, so the lines show with scripts off.

   Motion: the lines draw in together as the collage scrolls into view and stay drawn. With GSAP's
   ScrollTrigger on the page the drawing follows the scroll; otherwise it plays once when the collage
   is seen. Nothing moves when reduced motion is requested. */
(function (root) {
  'use strict';
  var VIEW = [224, 208];
  var OFFSETS = [-15, -9, -3, 3, 9, 15];
  var PATTERNS = {
    '01': { name: 'Long Sweep', r: 42, pts: [[52, 200], [52, 64], [222, 64]] },
    '02': { name: 'Soft Landing', r: 38, pts: [[75, -5], [75, 131], [224, 131]] },
    '03': { name: 'Springboard', r: 28, pts: [[0, 150], [63, 150], [145, 68], [222, 68]] },
    '04': { name: 'Ascent', r: 27, pts: [[43, 198], [43, 128], [108, 63], [222, 63]] },
    '05': { name: 'Soft Step', r: 30, pts: [[0, 153], [75, 153], [75, 70], [222, 70]] },
    '06': { name: 'Rounded Chevron', r: 33, pts: [[70, 194], [169, 95], [70, -4]] },
    '07': { name: 'Gateway', r: 35, pts: [[30, 198], [30, 45], [175, 45], [175, 198]] },
    '08': { name: 'Switchback', r: 33, pts: [[0, 55], [95, 55], [95, 149], [224, 149]] },
    '09': { name: 'Wide Return', r: 42, pts: [[224, 32], [60, 32], [60, 164], [224, 164]] },
    '10': { name: 'Rounded Peak', r: 27, pts: [[40, 198], [40, 107], [116, 31], [192, 107], [192, 198]] },
    '11': { name: 'Double Rise', r: 22, pts: [[0, 165], [53, 165], [53, 104], [126, 104], [126, 43], [224, 43]] },
    '12': { name: 'Continuum', r: 30, pts: [[0, 142], [55, 142], [111, 86], [166, 86], [222, 30]] }
  };

  function num(n) { return String(Math.round(n * 100) / 100); }

  /* One line: the centre line moved sideways by `offset`, with a tangent arc at every corner. */
  function linePath(pts, radius, offset) {
    var dirs = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], len = Math.hypot(dx, dy);
      dirs.push([dx / len, dy / len]);
    }
    function shifted(p, dir) { return [p[0] - dir[1] * offset, p[1] + dir[0] * offset]; }
    var start = shifted(pts[0], dirs[0]);
    var d = 'M' + num(start[0]) + ' ' + num(start[1]);
    for (var k = 1; k < pts.length - 1; k++) {
      var u = dirs[k - 1], v = dirs[k];
      var cross = u[0] * v[1] - u[1] * v[0];
      var turn = cross > 0 ? 1 : -1; // 1 turns clockwise on screen
      var angle = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
      var tangent = radius * Math.tan(angle / 2);
      var a = shifted([pts[k][0] - u[0] * tangent, pts[k][1] - u[1] * tangent], u);
      var b = shifted([pts[k][0] + v[0] * tangent, pts[k][1] + v[1] * tangent], v);
      var r = radius - turn * offset; // same centre for all six lines
      d += 'L' + num(a[0]) + ' ' + num(a[1]) + 'A' + num(r) + ' ' + num(r) + ' 0 0 ' + (turn > 0 ? 1 : 0) + ' ' + num(b[0]) + ' ' + num(b[1]);
    }
    var end = shifted(pts[pts.length - 1], dirs[dirs.length - 1]);
    return d + 'L' + num(end[0]) + ' ' + num(end[1]);
  }

  function paths(id) {
    var p = PATTERNS[id];
    if (!p) return '';
    return OFFSETS.map(function (o) { return '<path pathLength="1" d="' + linePath(p.pts, p.r, o) + '"/>'; }).join('');
  }

  /* The whole element, for writing into a page by hand or from a build step. */
  function markup(id, extraClass) {
    return '<svg class="lp' + (extraClass ? ' ' + extraClass : '') + '" data-lp="' + id + '" viewBox="0 0 ' + VIEW.join(' ') +
      '" aria-hidden="true" focusable="false">' + paths(id) + '</svg>';
  }

  var api = { patterns: PATTERNS, offsets: OFFSETS, paths: paths, markup: markup, linePath: linePath };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.sbdcLinePatterns = api;

  function fill(svg) {
    if (svg.querySelector('path')) return;
    svg.setAttribute('viewBox', '0 0 ' + VIEW.join(' '));
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = paths(svg.getAttribute('data-lp'));
  }

  var still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Draw one pattern in. `host` is the collage it sits in: its position decides the timing. */
  function animate(svg) {
    if (still || svg.dataset.lpBound) return;
    svg.dataset.lpBound = '1';
    var host = svg.closest('[data-lp-host]') || svg.parentElement;
    var lines = svg.querySelectorAll('path');
    var gsap = root.gsap, ST = root.ScrollTrigger;
    var box = host.getBoundingClientRect();
    if (box.top < root.innerHeight * 0.6 && box.bottom > 0 && !svg.hasAttribute('data-lp-always')) return; // already on screen: leave it drawn
    var mode = svg.getAttribute('data-lp-motion') || (gsap && ST ? 'scrub' : 'once');
    if (mode === 'scrub' && gsap && ST) {
      gsap.registerPlugin(ST);
      gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
      var most = 0;
      ST.create({
        trigger: host, start: 'top 88%', end: 'center 52%',
        onUpdate: function (self) {
          if (self.progress <= most) return; // once drawn, a line stays drawn
          most = self.progress;
          gsap.to(lines, { strokeDashoffset: 1 - most, duration: 0.35, ease: 'power1.out', overwrite: true });
        }
      });
      return;
    }
    if (!('IntersectionObserver' in root)) return;
    svg.classList.add('lp--wait');
    new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        svg.classList.add('lp--draw');
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.25 }).observe(host);
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('svg.lp'), function (svg) { fill(svg); animate(svg); });
  }
  api.start = start;
  api.fill = fill;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : this);
