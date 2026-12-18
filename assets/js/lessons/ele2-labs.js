(function () {
'use strict';

var L = window.LAV;
var C = window.LAVC;
var COL = C.COL;
var TAU = Math.PI * 2;
var BG = 'rgba(15,22,30,.95)';
var WIRE = 'rgba(201,214,226,.75)';

function $(id) { return document.getElementById(id); }
function mA(x) { var a = Math.abs(x); return a < 1e-3 ? L.fmtNum(x * 1e6, 1) + ' μA' : a < 1 ? L.fmtNum(x * 1e3, 2) + ' mA' : L.fmtNum(x, 2) + ' A'; }
function volt(x) { return L.fmtNum(x, 2) + ' V'; }
function deg(x) { return L.fmtNum(x, 0) + ' °C'; }

function prep(cv) {
  var w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return null;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  var c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c: c, s: { w: w, h: h } };
}

function stab(id) {
  var fig = $(id), cvs = fig.querySelectorAll('canvas');
  var UCC = 12, RC = 2200;
  var CIRC = {
    fix: { uth: 12, rth: 820e3, re: 0 },
    div: { uth: 12 * 12 / 51, rth: 39e3 * 12e3 / 51e3, re: 1000 }
  };
  var st = { circ: 'fix', t: 25, beta: 150 };
  var plot = new C.Plot(cvs[0], { x: [0, 12], y: [0, 6], xt: 6, yt: 6, xl: 'U_CE (V)', yl: 'I_C (mA)', pad: { l: 44, r: 14, t: 20, b: 34 }, xf: function (v) { return L.fmtNum(v, 0); }, yf: function (v) { return L.fmtNum(v, 0); } });
  var tplot = new C.Plot(cvs[1], { x: [-20, 100], y: [0, 6], xt: 6, yt: 3, xl: 'T (°C)', yl: 'I_C (mA)', pad: { l: 44, r: 14, t: 20, b: 34 }, xf: function (v) { return L.fmtNum(v, 0); }, yf: function (v) { return L.fmtNum(v, 0); } });

  function q(key, t, b0) {
    var k = CIRC[key];
    var beta = b0 * (1 + 0.008 * (t - 25));
    var ube = 0.7 - 0.0022 * (t - 25);
    var icbo = 10e-9 * Math.pow(2, (t - 25) / 10);
    var ic = (beta * (k.uth - ube) + (beta + 1) * (k.rth + k.re) * icbo) / (k.rth + (beta + 1) * k.re);
    var icsat = (UCC - 0.2) / (RC + k.re);
    var sat = ic >= icsat;
    if (sat) ic = icsat;
    return { ic: ic, uce: UCC - ic * (RC + k.re), beta: beta, ube: ube, icbo: icbo, sat: sat, ib: ic / beta };
  }
  var res, ref;
  function readout() {
    res = q(st.circ, st.t, st.beta);
    ref = q(st.circ, 25, 150);
    var d = (res.ic - ref.ic) / ref.ic * 100;
    $(id + '-calc').textContent = 'β = ' + L.fmtNum(res.beta, 0) + ' · U_BE = ' + L.fmtNum(res.ube, 3) + ' V · I_CBO = ' + L.fmtNum(res.icbo * 1e9, 0) + ' nA' + ' · I_C = ' + mA(res.ic) + ' · U_CE = ' + volt(res.uce);
    $(id + '-result').textContent = L.tr('Promena I_C u odnosu na 25 °C i β = 150: ', 'Change in I_C compared with 25 °C and β = 150: ') + (d >= 0 ? '+' : '−') + L.fmtNum(Math.abs(d), 0) + ' %';
    $(id + '-note').textContent = res.sat
      ? L.tr('Tranzistor je otišao u zasićenje: U_CE je pao na oko 0,2 V i pojačavač više ne radi.', 'The transistor has gone into saturation: U_CE has dropped to about 0.2 V and the amplifier no longer works.')
      : st.circ === 'fix'
        ? L.tr('Fiksna polarizacija: I_B je stalna, pa I_C = β·I_B prati svaku promenu β i temperature.', 'Fixed bias: I_B is constant, so I_C = β·I_B follows every change of β and temperature.')
        : L.tr('Razdelnik i R_E: napon na emitoru drži I_C ≈ (U_TH − U_BE)/R_E, skoro nezavisno od β.', 'Divider and R_E: the emitter voltage holds I_C ≈ (U_TH − U_BE)/R_E, almost independent of β.');
  }
  C.toggle($(id + '-circ'), function (v) { st.circ = v; readout(); });
  L.range(id + '-t', { obj: st, key: 't', fmt: deg, on: readout });
  L.range(id + '-beta', { obj: st, key: 'beta', fmt: function (v) { return L.fmtNum(v, 0); }, on: readout });
  L.onLang(readout);

  function draw() {
    var k = CIRC[st.circ], rt = RC + k.re;
    if (plot.begin()) {
      [0.5, 1, 1.5, 2].forEach(function (m) {
        var ib = res.ib * m, on = m === 1;
        plot.line(function (u) { return res.beta * ib * (1 - Math.exp(-u / 0.12)) * (1 + u / 250) * 1e3; }, on ? COL.b : 'rgba(255,180,104,.3)', on ? 2.4 : 1.2);
      });
      plot.line(function (u) { return (UCC - u) / rt * 1e3; }, COL.f, 2, { dash: [6, 4] });
      plot.dot(ref.uce, ref.ic * 1e3, 'rgba(238,243,247,.45)', 5);
      plot.text('Q₂₅', ref.uce, ref.ic * 1e3, 'rgba(238,243,247,.6)', 'right', -8, -10);
      plot.dot(res.uce, res.ic * 1e3, res.sat ? COL.d : COL.w, 6);
      plot.text('Q', res.uce, res.ic * 1e3, res.sat ? COL.d : COL.w, 'left', 9, -10);
    }
    if (tplot.begin()) {
      tplot.line(function (t) { return q('fix', t, st.beta).ic * 1e3; }, st.circ === 'fix' ? COL.d : 'rgba(242,139,130,.45)', st.circ === 'fix' ? 2.6 : 1.6);
      tplot.line(function (t) { return q('div', t, st.beta).ic * 1e3; }, st.circ === 'div' ? COL.c : 'rgba(111,207,151,.45)', st.circ === 'div' ? 2.6 : 1.6);
      tplot.vline(st.t, 'rgba(245,200,76,.7)', 1.2, [3, 4]);
      tplot.dot(st.t, res.ic * 1e3, COL.w, 5);
      tplot.text(L.tr('fiksna', 'fixed'), -18, Math.min(q('fix', -18, st.beta).ic * 1e3, 5.6), COL.d, 'left', 0, -10);
      tplot.text(L.tr('razdelnik + R_E', 'divider + R_E'), 98, q('div', 98, st.beta).ic * 1e3, COL.c, 'right', 0, -10);
    }
  }
  L.loop(fig, draw);
  readout();
}

function soa(id) {
  var fig = $(id), cv = fig.querySelector('canvas');
  var ICM = 3, UCEO = 60, P25 = 40, TJ = 150;
  var st = { u: 20, i: 1, tc: 25 };
  var plot = new C.Plot(cv, { x: [0, 70], y: [0, 4], xt: 7, yt: 4, xl: 'U_CE (V)', yl: 'I_C (A)', pad: { l: 40, r: 14, t: 20, b: 34 }, xf: function (v) { return L.fmtNum(v, 0); }, yf: function (v) { return L.fmtNum(v, 0); } });
  var res;
  function ptot() { return st.tc <= 25 ? P25 : Math.max(0, P25 * (TJ - st.tc) / (TJ - 25)); }
  function readout() {
    var pm = ptot(), p = st.u * st.i, bad = [];
    if (st.i > ICM) bad.push(L.tr('struja veća od I_Cmax = 3 A', 'current above I_Cmax = 3 A'));
    if (st.u > UCEO) bad.push(L.tr('napon veći od U_CEO = 60 V', 'voltage above U_CEO = 60 V'));
    if (p > pm) bad.push(L.tr('snaga veća od P_tot = ' + L.fmtNum(pm, 1) + ' W', 'power above P_tot = ' + L.fmtNum(pm, 1) + ' W'));
    res = { pm: pm, p: p, ok: !bad.length };
    $(id + '-calc').textContent = 'P = U_CE · I_C = ' + L.fmtNum(st.u, 0) + ' V · ' + L.fmtNum(st.i, 2) + ' A = ' + L.fmtNum(p, 1) + ' W · P_tot(' + deg(st.tc) + ') = ' + L.fmtNum(pm, 1) + ' W';
    $(id + '-result').textContent = res.ok ? L.tr('Radna tačka je u oblasti sigurnog rada.', 'The operating point is inside the safe operating area.') : L.tr('Van oblasti sigurnog rada: ', 'Outside the safe operating area: ') + bad.join(', ');
    $(id + '-note').textContent = st.tc > 25
      ? L.tr('Kućište je toplije od 25 °C, pa je dozvoljena snaga manja: P_tot = 40 W · (150 − T_C)/125.', 'The case is warmer than 25 °C, so the allowed power is lower: P_tot = 40 W · (150 − T_C)/125.')
      : L.tr('Pri 25 °C na kućištu tranzistor sme da troši 40 W. Zagrej kućište i gledaj kako se hiperbola spušta.', 'At 25 °C on the case the transistor may dissipate 40 W. Warm the case and watch the hyperbola drop.');
  }
  L.range(id + '-u', { obj: st, key: 'u', fmt: function (v) { return L.fmtNum(v, 0) + ' V'; }, on: readout });
  L.range(id + '-i', { obj: st, key: 'i', fmt: function (v) { return L.fmtNum(v, 2) + ' A'; }, on: readout });
  L.range(id + '-tc', { obj: st, key: 'tc', fmt: deg, on: readout });
  L.onLang(readout);
  function lim(u) { return Math.min(ICM, u > 0 ? res.pm / u : ICM); }
  function draw() {
    if (!plot.begin()) return;
    plot.fillBetween(function (u) { return u <= UCEO ? lim(u) : 0; }, 'rgba(111,207,151,.16)');
    plot.line(function (u) { return u <= UCEO ? lim(u) : -1; }, COL.c, 2.4);
    plot.line(function (u) { return u > 0 ? P25 / u : 9; }, 'rgba(201,214,226,.25)', 1.2, { dash: [4, 4] });
    plot.vline(UCEO, COL.d, 1.6, [6, 4]);
    plot.hline(ICM, COL.e, 1.6, [6, 4]);
    plot.text('U_CEO', UCEO, 3.75, COL.d, 'left', 6);
    plot.text('I_Cmax', 66, ICM, COL.e, 'right', 0, -10);
    var um = Math.max(res.pm / ICM, 1);
    plot.text('P_tot = ' + L.fmtNum(res.pm, 0) + ' W', Math.min(40, Math.max(um + 6, 20)), Math.min(res.pm / Math.min(40, Math.max(um + 6, 20)), 2.8), COL.c, 'left', 6, -10);
    plot.line(function (u) { return u > 0 ? res.p / u : 9; }, 'rgba(245,200,76,.5)', 1.2, { dash: [2, 4] });
    plot.dot(st.u, st.i, res.ok ? COL.w : COL.d, 6.5);
    plot.text('Q', st.u, st.i, res.ok ? COL.w : COL.d, 'left', 9, -10);
  }
  L.loop(fig, draw);
  readout();
}

function thermal(id) {
  var fig = $(id), cv = fig.querySelector('canvas');
  var RJC = 3.125, RJA = 62.5, TJ = 150;
  var SINK = { none: 0, s: 20, m: 8, l: 3, fan: 1 };
  var st = { p: 5, ta: 25, sink: 'm', mica: false };
  var res;
  function calc() {
    var none = st.sink === 'none';
    var rcs = none ? 0 : st.mica ? 1.5 : 0.5;
    var rsa = SINK[st.sink];
    var total = none ? RJA : RJC + rcs + rsa;
    var tj = st.ta + st.p * total;
    var tc = none ? tj - st.p * RJC : st.ta + st.p * (rcs + rsa);
    var ts = none ? null : st.ta + st.p * rsa;
    res = { none: none, rcs: rcs, rsa: rsa, total: total, tj: tj, tc: tc, ts: ts, pmax: (TJ - st.ta) / total };
  }
  function readout() {
    calc();
    $(id + '-calc').textContent = (res.none
      ? 'R_thja = ' + L.fmtNum(RJA, 1) + ' K/W'
      : 'R_th = R_thjc + R_thcs + R_thsa = ' + L.fmtNum(RJC, 1) + ' + ' + L.fmtNum(res.rcs, 1) + ' + ' + L.fmtNum(res.rsa, 0) + ' = ' + L.fmtNum(res.total, 1) + ' K/W') +
      ' · T_j = ' + L.fmtNum(st.ta, 0) + ' + ' + L.fmtNum(st.p, 0) + ' · ' + L.fmtNum(res.total, 1) + ' = ' + deg(res.tj);
    $(id + '-result').textContent = res.tj > TJ
      ? L.tr('T_j = ' + deg(res.tj) + ' > 150 °C: spoj se pregreva i tranzistor će se uništiti!', 'T_j = ' + deg(res.tj) + ' > 150 °C: the junction overheats and the transistor will be destroyed!')
      : L.tr('T_j = ' + deg(res.tj) + ', ispod 150 °C. Rezerva: ' + deg(TJ - res.tj) + '.', 'T_j = ' + deg(res.tj) + ', below 150 °C. Margin: ' + deg(TJ - res.tj) + '.');
    $(id + '-note').textContent = L.tr('Sa ovim hlađenjem najveća dozvoljena snaga je ' + L.fmtNum(res.pmax, 1) + ' W.', 'With this cooling the largest allowed power is ' + L.fmtNum(res.pmax, 1) + ' W.');
  }
  L.range(id + '-p', { obj: st, key: 'p', fmt: function (v) { return L.fmtNum(v, 0) + ' W'; }, on: readout });
  L.range(id + '-ta', { obj: st, key: 'ta', fmt: deg, on: readout });
  C.toggle($(id + '-sink'), function (v) { st.sink = v; readout(); });
  $(id + '-mica').addEventListener('change', function (e) { st.mica = e.target.checked; readout(); });
  L.onLang(readout);

  function heat(t) {
    var k = Math.max(0, Math.min(1, (t - 20) / 150));
    var r = Math.round(108 + (242 - 108) * k), g = Math.round(198 + (110 - 198) * k), b = Math.round(238 + (90 - 238) * k);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function block(c, x, y, w, h, label, color) {
    c.save();
    c.fillStyle = BG; c.strokeStyle = color; c.lineWidth = 2.2;
    c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.fill(); c.stroke();
    c.restore();
    C.label(c, label, x, y + h / 2 + 14, color, 'center', 11);
  }
  var LW = 440, LH = 250, ph = 0;
  function draw(c, s, dt) {
    ph += dt * (0.4 + st.p / 20);
    c.save();
    C.fit(c, s, LW, LH);
    var y = 130;
    var nodes = res.none
      ? [[60, 'J', res.tj], [220, 'C', res.tc], [380, 'A', st.ta]]
      : [[40, 'J', res.tj], [150, 'C', res.tc], [260, 'S', res.ts], [380, 'A', st.ta]];
    c.save(); c.strokeStyle = WIRE; c.lineWidth = 2; c.beginPath(); c.moveTo(nodes[0][0], y); c.lineTo(nodes[nodes.length - 1][0], y); c.stroke(); c.restore();
    var labels = res.none ? ['R_thjc', 'R_thca'] : ['R_thjc', 'R_thcs', 'R_thsa'];
    var vals = res.none ? [RJC, RJA - RJC] : [RJC, res.rcs, res.rsa];
    for (var i = 0; i < nodes.length - 1; i++) {
      var mx = (nodes[i][0] + nodes[i + 1][0]) / 2;
      block(c, mx, y, 46, 16, labels[i], COL.c);
      C.label(c, L.fmtNum(vals[i], 1) + ' K/W', mx, y + 40, 'rgba(111,207,151,.8)', 'center', 10.5);
    }
    var tmax = Math.max(170, res.tj + 10);
    nodes.forEach(function (n) {
      var x = n[0], t = n[2], h = Math.max(4, t / tmax * 66);
      c.save();
      c.fillStyle = 'rgba(201,214,226,.08)'; c.fillRect(x - 9, 30, 18, 66);
      c.fillStyle = heat(t); c.fillRect(x - 9, 96 - h, 18, h);
      c.restore();
      c.save(); c.fillStyle = BG; c.strokeStyle = '#eef3f7'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.stroke(); c.restore();
      C.label(c, n[1], x, y + 22, '#eef3f7', 'center', 13);
      C.chipLabel(c, deg(t), x, 14, heat(t), 11);
    });
    var lim = 96 - (TJ / tmax) * 66;
    c.save(); c.strokeStyle = 'rgba(242,139,130,.7)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(nodes[0][0] - 20, lim); c.lineTo(nodes[0][0] + 20, lim); c.stroke(); c.restore();
    var x0 = nodes[0][0];
    C.arrow(c, x0, 228, x0, y + 34, COL.b, 2.4, 8);
    C.label(c, 'P = ' + L.fmtNum(st.p, 0) + ' W', x0 + 10, 238, COL.b, 'left', 12);
    var n = Math.round(4 + st.p / 4), span = nodes[nodes.length - 1][0] - x0;
    c.save(); c.fillStyle = 'rgba(255,180,104,.75)';
    for (var k = 0; k < n; k++) {
      var f = ((ph * 0.25 + k / n) % 1);
      c.beginPath(); c.arc(x0 + f * span, y - 0.5, 2.6, 0, TAU); c.fill();
    }
    c.restore();
    C.label(c, L.tr('tok toplote →', 'heat flow →'), (x0 + nodes[nodes.length - 1][0]) / 2, 226, 'rgba(255,180,104,.8)', 'center', 11);
    c.restore();
  }
  C.scene(fig, draw);
  readout();
}

var PE1 = {
  A: ['germanijum', 'germanium'],
  B: ['silicijum', 'silicon'],
  C: ['galijum-arsenid i slični materijali (širok zabranjeni pojas)', 'gallium arsenide and similar materials (wide band gap)'],
  D: ['materijal uskog zabranjenog pojasa, npr. indijum-antimonid', 'a narrow band gap material, e.g. indium antimonide'],
  R: ['složeni materijali, npr. kadmijum-sulfid', 'compound materials, e.g. cadmium sulphide']
};
var PE2 = {
  A: ['dioda za male signale (detektorska, prekidačka)', 'small-signal diode (detector, switching)'],
  B: ['varikap, dioda promenljive kapacitivnosti', 'varicap, variable-capacitance diode'],
  C: ['tranzistor male snage za niske učestanosti', 'low-power low-frequency transistor'],
  D: ['tranzistor snage za niske učestanosti', 'low-frequency power transistor'],
  E: ['tunel-dioda', 'tunnel diode'],
  F: ['tranzistor male snage za visoke učestanosti', 'low-power high-frequency transistor'],
  G: ['složena ili posebna komponenta', 'multiple or special device'],
  H: ['Holov senzor magnetnog polja', 'Hall-effect magnetic field sensor'],
  L: ['tranzistor snage za visoke učestanosti', 'high-frequency power transistor'],
  N: ['optokapler', 'optocoupler'],
  P: ['komponenta osetljiva na svetlost (fotodioda, fototranzistor)', 'light-sensitive device (photodiode, phototransistor)'],
  Q: ['komponenta koja emituje svetlost (LED)', 'light-emitting device (LED)'],
  R: ['tiristor male snage', 'low-power thyristor'],
  S: ['prekidački tranzistor male snage', 'low-power switching transistor'],
  T: ['tiristor ili trijak snage', 'power thyristor or triac'],
  U: ['prekidački tranzistor snage', 'power switching transistor'],
  X: ['dioda za množenje učestanosti (varaktor)', 'frequency multiplier diode (varactor)'],
  Y: ['ispravljačka dioda', 'rectifier diode'],
  Z: ['Zener dioda (referenca napona)', 'Zener diode (voltage reference)']
};
var TOL = { A: '1', B: '2', C: '5', D: '10', E: '20' };
var JIS = {
  A: ['PNP tranzistor za visoke učestanosti', 'PNP high-frequency transistor'],
  B: ['PNP tranzistor za niske učestanosti', 'PNP low-frequency transistor'],
  C: ['NPN tranzistor za visoke učestanosti', 'NPN high-frequency transistor'],
  D: ['NPN tranzistor za niske učestanosti', 'NPN low-frequency transistor'],
  J: ['FET sa P-kanalom', 'P-channel FET'],
  K: ['FET sa N-kanalom', 'N-channel FET']
};

function decoder(id) {
  var inp = $(id + '-in'), out = $(id + '-out');
  function row(code, sr, en) { return [code, L.tr(sr, en)]; }
  function parse(raw) {
    var s = raw.toUpperCase().replace(/[\s-]/g, '');
    if (!s) return null;
    var m, rows = [];
    if ((m = s.match(/^([1-4])N(\d{1,5})([A-Z]*)$/))) {
      var n = +m[1];
      rows.push(row(m[1] + 'N', 'JEDEC (SAD): broj p-n spojeva je ' + n + '.', 'JEDEC (USA): the number of p-n junctions is ' + n + '.'));
      rows.push(n === 1 ? row('1N', 'Jedan spoj: dioda (ispravljačka, prekidačka, Zener…).', 'One junction: a diode (rectifier, switching, Zener…).')
        : n === 2 ? row('2N', 'Dva spoja: bipolarni tranzistor (ili tiristor, FET).', 'Two junctions: a bipolar transistor (or a thyristor, FET).')
          : row(n + 'N', 'Tri ili četiri elektrode, npr. MOSFET sa dva gejta.', 'Three or four electrodes, e.g. a dual-gate MOSFET.'));
      rows.push(row(m[2], 'Redni broj registracije. Sam broj ne govori ništa o osobinama: pogledaj katalog.', 'The registration serial number. The number itself says nothing about the properties: check the datasheet.'));
      if (m[3]) rows.push(row(m[3], 'Dodatno slovo: poboljšana verzija (npr. veći napon ili uži opseg).', 'Extra letter: an improved version (e.g. a higher voltage or a tighter range).'));
      return { sys: 'JEDEC', rows: rows };
    }
    if ((m = s.match(/^([ABCDR])([A-Z])([A-Z]?\d{2,3})([A-Z0-9]*)$/)) && PE2[m[2]]) {
      rows.push(row(m[1], 'Pro Electron (Evropa), materijal: ' + PE1[m[1]][0] + '.', 'Pro Electron (Europe), material: ' + PE1[m[1]][1] + '.'));
      rows.push(row(m[2], 'Vrsta: ' + PE2[m[2]][0] + '.', 'Type: ' + PE2[m[2]][1] + '.'));
      rows.push(/^\d/.test(m[3])
        ? row(m[3], 'Tri cifre: komponenta za opštu (komercijalnu) upotrebu.', 'Three digits: a device for general (consumer) use.')
        : row(m[3], 'Slovo i dve cifre: komponenta za profesionalnu ili industrijsku upotrebu.', 'A letter and two digits: a device for professional or industrial use.'));
      var sfx = m[4];
      if (sfx && m[2] === 'Z') {
        var z = sfx.match(/^([A-E])?(\d+)V(\d*)$/) || sfx.match(/^([A-E])?(\d+)()$/);
        if (z) {
          if (z[1]) rows.push(row(z[1], 'Tolerancija Zenerovog napona ±' + TOL[z[1]] + ' %.', 'Zener voltage tolerance ±' + TOL[z[1]] + ' %.'));
          var v = z[2] + (z[3] ? ',' + z[3] : '');
          rows.push(row(sfx.slice(z[1] ? 1 : 0), 'Zenerov napon ' + v + ' V (slovo V stoji umesto decimalnog zareza).', 'Zener voltage ' + v.replace(',', '.') + ' V (the letter V stands in place of the decimal point).'));
        } else rows.push(row(sfx, 'Dodatna oznaka proizvođača.', 'An extra manufacturer marking.'));
      } else if (/^[ABC]$/.test(sfx) && /[CDFS]/.test(m[2])) {
        rows.push(row(sfx, 'Grupa strujnog pojačanja h_FE: A najmanje, B srednje, C najveće (za BC547: A 110–220, B 200–450, C 420–800).', 'Current gain group h_FE: A lowest, B middle, C highest (for BC547: A 110–220, B 200–450, C 420–800).'));
      } else if (sfx) rows.push(row(sfx, 'Dodatna oznaka: verzija, kućište ili grupa.', 'Extra marking: version, package or group.'));
      return { sys: 'Pro Electron', rows: rows };
    }
    if ((m = s.match(/^(2S)?([ABCDJK])(\d{2,4})([A-Z]*)$/))) {
      rows.push(row('2S' + m[2], 'JIS (Japan): 2 = tri elektrode, S = poluprovodnik, ' + m[2] + ' = ' + JIS[m[2]][0] + '.', 'JIS (Japan): 2 = three electrodes, S = semiconductor, ' + m[2] + ' = ' + JIS[m[2]][1] + '.'));
      if (!m[1]) rows.push(row(m[2] + m[3], 'Na kućištu se „2S” često izostavlja, pa ' + s + ' znači 2S' + s + '.', 'The "2S" is often left off the case, so ' + s + ' means 2S' + s + '.'));
      rows.push(row(m[3], 'Redni broj registracije.', 'The registration serial number.'));
      if (m[4]) rows.push(row(m[4], 'Dodatno slovo: verzija ili grupa pojačanja.', 'Extra letter: version or gain group.'));
      return { sys: 'JIS', rows: rows };
    }
    if ((m = s.match(/^1S(\d+)([A-Z]*)$/))) {
      rows.push(row('1S', 'JIS (Japan): 1 = dve elektrode, S = poluprovodnik, to jest dioda.', 'JIS (Japan): 1 = two electrodes, S = semiconductor, that is a diode.'));
      rows.push(row(m[1], 'Redni broj registracije.', 'The registration serial number.'));
      return { sys: 'JIS', rows: rows };
    }
    rows.push(row(s, 'Ovo nije oznaka iz sistema Pro Electron, JEDEC ili JIS. Verovatno je to fabrička oznaka proizvođača (npr. TIP31, MJE13005) ili SMD kod: potraži katalog (datasheet).', 'This is not a Pro Electron, JEDEC or JIS designation. It is probably a manufacturer\'s own part number (e.g. TIP31, MJE13005) or an SMD code: look up the datasheet.'));
    return { sys: L.tr('nepoznat sistem', 'unknown system'), rows: rows };
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function render() {
    var r = parse(inp.value);
    if (!r) { out.innerHTML = '<p class="calc">' + esc(L.tr('Upiši oznaku ili izaberi primer.', 'Type a designation or pick an example.')) + '</p>'; return; }
    out.innerHTML = '<p class="result">' + esc(L.tr('Sistem: ', 'System: ') + r.sys) + '</p><dl class="legend">' + r.rows.map(function (x) {
      return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>';
    }).join('') + '</dl>';
  }
  inp.addEventListener('input', render);
  $(id + '-ex').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-code]');
    if (!b) return;
    inp.value = b.getAttribute('data-code');
    render();
  });
  L.onLang(render);
  render();
}

function amp(id) {
  var fig = $(id), cvs = fig.querySelectorAll('canvas');
  var UCC = 12, RC = 2200, RE = 1000, IC = 2e-3, UT = 0.025;
  var UCEQ = UCC - IC * (RC + RE);
  var st = { uin: 10, rl: 10, ce: true };
  var pin = new C.Plot(cvs[0], { x: [0, 2], y: [-60, 60], xt: 4, yt: 4, xl: 't (ms)', yl: 'u_ul (mV)', pad: { l: 44, r: 14, t: 20, b: 30 }, xf: function (v) { return L.fmtNum(v, 1); }, yf: function (v) { return L.fmtNum(v, 0); } });
  var pout = new C.Plot(cvs[1], { x: [0, 2], y: [-8, 8], xt: 4, yt: 4, xl: 't (ms)', yl: 'u_iz (V)', pad: { l: 44, r: 14, t: 20, b: 30 }, xf: function (v) { return L.fmtNum(v, 1); }, yf: function (v) { return L.fmtNum(v, 0); } });
  var res;
  function calc() {
    var rl = st.rl * 1e3, rac = RC * rl / (RC + rl), re = UT / IC;
    var a = st.ce ? rac / re : rac / (re + RE);
    var pos = IC * rac, neg = (UCEQ - 0.2) * (st.ce ? 1 : rac / (rac + RE));
    res = { rac: rac, re: re, a: a, pos: pos, neg: neg, ideal: a * st.uin * 1e-3 };
    res.clip = res.ideal > Math.min(pos, neg);
  }
  function out(t) {
    var v = -res.a * st.uin * 1e-3 * Math.sin(TAU * t);
    return Math.max(-res.neg, Math.min(res.pos, v));
  }
  function readout() {
    calc();
    var db = 20 * Math.log10(res.a);
    $(id + '-calc').textContent = 'r_e = U_T/I_E = 12,5 Ω'.replace('12,5', L.fmtNum(12.5, 1)) + ' · R_C‖R_L = ' + L.fmtNum(res.rac / 1000, 2) + ' kΩ · A_u = −' + (st.ce ? '(R_C‖R_L)/r_e' : '(R_C‖R_L)/(r_e + R_E)') + ' = −' + L.fmtNum(res.a, res.a < 10 ? 2 : 0) + ' (' + L.fmtNum(db, 1) + ' dB)';
    $(id + '-result').textContent = res.clip
      ? L.tr('Izlaz je odsečen: signal je prevelik za radnu tačku i nastaje izobličenje.', 'The output is clipped: the signal is too large for the operating point and it is distorted.')
      : L.tr('Amplituda izlaza: ' + volt(res.ideal) + ', izlaz je u protivfazi sa ulazom.', 'Output amplitude: ' + volt(res.ideal) + ', the output is in antiphase with the input.');
    $(id + '-note').textContent = L.tr('Najveći neizobličen izlaz: +' + volt(res.pos) + ' (zakočenje) i −' + volt(res.neg) + ' (zasićenje).', 'Largest undistorted output: +' + volt(res.pos) + ' (cut-off) and −' + volt(res.neg) + ' (saturation).');
  }
  L.range(id + '-uin', { obj: st, key: 'uin', fmt: function (v) { return L.fmtNum(v, 0) + ' mV'; }, on: readout });
  L.range(id + '-rl', { obj: st, key: 'rl', fmt: function (v) { return L.fmtNum(v, 0) + ' kΩ'; }, on: readout });
  $(id + '-ce').addEventListener('change', function (e) { st.ce = e.target.checked; readout(); });
  L.onLang(readout);
  var sh = 0;
  L.loop(fig, function (dt) {
    sh = (sh + dt * 0.25) % 1;
    if (pin.begin()) {
      pin.line(function (t) { return st.uin * Math.sin(TAU * (t - sh)); }, COL.a, 2.4);
    }
    if (pout.begin()) {
      pout.hline(res.pos, 'rgba(242,139,130,.5)', 1, [4, 4]);
      pout.hline(-res.neg, 'rgba(179,155,242,.5)', 1, [4, 4]);
      pout.line(function (t) { return -res.a * st.uin * 1e-3 * Math.sin(TAU * (t - sh)); }, 'rgba(255,180,104,.3)', 1.2, { dash: [4, 4] });
      pout.line(function (t) { return out(t - sh); }, res.clip ? COL.d : COL.b, 2.6);
      pout.text(L.tr('zakočenje', 'cut-off'), 1.98, res.pos, COL.d, 'right', 0, -9);
      pout.text(L.tr('zasićenje', 'saturation'), 1.98, -res.neg, COL.e, 'right', 0, 10);
    }
  });
  readout();
}

window.ELE2LAB = { stab: stab, soa: soa, thermal: thermal, decoder: decoder, amp: amp };
})();
