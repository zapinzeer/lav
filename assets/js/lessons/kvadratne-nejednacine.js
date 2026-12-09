(function () {
'use strict';

var L = window.LAV;
var C = window.LAVC;
var COL = C.COL;
var TAU = Math.PI * 2;

function $(id) { return document.getElementById(id); }

var REL = { gt: '>', ge: '≥', lt: '<', le: '≤' };

function solve(a, b, c, rel) {
  var D = b * b - 4 * a * c;
  var wantPos = rel === 'gt' || rel === 'ge';
  var strict = rel === 'gt' || rel === 'lt';
  var same = (a > 0) === wantPos;
  var out = { D: D, roots: [], parts: [] };
  if (D > 1e-9) {
    var s = Math.sqrt(D);
    var x1 = (-b - s) / (2 * a), x2 = (-b + s) / (2 * a);
    if (x1 > x2) { var tmp = x1; x1 = x2; x2 = tmp; }
    out.roots = [x1, x2];
    if (same) out.parts = [{ lo: -Infinity, hi: x1, lc: false, hc: !strict }, { lo: x2, hi: Infinity, lc: !strict, hc: false }];
    else out.parts = [{ lo: x1, hi: x2, lc: !strict, hc: !strict }];
  } else if (D > -1e-9) {
    var x0 = -b / (2 * a);
    out.roots = [x0];
    if (same && !strict) out.parts = [{ lo: -Infinity, hi: Infinity }];
    else if (same) out.parts = [{ lo: -Infinity, hi: x0, lc: false, hc: false }, { lo: x0, hi: Infinity, lc: false, hc: false }];
    else if (!strict) out.parts = [{ lo: x0, hi: x0, lc: true, hc: true }];
  } else if (same) {
    out.parts = [{ lo: -Infinity, hi: Infinity }];
  }
  return out;
}

function num(x) {
  if (Math.abs(x - Math.round(x)) < 1e-9) return L.fmtNum(Math.round(x), 0).replace('-', '−');
  var d = Math.abs(x * 2 - Math.round(x * 2)) < 1e-9 ? 1 : 2;
  return L.fmtNum(x, d).replace('-', '−');
}

function setText(r) {
  var sep = L.tr('; ', ', ');
  var p = r.parts;
  if (!p.length) return '∅';
  if (p.length === 1 && p[0].lo === -Infinity && p[0].hi === Infinity) return 'ℝ';
  if (p.length === 2 && p[0].hi === p[1].lo && !p[0].hc && !p[1].lc) return 'ℝ \\ {' + num(p[0].hi) + '}';
  if (p.length === 1 && p[0].lo === p[0].hi) return '{' + num(p[0].lo) + '}';
  return p.map(function (q) {
    var lo = q.lo === -Infinity ? '−∞' : num(q.lo);
    var hi = q.hi === Infinity ? '+∞' : num(q.hi);
    return (q.lc ? '[' : '(') + lo + sep + hi + (q.hc ? ']' : ')');
  }).join(' ∪ ');
}

function poly(a, b, c) {
  function term(k, v, first) {
    if (Math.abs(k) < 1e-9) return '';
    var sg = k < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    var m = Math.abs(k);
    var co = (m === 1 && v) ? '' : L.fmtNum(m, m % 1 ? 1 : 0);
    return sg + co + v;
  }
  var s = term(a, 'x²', true);
  s += term(b, 'x', !s);
  s += term(c, '', !s);
  return s || '0';
}

function lab() {
  var fig = $('lab-qineq');
  if (!fig) return;
  var cv = fig.querySelector('canvas');
  var st = { a: 1, b: -2, c: -3, rel: 'gt' };
  ['a', 'b', 'c'].forEach(function (k) {
    $('q-' + k).addEventListener('input', function (e) {
      var v = parseFloat(e.target.value);
      if (k === 'a' && Math.abs(v) < 1e-9) v = e.target.dataset.last === '-0.5' ? 0.5 : -0.5;
      st[k] = v;
      e.target.value = v;
      e.target.dataset.last = String(v);
      out();
    });
  });
  C.toggle($('q-rel'), function (v) { st.rel = v; readout(); });
  fig.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = btn.getAttribute('data-preset').split(',');
      st.a = parseFloat(p[0]); st.b = parseFloat(p[1]); st.c = parseFloat(p[2]); st.rel = p[3];
      ['a', 'b', 'c'].forEach(function (k) { $('q-' + k).value = st[k]; });
      $('q-rel').querySelectorAll('button[data-v]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === st.rel ? 'true' : 'false'); });
      out();
    });
  });
  function out() {
    ['a', 'b', 'c'].forEach(function (k) { $('q-' + k + '-out').textContent = num(st[k]); });
    readout();
  }
  function readout() {
    var r = solve(st.a, st.b, st.c, st.rel);
    var roots = r.roots.length === 2 ? 'x₁ = ' + num(r.roots[0]) + ',  x₂ = ' + num(r.roots[1]) : r.roots.length === 1 ? 'x₁ = x₂ = ' + num(r.roots[0]) : L.tr('nema realnih nula', 'no real roots');
    $('q-calc').innerHTML = poly(st.a, st.b, st.c) + ' ' + REL[st.rel] + ' 0<br>D = b² − 4ac = ' + num(r.D) + '<br>' + roots;
    $('q-result').textContent = 'x ∈ ' + setText(r);
    var note;
    var up = st.a > 0;
    if (r.D > 1e-9) note = up ? L.tr('a > 0: parabola je otvorena nagore, pa je pozitivna van nula, a negativna između njih.', 'a > 0: the parabola opens upwards, so it is positive outside the roots and negative between them.') : L.tr('a < 0: parabola je otvorena nadole, pa je pozitivna između nula, a negativna van njih.', 'a < 0: the parabola opens downwards, so it is positive between the roots and negative outside them.');
    else if (r.D > -1e-9) note = L.tr('D = 0: parabola samo dodiruje x-osu. Svuda osim u toj tački ima znak broja a.', 'D = 0: the parabola only touches the x-axis. Everywhere except at that point it has the sign of a.');
    else note = L.tr('D < 0: parabola ne seče x-osu, pa za svako x ima isti znak kao a.', 'D < 0: the parabola does not cross the x-axis, so for every x it has the same sign as a.');
    $('q-note').textContent = note;
  }
  L.onLang(out);
  out();
  var LW = 400, LH = 300, XR = 7, YR = 7;
  C.scene(fig, function (c, s) {
    c.save();
    C.fit(c, s, LW, LH);
    var ox = LW / 2, oy = LH / 2 + 30, ux = (LW - 24) / (2 * XR), uy = ux * 0.9;
    function X(x) { return ox + x * ux; }
    function Y(y) { return oy - y * uy; }
    function f(x) { return st.a * x * x + st.b * x + st.c; }
    c.beginPath(); c.rect(0, 0, LW, LH); c.clip();
    c.strokeStyle = 'rgba(201,214,226,.1)';
    c.lineWidth = 1;
    for (var i = -XR; i <= XR; i++) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), LH); c.stroke(); }
    for (var j = -12; j <= 12; j++) { c.beginPath(); c.moveTo(0, Y(j)); c.lineTo(LW, Y(j)); c.stroke(); }
    c.strokeStyle = 'rgba(201,214,226,.55)';
    c.beginPath(); c.moveTo(0, oy); c.lineTo(LW, oy); c.moveTo(ox, 0); c.lineTo(ox, LH); c.stroke();
    for (var k = -XR + 1; k < XR; k++) if (k && k % 2 === 0) C.label(c, String(k).replace('-', '−'), X(k), oy + 13, 'rgba(201,214,226,.6)', 'center', 10);
    C.label(c, 'x', LW - 8, oy - 8, 'rgba(201,214,226,.8)', 'right', 12);
    C.label(c, 'y', ox + 8, 10, 'rgba(201,214,226,.8)', 'left', 12);
    var r = solve(st.a, st.b, st.c, st.rel);
    var wantPos = st.rel === 'gt' || st.rel === 'ge';
    var step = 0.05, x;
    c.fillStyle = 'rgba(111,207,151,.18)';
    for (x = -XR; x < XR; x += step) {
      var y0 = f(x), y1 = f(x + step);
      if ((wantPos && y0 > 0 && y1 > 0) || (!wantPos && y0 < 0 && y1 < 0)) {
        c.beginPath(); c.moveTo(X(x), oy); c.lineTo(X(x), Y(y0)); c.lineTo(X(x + step), Y(y1)); c.lineTo(X(x + step), oy); c.closePath(); c.fill();
      }
    }
    c.lineWidth = 2.6;
    c.beginPath();
    for (x = -XR; x <= XR + 1e-9; x += step) {
      var y = Math.max(-40, Math.min(40, f(x)));
      if (x === -XR) c.moveTo(X(x), Y(y));
      else c.lineTo(X(x), Y(y));
    }
    c.strokeStyle = COL.a;
    c.stroke();
    c.lineWidth = 5;
    c.strokeStyle = COL.c;
    c.lineCap = 'round';
    r.parts.forEach(function (q) {
      var lo = Math.max(-XR - 1, q.lo), hi = Math.min(XR + 1, q.hi);
      c.beginPath(); c.moveTo(X(lo), oy); c.lineTo(X(hi), oy); c.stroke();
    });
    c.lineCap = 'butt';
    r.roots.forEach(function (x0) {
      var inSet = r.parts.some(function (q) { return (q.lo === x0 && q.lc) || (q.hi === x0 && q.hc) || (q.lo < x0 && q.hi > x0); });
      c.beginPath(); c.arc(X(x0), oy, 5.5, 0, TAU);
      if (inSet) { c.fillStyle = COL.c; c.fill(); }
      else { c.fillStyle = C.css('--stage') || '#0f1720'; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.c; c.stroke(); }
    });
    var vx = -st.b / (2 * st.a), vy = f(vx);
    if (Math.abs(vx) < XR && Math.abs(vy) < 12) {
      c.fillStyle = COL.f;
      c.beginPath(); c.arc(X(vx), Y(vy), 3.5, 0, TAU); c.fill();
      C.label(c, 'T', X(vx) + 8, Y(vy) + (st.a > 0 ? 12 : -8), COL.f, 'left', 11);
    }
    c.restore();
  });
}

lab();
})();
