(function () {
'use strict';

var L = window.LAV;
var C = window.LAVC;
var COL = C.COL;
var INK = '#c9d6e2';
var DIM = 'rgba(201,214,226,.5)';
var FAINT = 'rgba(201,214,226,.18)';
var DARK = '#0c131b';
var LW = 400, LH = 250;

function $(id) { return document.getElementById(id); }
function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
function lerp(a, b, k) { return a + (b - a) * k; }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function box(c, x, y, w, h, fill, stroke, r, lw) {
  C.rrect(c, x, y, w, h, Math.min(r == null ? 5 : r, w / 2, h / 2));
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.5; c.stroke(); }
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function txt(c, s, x, y, color, align, size) { C.label(c, s, x, y, color || INK, align || 'center', size || 11); }
function line(c, x1, y1, x2, y2, color, width, dash) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width || 1.5;
  if (dash) c.setLineDash(dash);
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.restore();
}
function tint(hex, a) {
  var n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
function seg(id, fn) { C.toggle($(id), fn); }
function both(p) { return L.both(p[0], p[1]); }
function tr(p) { return L.tr(p[0], p[1]); }
function info(el, n, title, body) {
  el.innerHTML = '<h3>' + (n ? '<span class="pc-n">' + n + '</span>' : '') + both(title) + '</h3><p>' + both(body) + '</p>';
}
function read(id, calc, result, note) {
  $(id + '-calc').textContent = calc;
  $(id + '-result').textContent = result;
  $(id + '-note').textContent = note;
}
function scene(fig, fn) {
  return C.scene(fig, function (c, s, dt, t) {
    c.save();
    C.fit(c, s, LW, LH);
    fn(c, dt, t);
    c.restore();
  });
}
function local(s, x, y) {
  var k = Math.min(s.w / LW, s.h / LH);
  return [(x - (s.w - LW * k) / 2) / k, (y - (s.h - LH * k) / 2) / k];
}

function put() {
  var fig = $('lab-put');
  if (!fig) return;
  var NAMES = [['aplikacija', 'application'], ['sistemska biblioteka', 'system library'], ['jezgro', 'kernel'], ['drajver', 'driver'], ['hardver', 'hardware']];
  var TINT = [COL.a, COL.a, COL.b, COL.b, COL.c];
  var ACT = {
    save: [
      [0, ['Klikneš na „Sačuvaj”', 'You click "Save"'], ['Program ne zna gde je slobodno mesto na disku. On samo pozove gotovu funkciju: „zapiši ovo u seminarski.docx”.', 'The program does not know where there is free space on the disk. It just calls a ready-made function: "write this to seminarski.docx".']],
      [1, ['Biblioteka pravi sistemski poziv', 'The library makes a system call'], ['Poziv se pretvara u oblik koji jezgro razume: WriteFile u Windowsu, write u Linuxu.', 'The call is turned into a form the kernel understands: WriteFile in Windows, write in Linux.']],
      [2, ['Ulazak u režim jezgra', 'Entering kernel mode'], ['Procesor prelazi granicu. Jezgro proverava da li smeš da pišeš u tu datoteku i nalazi slobodne klastere.', 'The processor crosses the border. The kernel checks whether you may write to that file and finds free clusters.']],
      [3, ['Drajver prevodi nalog', 'The driver translates the order'], ['„Upiši ove blokove” postaje niz komandi baš za taj SSD.', '"Write these blocks" becomes a series of commands for that particular SSD.']],
      [4, ['SSD upisuje', 'The SSD writes'], ['Podaci se zapisuju u čipove. Procesor za to vreme radi za druge programe.', 'The data are stored in the chips. Meanwhile the processor works for other programs.']],
      [3, ['Uređaj javlja da je gotov', 'The device reports it is done'], ['SSD šalje prekid, a drajver proverava da li je sve prošlo bez greške.', 'The SSD sends an interrupt and the driver checks that everything went without errors.']],
      [2, ['Jezgro završava posao', 'The kernel finishes the job'], ['Upisuje novu veličinu i vreme izmene, pa vraća procesor u korisnički režim.', 'It records the new size and modification time, then returns the processor to user mode.']],
      [0, ['Program piše „Sačuvano”', 'The program says "Saved"'], ['Ceo put je trajao nekoliko milisekundi, a program nije znao ni koji disk imaš.', 'The whole path took a few milliseconds, and the program did not even know which disk you have.']]
    ],
    music: [
      [0, ['Klikneš na „Play”', 'You click "Play"'], ['Plejer raspakuje mali komad pesme u niz brojeva i traži da se on odsvira.', 'The player unpacks a small piece of the song into a series of numbers and asks for it to be played.']],
      [1, ['Biblioteka za zvuk', 'The sound library'], ['Meša taj komad sa zvukom iz drugih programa i upućuje sistemski poziv.', 'It mixes that piece with sound from other programs and makes a system call.']],
      [2, ['Ulazak u režim jezgra', 'Entering kernel mode'], ['Jezgro proverava da li program sme da koristi zvučnu karticu i stavlja komad u bafer.', 'The kernel checks whether the program may use the sound card and puts the piece in a buffer.']],
      [3, ['Drajver zvučne kartice', 'The sound card driver'], ['Kaže kartici gde je bafer u memoriji i kojom brzinom da ga čita.', 'It tells the card where the buffer is in memory and how fast to read it.']],
      [4, ['Kartica svira', 'The card plays'], ['Brojeve pretvara u napon, a zvučnik napon u zvuk.', 'It turns the numbers into voltage, and the speaker turns the voltage into sound.']],
      [3, ['Bafer je skoro prazan', 'The buffer is almost empty'], ['Kartica šalje prekid: treba joj sledeći komad.', 'The card sends an interrupt: it needs the next piece.']],
      [2, ['Jezgro budi plejer', 'The kernel wakes the player'], ['Plejer je dotle čekao i nije trošio procesor.', 'Until then the player was waiting and was not using the processor.']],
      [0, ['Plejer šalje sledeći komad', 'The player sends the next piece'], ['Ovo se ponavlja desetine puta u sekundi. Ako zakasni, zvuk zapucketa.', 'This repeats dozens of times a second. If it is late, the sound crackles.']]
    ],
    key: [
      [4, ['Pritisneš taster A', 'You press the A key'], ['Tastatura šalje broj tastera, a procesor dobija prekid.', 'The keyboard sends the number of the key and the processor gets an interrupt.']],
      [3, ['Drajver tastature', 'The keyboard driver'], ['Čita taj broj i pretvara ga u opšti kod tastera, isti za svaku tastaturu.', 'It reads that number and turns it into a general key code, the same for every keyboard.']],
      [2, ['Jezgro bira program', 'The kernel picks the program'], ['Utvrđuje koji je prozor aktivan i šalje mu događaj „pritisnut je taster A”.', 'It finds out which window is active and sends it the event "the A key was pressed".']],
      [0, ['Slovo na ekranu', 'The letter on the screen'], ['Program prima događaj i traži da se nacrta slovo. Taj zahtev opet putuje nadole.', 'The program receives the event and asks for the letter to be drawn. That request travels down again.']]
    ]
  };
  var st = { act: 'save', i: 0, k: 1, auto: false, wait: 0 };
  var inf = $('lab-put-info');
  function rowY(l) { return 12 + l * 47; }
  function paint() { var x = ACT[st.act][st.i]; info(inf, st.i + 1, x[1], x[2]); }
  function go(i) { st.i = i; st.k = 0; st.wait = 0; paint(); }
  function next() {
    if (st.i < ACT[st.act].length - 1) { go(st.i + 1); return true; }
    return false;
  }
  function reset() { st.auto = false; st.i = 0; st.k = 1; paint(); }
  seg('put-act', function (v) { st.act = v; reset(); });
  $('put-step').addEventListener('click', function () { st.auto = false; if (!next()) reset(); });
  $('put-auto').addEventListener('click', function () { reset(); st.auto = true; st.wait = 0; });
  $('put-reset').addEventListener('click', reset);
  L.onLang(paint);
  paint();
  scene(fig, function (c, dt, t) {
    st.k = Math.min(1, st.k + dt * 1.8);
    if (st.auto && st.k >= 1) {
      st.wait += dt;
      if (st.wait > 1.9 && !next()) st.auto = false;
    }
    var path = ACT[st.act], cur = path[st.i][0], prev = st.i ? path[st.i - 1][0] : cur, l, y;
    for (l = 0; l < 5; l++) {
      y = rowY(l);
      var on = l === cur;
      box(c, 16, y, 246, 37, tint(TINT[l], on ? 0.3 : 0.08), on ? TINT[l] : tint(TINT[l], 0.45), 7, on ? 2.2 : 1.2);
      txt(c, tr(NAMES[l]), 30, y + 19, on ? '#ffffff' : INK, 'left', 13);
    }
    line(c, 8, rowY(2) - 5, 392, rowY(2) - 5, COL.f, 1.6, [6, 5]);
    txt(c, L.tr('korisnički režim', 'user mode'), 334, rowY(1) - 5, COL.a, 'center', 11.5);
    txt(c, L.tr('režim jezgra', 'kernel mode'), 334, rowY(3) - 5, COL.b, 'center', 11.5);
    txt(c, L.tr('uređaji', 'devices'), 334, rowY(4) + 19, COL.c, 'center', 11.5);
    var down = st.i === 0 ? null : cur > prev;
    var yy = lerp(rowY(prev) + 18.5, rowY(cur) + 18.5, ease(st.k));
    if (st.i && st.k < 1) C.arrow(c, 240, rowY(prev) + 18.5, 240, yy, tint(COL.f, 0.55), 3, 9);
    c.save();
    c.shadowColor = COL.f;
    c.shadowBlur = 10 + 4 * Math.sin(t * 4);
    c.fillStyle = COL.f;
    c.beginPath();
    c.arc(240, yy, 10, 0, Math.PI * 2);
    c.fill();
    c.restore();
    txt(c, down == null ? String(st.i + 1) : down ? '↓' : '↑', 240, yy + 0.5, DARK, 'center', 12);
  });
}

function rezim() {
  var fig = $('lab-rezim');
  if (!fig) return;
  var JOBS = [[3, 3, 3], [2, 4, 2], [4, 2, 2]];
  var NM = ['A', 'B', 'C'];
  var CC = [COL.a, COL.b, COL.c];
  function sim(mode) {
    var jobs = JOBS.map(function (s) { return { s: s, i: 0, left: s[0], st: 'ready', first: -1, end: -1 }; });
    var q = [0, 1, 2], cur = null, t = 0, rows = [[], [], []], cpu = [], sen = [];
    var slice = mode === 'share' || mode === 'real';
    while (jobs.some(function (j) { return j.st !== 'done'; }) && t < 60) {
      var sensor = mode === 'real' && t % 5 === 0;
      var ran = null;
      if (sensor) sen.push(t);
      else {
        if (cur == null && q.length) {
          if (mode !== 'batch' || jobs.slice(0, q[0]).every(function (j) { return j.st === 'done'; })) cur = q.shift();
        }
        ran = cur;
      }
      cpu.push(sensor ? 'S' : ran);
      jobs.forEach(function (j, n) {
        if (j.st === 'done') rows[n].push('');
        else if (n === ran) rows[n].push('r');
        else if (j.st === 'io') rows[n].push('w');
        else rows[n].push('q');
      });
      t++;
      var back = [];
      jobs.forEach(function (j, n) {
        if (j.st === 'io' && --j.left === 0) { j.i++; j.left = j.s[j.i]; j.st = 'ready'; back.push(n); }
      });
      if (ran != null) {
        var r = jobs[ran];
        if (r.first < 0) r.first = t - 1;
        if (--r.left === 0) {
          cur = null;
          if (r.i === 2) { r.st = 'done'; r.end = t; } else { r.i++; r.left = r.s[r.i]; r.st = 'io'; }
        } else if (slice) { back.push(ran); cur = null; }
      }
      q = q.concat(back);
      if (mode === 'batch') q.sort();
    }
    return { rows: rows, cpu: cpu, sen: sen, total: t, busy: cpu.filter(function (x) { return x != null; }).length, first: jobs[2].first };
  }
  var RES = {};
  ['batch', 'multi', 'share', 'real'].forEach(function (m) { RES[m] = sim(m); });
  var NOTE = {
    batch: ['Poslovi idu jedan za drugim. Dok A čeka disk, procesor ne radi ništa, a C dugo čeka na početak.', 'Jobs go one after another. While A waits for the disk the processor does nothing, and C waits a long time to start.'],
    multi: ['Dok jedan program čeka disk, procesor radi drugi. Sve je gotovo mnogo ranije.', 'While one program waits for the disk, the processor runs another. Everything finishes much sooner.'],
    share: ['Programi se smenjuju posle svake jedinice vremena, pa svaki odgovara skoro odmah.', 'The programs swap after every unit of time, so each one responds almost at once.'],
    real: ['Senzor S stiže na svakih 5 jedinica i uvek odmah dobija procesor, pa nijedan rok nije promašen.', 'Sensor S arrives every 5 units and always gets the processor at once, so no deadline is missed.']
  };
  var st = { mode: 'batch', p: 0 };
  function paint() {
    var r = RES[st.mode], u = Math.round(100 * r.busy / r.total);
    read('lab-rezim',
      L.tr('Ukupno ' + r.total + ' jedinica vremena, procesor radi ' + r.busy, 'Total of ' + r.total + ' units of time, the processor works ' + r.busy),
      L.tr('Procesor je zauzet ' + u + ' %', 'The processor is ' + u + ' % busy'),
      L.tr('Program C prvi put dobija procesor u trenutku ' + r.first + '. ', 'Program C first gets the processor at time ' + r.first + '. ') + tr(NOTE[st.mode]));
  }
  seg('rez-mode', function (v) { st.mode = v; st.p = L.reduce ? 99 : 0; paint(); });
  $('rez-run').addEventListener('click', function () { st.p = 0; });
  L.onLang(paint);
  if (L.reduce) st.p = 99;
  paint();
  scene(fig, function (c, dt) {
    var r = RES[st.mode], x0 = 62, cw = 326 / 25, n, i;
    st.p = Math.min(r.total, st.p + dt * 4.5);
    var real = st.mode === 'real', rows = real ? 5 : 4, rh = real ? 38 : 46, y0 = 14;
    for (n = 0; n < rows; n++) {
      var y = y0 + n * rh, isCpu = n === rows - 1, isS = real && n === 3;
      txt(c, isCpu ? L.tr('procesor', 'processor') : isS ? 'S' : NM[n], isCpu ? 58 : 40, y + 14, isCpu ? INK : isS ? COL.d : CC[n], 'right', isCpu ? 10 : 14);
      if (isCpu) line(c, 8, y - 6, 392, y - 6, FAINT, 1);
      line(c, x0, y + 28.5, x0 + 25 * cw, y + 28.5, FAINT, 1);
      for (i = 0; i < r.total; i++) {
        var f = clamp(st.p - i, 0, 1);
        if (f <= 0) break;
        var x = x0 + i * cw, w = (cw - 1.6) * f;
        if (isCpu) {
          var u = r.cpu[i];
          if (u != null) rect(c, x, y, w, 28, u === 'S' ? COL.d : CC[u]);
          else box(c, x, y, w, 28, null, 'rgba(242,139,130,.55)', 1, 1);
        } else if (isS) {
          if (r.sen.indexOf(i) >= 0) rect(c, x, y, w, 28, COL.d);
        } else {
          var v = r.rows[n][i];
          if (v === 'r') rect(c, x, y, w, 28, CC[n]);
          else if (v === 'w') box(c, x + 0.6, y + 0.6, Math.max(1, w - 1.2), 26.8, tint(CC[n], 0.12), CC[n], 1, 1.2);
          else if (v === 'q') line(c, x, y + 14, x + w, y + 14, DIM, 1.4);
        }
      }
    }
    var ay = y0 + rows * rh + 2;
    for (i = 0; i <= 25; i += 5) txt(c, String(i), x0 + i * cw, ay, DIM, 'center', 11);
    var lx = L.tr('— čeka red   □ čeka uređaj   ■ radi', '— waits its turn   □ waits for a device   ■ runs');
    txt(c, lx, 200, 240, INK, 'center', 10.5);
    if (st.p < r.total) line(c, x0 + st.p * cw, y0 - 6, x0 + st.p * cw, ay - 8, COL.f, 1.5);
  });
}

function kvant() {
  var fig = $('lab-kvant');
  if (!fig) return;
  var HUE = [COL.a, COL.b, COL.c, COL.e, COL.d, COL.f];
  var st = { n: 4, q: 20, s: 1, ph: 0 };
  function calc() {
    var round = st.n * (st.q + st.s);
    return { round: round, wait: round - st.q, eta: st.q / (st.q + st.s) };
  }
  function ms(x) { return L.fmtNum(x, x < 100 && Math.abs(x - Math.round(x)) > 0.01 ? 1 : 0); }
  function paint() {
    var k = calc(), note;
    if (k.eta < 0.8) note = ['Kvant je premali: veliki deo vremena odlazi na samo prebacivanje.', 'The time slice is too small: much of the time is lost on the switching itself.'];
    else if (k.wait <= 100) note = ['Čekanje do 100 ms se ne primećuje. Izgleda kao da svi programi rade odjednom.', 'A wait of up to 100 ms is not noticed. It looks as if all the programs run at once.'];
    else if (k.wait <= 300) note = ['Čekanje se već oseća: slova kasne za prstima.', 'The wait can already be felt: the letters lag behind your fingers.'];
    else note = ['Programi seku. Smanji kvant ili broj programa.', 'The programs stutter. Reduce the time slice or the number of programs.'];
    read('lab-kvant',
      'tč = ' + st.n + ' · (' + ms(st.q) + ' + ' + L.fmtNum(st.s, 1) + ') − ' + ms(st.q) + ' = ' + ms(k.wait) + ' ms · η = ' + ms(st.q) + ' / ' + L.fmtNum(st.q + st.s, 1),
      L.tr('Čeka ' + ms(k.wait) + ' ms · korisno ' + L.fmtNum(k.eta * 100, 0) + ' %', 'Waits ' + ms(k.wait) + ' ms · useful ' + L.fmtNum(k.eta * 100, 0) + ' %'),
      tr(note));
  }
  L.range('kv-n', { obj: st, key: 'n', on: paint });
  L.range('kv-q', { obj: st, key: 'q', fmt: function (v) { return v + ' ms'; }, on: paint });
  L.range('kv-s', { obj: st, key: 's', fmt: function (v) { return L.fmtNum(v, 1) + ' ms'; }, on: paint });
  L.onLang(paint);
  scene(fig, function (c, dt) {
    var k = calc(), n = st.n, i;
    st.ph = (st.ph + dt / (1.1 * n)) % 1;
    var pos = st.ph * n, cur = Math.floor(pos) % n, frac = pos - Math.floor(pos), work = frac < k.eta;
    var gap = 360 / n, bw = Math.min(56, gap - 5), cx = 200, cy = 128;
    for (i = 0; i < n; i++) {
      var x = 20 + gap * i + (gap - bw) / 2, on = i === cur && work, h = HUE[i % 6];
      box(c, x, 18, bw, 44, tint(h, on ? 0.95 : 0.16), h, 6, on ? 2.4 : 1.2);
      txt(c, 'P' + (i + 1), x + bw / 2, 40, on ? DARK : '#ffffff', 'center', bw < 30 ? 11 : 13);
      if (i === cur) C.arrow(c, cx, cy - 21, x + bw / 2, 66, work ? h : DIM, work ? 2.6 : 1.6, 9);
    }
    box(c, cx - 88, cy - 20, 176, 40, work ? tint(HUE[cur % 6], 0.25) : 'rgba(201,214,226,.12)', work ? HUE[cur % 6] : DIM, 7, 2);
    txt(c, work ? L.tr('procesor radi P' + (cur + 1), 'processor runs P' + (cur + 1)) : L.tr('prebacivanje…', 'switching…'), cx, cy, '#ffffff', 'center', 12.5);
    txt(c, L.tr('jedan krug = ' + ms(k.round) + ' ms', 'one round = ' + ms(k.round) + ' ms'), 20, 170, INK, 'left', 11.5);
    txt(c, L.tr('sivo: prebacivanje', 'grey: switching'), 380, 170, DIM, 'right', 11.5);
    for (i = 0; i < n; i++) {
      var sx = 20 + gap * i;
      rect(c, sx, 184, gap * k.eta, 32, HUE[i % 6]);
      rect(c, sx + gap * k.eta, 184, gap * (1 - k.eta), 32, 'rgba(201,214,226,.42)');
    }
    var px = 20 + 360 * st.ph;
    line(c, px, 178, px, 222, '#ffffff', 2);
    txt(c, '0', 20, 232, DIM, 'left', 11);
    txt(c, ms(k.round) + ' ms', 380, 232, DIM, 'right', 11);
  });
}

function niti() {
  var fig = $('lab-niti');
  if (!fig) return;
  var st, runs = [], timer = null;
  function fresh() {
    st = { c: 0, own: 0, t: [{ pc: 0, a: null, stuck: false }, { pc: 0, a: null, stuck: false }], done: false };
  }
  function prog() {
    var one = $('nt-lock').checked ? ['lock', 'read', 'add', 'write', 'unlock'] : ['read', 'add', 'write'];
    return one.concat(one);
  }
  var CODE = {
    lock: ['zaključaj', 'lock'],
    read: ['a = brojač', 'a = counter'],
    add: ['a = a + 1', 'a = a + 1'],
    write: ['brojač = a', 'counter = a'],
    unlock: ['otključaj', 'unlock']
  };
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function finished(n) { return st.t[n].pc >= prog().length; }
  function step(n) {
    var p = prog(), th = st.t[n];
    if (th.pc >= p.length) return false;
    var op = p[th.pc];
    th.stuck = false;
    if (op === 'lock') {
      if (st.own && st.own !== n + 1) { th.stuck = true; return false; }
      st.own = n + 1;
    } else if (op === 'read') th.a = st.c;
    else if (op === 'add') th.a++;
    else if (op === 'write') st.c = th.a;
    else { st.own = 0; st.t[1 - n].stuck = false; }
    th.pc++;
    if (finished(0) && finished(1) && !st.done) { st.done = true; runs.push(st.c); }
    return true;
  }
  function card(n) {
    var p = prog(), th = st.t[n], half = p.length / 2;
    var html = '<b>' + both(['Nit ' + (n + 1), 'Thread ' + (n + 1)]) + '</b><ol>';
    p.forEach(function (op, i) {
      var cls = i < th.pc ? 'done' : i === th.pc ? (th.stuck ? 'now stuck' : 'now') : '';
      if (i === half) cls += ' gap';
      html += '<li class="' + cls + '">' + both(CODE[op]) + '</li>';
    });
    return html + '</ol><span class="os-reg">a = ' + (th.a == null ? '–' : th.a) + '</span>';
  }
  function paint() {
    var lock = $('nt-lock').checked, stuck = st.t[0].stuck ? 0 : st.t[1].stuck ? 1 : -1;
    $('nt-t1').innerHTML = card(0);
    $('nt-t2').innerHTML = card(1);
    $('nt-count').textContent = st.c;
    $('nt-lockst').innerHTML = !lock ? both(['bez katanca', 'no lock']) : st.own ? both(['katanac: nit ' + st.own, 'lock: thread ' + st.own]) : both(['katanac slobodan', 'lock is free']);
    $('nt-lockst').className = 'os-lock' + (lock ? st.own ? ' held' : ' free' : '');
    $('nt-1').disabled = finished(0);
    $('nt-2').disabled = finished(1);
    var ok = runs.filter(function (x) { return x === 4; }).length;
    var calc = L.tr('Završenih pokretanja: ' + runs.length + ' · tačnih: ' + ok + ' · pogrešnih: ' + (runs.length - ok), 'Finished runs: ' + runs.length + ' · correct: ' + ok + ' · wrong: ' + (runs.length - ok));
    var result, note;
    if (st.done) {
      result = L.tr('Brojač = ' + st.c + (st.c === 4 ? ', tačno' : ', a treba 4'), 'Counter = ' + st.c + (st.c === 4 ? ', correct' : ', should be 4'));
      note = st.c === 4
        ? lock ? ['Sa katancem je rezultat tačan pri svakom redosledu.', 'With a lock the result is correct in every order.'] : ['Ovog puta je redosled bio srećan. Pokušaj ponovo i umešaj niti između čitanja i upisa.', 'This time the order was lucky. Try again and mix the threads between reading and writing.']
        : ['Izgubljeno uvećanja: ' + (4 - st.c) + '. Jedna nit je pročitala staru vrednost dok je druga još računala.', 'Increments lost: ' + (4 - st.c) + '. One thread read the old value while the other was still calculating.'];
    } else {
      result = L.tr('Brojač = ' + st.c, 'Counter = ' + st.c);
      note = stuck >= 0
        ? ['Nit ' + (stuck + 1) + ' čeka: katanac drži nit ' + (2 - stuck) + '. Pusti nju da završi.', 'Thread ' + (stuck + 1) + ' is waiting: thread ' + (2 - stuck) + ' holds the lock. Let that one finish.']
        : ['Neka obe niti pročitaju brojač pre nego što ijedna upiše.', 'Let both threads read the counter before either one writes.'];
    }
    read('lab-niti', calc, result, tr(note));
  }
  function hit(n) { stop(); step(n); paint(); }
  $('nt-1').addEventListener('click', function () { hit(0); });
  $('nt-2').addEventListener('click', function () { hit(1); });
  $('nt-lock').addEventListener('change', function () { stop(); runs = []; fresh(); paint(); });
  $('nt-reset').addEventListener('click', function () { stop(); runs = []; fresh(); paint(); });
  $('nt-rand').addEventListener('click', function () {
    stop();
    fresh();
    paint();
    timer = setInterval(function () {
      var n = Math.random() < 0.5 ? 0 : 1;
      if (finished(n)) n = 1 - n;
      if (!step(n)) step(1 - n);
      if (st.done) stop();
      paint();
    }, 230);
  });
  L.onLang(paint);
  fresh();
  paint();
}

function stanja() {
  var fig = $('lab-stanja');
  if (!fig) return;
  var inf = $('lab-stanja-info');
  var N = {
    nov: { x: 40, y: 56, w: 58, t: ['nov', 'new'] },
    spr: { x: 134, y: 56, w: 76, t: ['spreman', 'ready'] },
    run: { x: 246, y: 56, w: 94, t: ['izvršava se', 'running'] },
    kraj: { x: 352, y: 56, w: 86, t: ['završen', 'terminated'] },
    cek: { x: 246, y: 176, w: 94, t: ['čeka', 'waiting'] },
    ss: { x: 104, y: 216, w: 112, t: ['susp. spreman', 'susp. ready'] },
    sc: { x: 252, y: 216, w: 110, t: ['susp. čeka', 'susp. waiting'] }
  };
  var E = {
    primi: { nov: 'spr' }, dodeli: { spr: 'run' }, istek: { run: 'spr' }, trazi: { run: 'cek' },
    gotovo: { cek: 'spr', sc: 'ss' }, kraj: { run: 'kraj' }, izbaci: { cek: 'sc', spr: 'ss' }, vrati: { ss: 'spr', sc: 'cek' }
  };
  var OK = {
    'nov-spr': ['OS je napravio PCB i dodelio memoriju. Proces staje u red i čeka samo procesor.', 'The OS has made the PCB and given it memory. The process joins the queue and waits only for the processor.'],
    'spr-run': ['Raspoređivač ga je izabrao. Njegove naredbe se sada izvršavaju na jezgru.', 'The scheduler has picked it. Its instructions are now running on the core.'],
    'run-spr': ['Tajmer je prekinuo proces. Mogao bi da radi dalje, pa se vraća u red spremnih.', 'The timer has interrupted the process. It could keep working, so it returns to the ready queue.'],
    'run-cek': ['Disk je spor, pa proces oslobađa jezgro. Za to vreme radi neki drugi proces.', 'The disk is slow, so the process gives up the core. Meanwhile another process runs.'],
    'cek-spr': ['Disk je javio prekidom da je podatak tu. Proces staje u red, a ne dobija odmah procesor.', 'The disk reported with an interrupt that the data are here. The process joins the queue; it does not get the processor at once.'],
    'run-kraj': ['OS zatvara njegove datoteke i oslobađa memoriju. Klikni na „Nov proces” za još jedan krug.', 'The OS closes its files and frees its memory. Click "New process" for another round.'],
    'cek-sc': ['Memorije je malo, a ovaj proces ionako čeka. Prebačen je na disk i oslobodio je RAM.', 'Memory is short and this process is waiting anyway. It has been moved to the disk and has freed RAM.'],
    'spr-ss': ['Prebačen je na disk iako je mogao da radi. To se radi samo kad nema dovoljno procesa koji čekaju.', 'It was moved to the disk although it could work. This is done only when there are not enough waiting processes.'],
    'sc-ss': ['Podatak je stigao, ali je proces još na disku. Spreman je čim se vrati u RAM.', 'The data have arrived, but the process is still on the disk. It is ready as soon as it returns to RAM.'],
    'ss-spr': ['Oslobodilo se mesto. Proces je opet u RAM-u i u redu spremnih.', 'Space has been freed. The process is in RAM again and in the ready queue.'],
    'sc-cek': ['Vraćen je u RAM, ali i dalje čeka podatak. OS ovo retko radi, jer proces još ne može da radi.', 'It is back in RAM but still waits for its data. The OS rarely does this, because the process still cannot work.']
  };
  var DONE = ['Proces je završen i nema ga više u sistemu.', 'The process is finished and no longer in the system.'];
  var ONDISK = ['Proces je na disku. Procesor izvršava samo ono što je u RAM-u, pa prvo mora da se vrati.', 'The process is on the disk. The processor runs only what is in RAM, so it must come back first.'];
  function why(ev, s) {
    if (s === 'kraj') return DONE;
    if (ev === 'primi') return ['Proces je već primljen. To se dešava samo jednom.', 'The process has already been admitted. That happens only once.'];
    if (s === 'nov') return ['OS ga još pravi. Prvo mora da bude primljen u sistem.', 'The OS is still creating it. It must be admitted first.'];
    if (ev === 'dodeli') {
      if (s === 'cek') return ['Iz stanja „čeka” ne može pravo na procesor. Podatak mora da stigne, pa proces ide preko stanja „spreman”.', 'From "waiting" it cannot go straight to the processor. The data must arrive, and then the process goes through "ready".'];
      if (s === 'run') return ['Već se izvršava.', 'It is already running.'];
      return ONDISK;
    }
    if (ev === 'istek') return ['Kvant teče samo procesu koji se izvršava, a ovaj trenutno nema procesor.', 'The time slice runs only for a running process, and this one does not have the processor now.'];
    if (ev === 'trazi') return ['Da bi tražio podatak, proces mora da izvrši naredbu, a za to mu treba procesor.', 'To ask for data the process must run an instruction, and for that it needs the processor.'];
    if (ev === 'gotovo') return ['Proces trenutno ne čeka nikakav podatak.', 'The process is not waiting for any data right now.'];
    if (ev === 'kraj') return ['Do poslednje naredbe stiže samo proces koji se izvršava. Nasilno gašenje iz Upravljača zadataka je izuzetak.', 'Only a running process reaches its last instruction. Forced closing from Task Manager is an exception.'];
    if (ev === 'izbaci') return s === 'run' ? ['Proces koji se izvršava mora da bude u RAM-u.', 'A running process must be in RAM.'] : ['Već je na disku.', 'It is already on the disk.'];
    return ['Već je u RAM-u.', 'It is already in RAM.'];
  }
  var st = { m: 5, s: 'nov', from: null, k: 1, bad: 0 };
  function buttons() {
    fig.querySelectorAll('[data-ev="izbaci"],[data-ev="vrati"]').forEach(function (b) { b.hidden = st.m === 5; });
  }
  function reset() {
    st.s = 'nov';
    st.from = null;
    st.k = 1;
    msg = [['Nov proces', 'A new process'], ['Upravo si pokrenuo program. Koji događaj sledi?', 'You have just started a program. Which event comes next?']];
    paint();
  }
  var msg;
  function paint() { info(inf, 0, msg[0], msg[1]); }
  seg('st-model', function (v) {
    st.m = +v;
    buttons();
    if (st.m === 5 && (st.s === 'ss' || st.s === 'sc')) reset();
  });
  $('st-ev').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ev]');
    if (!b) return;
    var ev = b.getAttribute('data-ev'), to = E[ev][st.s];
    if (to) {
      msg = [[N[st.s].t[0] + ' → ' + N[to].t[0], N[st.s].t[1] + ' → ' + N[to].t[1]], OK[st.s + '-' + to]];
      st.from = st.s;
      st.s = to;
      st.k = 0;
    } else {
      msg = [['Ovaj prelaz ne postoji', 'This move does not exist'], why(ev, st.s)];
      st.bad = 1;
    }
    paint();
  });
  $('st-reset').addEventListener('click', reset);
  L.onLang(function () { paint(); });
  reset();
  buttons();
  function ends(a, b, cy) {
    var A = N[a], B = N[b], ay = a === 'cek' ? cy : A.y, by = b === 'cek' ? cy : B.y;
    if (a === 'spr' && b === 'run') return [A.x + A.w / 2 + 2, ay - 8, B.x - B.w / 2 - 3, by - 8];
    if (a === 'run' && b === 'spr') return [A.x - A.w / 2 - 2, ay + 8, B.x + B.w / 2 + 3, by + 8];
    if (a === 'cek' && b === 'spr') return [A.x - A.w / 2 - 2, ay - 4, B.x + 24, by + 20];
    if (a === 'spr' && b === 'ss') return [112, ay + 19, 112, by - 20];
    if (a === 'ss' && b === 'spr') return [126, ay - 19, 126, by + 20];
    if (a === 'cek' && b === 'sc') return [240, ay + 19, 240, by - 20];
    if (a === 'sc' && b === 'cek') return [256, ay - 19, 256, by + 20];
    if (Math.abs(ay - by) < 4) return A.x < B.x ? [A.x + A.w / 2 + 2, ay, B.x - B.w / 2 - 3, by] : [A.x - A.w / 2 - 2, ay, B.x + B.w / 2 + 3, by];
    return [A.x, ay + 19, B.x, by - 20];
  }
  var cy = 176;
  scene(fig, function (c, dt, t) {
    st.k = Math.min(1, st.k + dt * 1.6);
    st.bad = Math.max(0, st.bad - dt * 1.6);
    cy += ((st.m === 7 ? 132 : 176) - cy) * Math.min(1, dt * 8);
    if (st.m === 7) {
      line(c, 10, 176, 390, 176, COL.f, 1.4, [6, 5]);
      txt(c, 'RAM', 386, 164, COL.f, 'right', 11.5);
      txt(c, L.tr('disk', 'disk'), 386, 190, COL.f, 'right', 11.5);
    }
    Object.keys(E).forEach(function (ev) {
      if (st.m === 5 && (ev === 'izbaci' || ev === 'vrati')) return;
      Object.keys(E[ev]).forEach(function (a) {
        var b = E[ev][a];
        if (st.m === 5 && (a === 'sc' || a === 'ss')) return;
        var p = ends(a, b, cy), hot = st.from === a && st.s === b, can = a === st.s;
        C.arrow(c, p[0], p[1], p[2], p[3], hot ? COL.f : can ? 'rgba(201,214,226,.85)' : 'rgba(201,214,226,.32)', hot ? 3 : 1.8, 8);
      });
    });
    Object.keys(N).forEach(function (id) {
      if (st.m === 5 && (id === 'ss' || id === 'sc')) return;
      var n = N[id], y = id === 'cek' ? cy : n.y, on = id === st.s && st.k > 0.75;
      var col = id === 'run' ? COL.c : id === 'cek' || id === 'sc' ? COL.b : id === 'kraj' ? COL.d : COL.a;
      var sh = on && st.bad ? Math.sin(st.bad * 30) * 3 * st.bad : 0;
      box(c, n.x - n.w / 2 + sh, y - 18, n.w, 36, on ? tint(col, 0.95) : '#13202c', col, 9, on ? 2.6 : 1.4);
      txt(c, tr(n.t), n.x + sh, y + 0.5, on ? DARK : '#ffffff', 'center', n.w > 100 ? 11.5 : 12);
    });
    if (st.from && st.k < 1) {
      var q = ends(st.from, st.s, cy), k = ease(st.k);
      c.fillStyle = COL.f;
      c.beginPath();
      c.arc(lerp(q[0], q[2], k), lerp(q[1], q[3], k), 7, 0, Math.PI * 2);
      c.fill();
    }
  });
}

function isk() {
  var fig = $('lab-isk');
  if (!fig) return;
  var OS = 3, st = { ram: 8, m: 1, p: 80 };
  function fitN(ram) { return Math.max(0, Math.floor((ram - OS) / st.m + 1e-9)); }
  function util(n) { return 1 - Math.pow(st.p / 100, n); }
  function pc(x) { return x > 0.995 && x < 1 ? L.fmtNum(Math.min(99.9, x * 100), 1) : L.fmtNum(x * 100, 0); }
  function paint() {
    var n = fitN(st.ram), u = util(n), more = util(fitN(st.ram + 4)), d = more - u;
    var free = st.ram - OS - n * st.m;
    read('lab-isk',
      'n = ⌊(' + st.ram + ' − 3) / ' + L.fmtNum(st.m, 1) + '⌋ = ' + n + ' · U = 1 − ' + L.fmtNum(st.p / 100, 2) + '^' + n,
      L.tr('Iskorišćenost ≈ ' + pc(u) + ' %', 'Utilization ≈ ' + pc(u) + ' %'),
      n === 0
        ? L.tr('Ne staje nijedan ceo proces. Dodaj RAM ili smanji memoriju po procesu.', 'Not even one whole process fits. Add RAM or reduce the memory per process.')
        : L.tr('Još 4 GB RAM-a: ' + pc(more) + ' %. ', 'With 4 GB more RAM: ' + pc(more) + ' %. ') + (d > 0.1 ? L.tr('Dodavanje se isplati.', 'Adding it pays off.') : d > 0.02 ? L.tr('Dobitak je mali.', 'The gain is small.') : L.tr('Dobitka skoro nema: sada je usko grlo procesor.', 'There is almost no gain: the processor is now the bottleneck.')) + (free > 0.01 ? ' ' + L.tr('Neiskorišćeno: ', 'Unused: ') + L.fmtNum(free, 1) + ' GB.' : ''));
  }
  L.range('isk-ram', { obj: st, key: 'ram', fmt: function (v) { return v + ' GB'; }, on: paint });
  L.range('isk-m', { obj: st, key: 'm', fmt: function (v) { return L.fmtNum(v, 1) + ' GB'; }, on: paint });
  L.range('isk-p', { obj: st, key: 'p', fmt: function (v) { return v + ' %'; }, on: paint });
  L.onLang(paint);
  var show = { n: fitN(8), ram: 8, m: 1 };
  scene(fig, function (c, dt) {
    var n = fitN(st.ram), g = Math.min(1, dt * 10), i;
    show.n += (n - show.n) * g;
    show.ram += (st.ram - show.ram) * g;
    show.m += (st.m - show.m) * g;
    var bx = 20, bw = 360, k = bw / show.ram;
    txt(c, 'RAM ' + st.ram + ' GB', 20, 14, INK, 'left', 12);
    txt(c, L.tr('procesa u memoriji: ', 'processes in memory: ') + n, 380, 14, COL.a, 'right', 12);
    box(c, bx, 26, bw, 32, 'rgba(201,214,226,.08)', DIM, 4, 1.2);
    rect(c, bx + 1, 27, OS * k - 2, 30, 'rgba(255,180,104,.85)');
    txt(c, 'OS', bx + OS * k / 2, 42.5, DARK, 'center', 12);
    for (i = 0; i < n; i++) {
      var x = bx + (OS + i * show.m) * k, w = show.m * k;
      if (x + w > bx + bw + 1) break;
      rect(c, x + (w > 4 ? 1 : 0.4), 27, w - (w > 4 ? 2 : 0.8), 30, i % 2 ? '#4fa9d2' : COL.a);
      if (w > 26) txt(c, 'P' + (i + 1), x + w / 2, 42.5, DARK, 'center', 11);
    }
    var mx = n <= 10 ? 10 : n <= 20 ? 20 : n <= 30 ? 30 : 60;
    var x0 = 54, x1 = 380, y0 = 212, y1 = 84;
    var X = function (v) { return x0 + (x1 - x0) * v / mx; }, Y = function (u) { return y0 - (y0 - y1) * u; };
    for (i = 0; i <= 4; i++) {
      line(c, x0, Y(i / 4), x1, Y(i / 4), i ? FAINT : DIM, 1);
      txt(c, i * 25 + ' %', x0 - 6, Y(i / 4), DIM, 'right', 11);
    }
    for (i = 0; i <= 5; i++) txt(c, String(mx * i / 5), X(mx * i / 5), y0 + 12, DIM, 'center', 11);
    txt(c, L.tr('iskorišćenost procesora U', 'processor utilization U'), x0 + 2, y1 - 11, COL.c, 'left', 11.5);
    txt(c, L.tr('broj procesa n', 'number of processes n'), x1, y0 + 28, INK, 'right', 11.5);
    c.save();
    c.strokeStyle = tint(COL.c, 0.9);
    c.lineWidth = 2.4;
    c.beginPath();
    for (i = 0; i <= 160; i++) {
      var v = mx * i / 160;
      if (i) c.lineTo(X(v), Y(util(v))); else c.moveTo(X(v), Y(util(v)));
    }
    c.stroke();
    c.restore();
    var u = util(show.n), px = X(Math.min(show.n, mx)), py = Y(u);
    line(c, px, y0, px, py, COL.f, 1.4, [4, 4]);
    line(c, x0, py, px, py, COL.f, 1.4, [4, 4]);
    c.fillStyle = COL.f;
    c.beginPath();
    c.arc(px, py, 6, 0, Math.PI * 2);
    c.fill();
    C.chipLabel(c, pc(util(n)) + ' %', clamp(px + 32, 90, 356), clamp(py + (u > 0.85 ? 20 : -16), 92, 200), COL.f, 12.5);
  });
}

function adrese() {
  var fig = $('lab-adrese');
  if (!fig) return;
  var BASE = { 1024: [5, 2, 9, null, 12, 1, 14, 7], 2048: [6, 1, null, 3], 4096: [2, 0] };
  var FREE = { 1024: 10, 2048: 4, 4096: 3 };
  var MAP = {};
  Object.keys(BASE).forEach(function (k) { MAP[k] = BASE[k].slice(); });
  var SEG = [
    { t: ['kod', 'code'], b: 1400, g: 1000, col: COL.a },
    { t: ['podaci', 'data'], b: 6300, g: 400, col: COL.b },
    { t: ['hip', 'heap'], b: 4300, g: 1100, col: COL.c },
    { t: ['stek', 'stack'], b: 3200, g: 900, col: COL.e }
  ];
  var st = { mode: 'page', v: 1024, la: 5300, g: 0, d: 640 };
  function cur() {
    var s = Math.floor(st.la / st.v), o = MAP[st.v][s];
    return { s: s, d: st.la - s * st.v, o: o, f: o == null ? null : o * st.v + st.la - s * st.v };
  }
  function paint() {
    if (!$('adr-load')) return;
    if (st.mode === 'page') {
      var k = cur();
      $('adr-load').disabled = k.o != null;
      var calc = 's = ⌊' + st.la + ' / ' + st.v + '⌋ = ' + k.s + ' · d = ' + st.la + ' − ' + k.s + '·' + st.v + ' = ' + k.d;
      if (k.o == null) read('lab-adrese', calc, L.tr('Promašaj stranice ' + k.s, 'Page fault on page ' + k.s), L.tr('Stranica je na disku. Klikni na „Dovedi stranicu sa diska”: OS će je staviti u slobodan okvir i ispraviti tabelu.', 'The page is on the disk. Click "Bring the page from disk": the OS will put it in a free frame and correct the table.'));
      else read('lab-adrese', calc, 'F = ' + k.o + '·' + st.v + ' + ' + k.d + ' = ' + k.f, L.tr('Stranica ' + k.s + ' je u okviru ' + k.o + '. Pomeraj ' + k.d + ' se samo prepisuje.', 'Page ' + k.s + ' is in frame ' + k.o + '. The offset ' + k.d + ' is simply copied.'));
    } else {
      var g = SEG[st.g], ok = st.d < g.g;
      read('lab-adrese',
        L.tr('Provera: ', 'Check: ') + st.d + (ok ? ' < ' : ' ≥ ') + g.g + (ok ? L.tr(' (dozvoljeno)', ' (allowed)') : L.tr(' (van segmenta)', ' (outside the segment)')),
        ok ? 'F = ' + g.b + ' + ' + st.d + ' = ' + (g.b + st.d) : L.tr('Greška: van granice', 'Fault: past the limit'),
        ok ? L.tr('Baza segmenta „' + g.t[0] + '” je ' + g.b + ', pa se na nju dodaje pomeraj.', 'The base of the segment "' + g.t[1] + '" is ' + g.b + ', and the offset is added to it.') : L.tr('Procesor ne pristupa memoriji. OS prekida program (segmentation fault) i tako čuva tuđe podatke.', 'The processor does not access memory. The OS stops the program (segmentation fault) and so protects other data.'));
    }
  }
  function modes() {
    fig.querySelectorAll('[data-adr]').forEach(function (e) { e.hidden = e.getAttribute('data-adr') !== st.mode; });
    paint();
  }
  seg('adr-mode', function (v) { st.mode = v; modes(); });
  seg('adr-size', function (v) { st.v = +v; paint(); });
  seg('adr-seg', function (v) { st.g = +v; paint(); });
  L.range('adr-la', { obj: st, key: 'la', on: paint });
  L.range('adr-off', { obj: st, key: 'd', on: paint });
  $('adr-load').addEventListener('click', function () {
    var k = cur();
    if (k.o != null) return;
    MAP[st.v][k.s] = FREE[st.v];
    paint();
  });
  L.onLang(paint);
  modes();
  var HUE = [COL.a, COL.b, COL.c, COL.d, COL.e, COL.f, '#7fd6c9', '#e89ac7'];
  scene(fig, function (c, dt, t) {
    var y0 = 32, H = 206, i, y;
    txt(c, L.tr('proces', 'process'), 50, 16, INK, 'center', 12);
    txt(c, L.tr('tabela', 'table'), 190, 16, INK, 'center', 12);
    txt(c, 'RAM', 342, 16, INK, 'center', 12);
    var flow = (t * 0.7) % 1;
    function link(x1, ya, x2, yb, col) {
      C.arrow(c, x1, ya, x2, yb, col, 2.2, 8);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(lerp(x1, x2, flow), lerp(ya, yb, flow), 2.8, 0, Math.PI * 2);
      c.fill();
    }
    if (st.mode === 'page') {
      var map = MAP[st.v], n = map.length, fr = 16384 / st.v, k = cur();
      var ph = H / n, fh = H / fr, rh = Math.min(24, H / n), ty = y0 + (H - rh * n) / 2;
      for (i = 0; i < n; i++) {
        y = y0 + i * ph;
        var on = i === k.s;
        box(c, 12, y + 1, 76, ph - 2, tint(HUE[i], on ? 0.75 : 0.22), on ? '#ffffff' : HUE[i], 3, on ? 2 : 1);
        txt(c, L.tr('str. ', 'page ') + i, 50, y + ph / 2, on ? DARK : '#ffffff', 'center', 11.5);
        var yy = ty + i * rh;
        box(c, 142, yy + 1, 96, rh - 2, on ? 'rgba(245,200,76,.22)' : 'rgba(201,214,226,.06)', on ? COL.f : FAINT, 3, on ? 2 : 1);
        txt(c, String(i), 160, yy + rh / 2 + 0.5, INK, 'center', 12);
        txt(c, '→', 184, yy + rh / 2, DIM, 'center', 12);
        txt(c, map[i] == null ? L.tr('disk', 'disk') : String(map[i]), 214, yy + rh / 2 + 0.5, map[i] == null ? COL.d : '#ffffff', 'center', 12);
      }
      for (i = 0; i < fr; i++) {
        var own = map.indexOf(i);
        y = y0 + i * fh;
        var hot = own >= 0 && own === k.s;
        box(c, 302, y + 0.7, 80, fh - 1.4, own >= 0 ? tint(HUE[own], hot ? 0.8 : 0.28) : 'rgba(201,214,226,.05)', hot ? '#ffffff' : own >= 0 ? HUE[own] : FAINT, 2, hot ? 2 : 0.9);
        txt(c, String(i), 297, y + fh / 2, DIM, 'right', 11);
        if (own >= 0) txt(c, L.tr('str. ', 'page ') + own, 342, y + fh / 2 + 0.3, hot ? DARK : '#ffffff', 'center', 11);
      }
      var ly = y0 + st.la / 8192 * H, ry = ty + k.s * rh + rh / 2;
      line(c, 12, ly, 22, ly, COL.f, 3);
      line(c, 78, ly, 88, ly, COL.f, 3);
      link(90, ly, 139, ry, COL.f);
      if (k.o != null) {
        var fy = y0 + k.f / 16384 * H;
        line(c, 302, fy, 312, fy, COL.f, 3);
        line(c, 372, fy, 382, fy, COL.f, 3);
        link(241, ry, 281, clamp(fy, y0 + 4, y0 + H - 4), COL.f);
      } else {
        txt(c, L.tr('nije', 'not'), 262, ry - 7, COL.d, 'center', 11.5);
        txt(c, L.tr('u RAM', 'in RAM'), 262, ry + 7, COL.d, 'center', 11.5);
      }
    } else {
      var tot = 3400, gap = 6, hh = H - 3 * gap, yA = y0, sel = SEG[st.g], bad = st.d >= sel.g, top = 0, rowH = 32, tY = 66;
      txt(c, L.tr('baza', 'base'), 178, tY - 12, DIM, 'center', 11);
      txt(c, L.tr('granica', 'limit'), 224, tY - 12, DIM, 'center', 11);
      box(c, 302, y0, 80, H, 'rgba(201,214,226,.05)', DIM, 3, 1);
      SEG.forEach(function (g, j) {
        var h = hh * g.g / tot, on = j === st.g, ry2 = tY + j * rowH;
        box(c, 12, yA, 76, h, tint(g.col, on ? 0.75 : 0.22), on ? '#ffffff' : g.col, 3, on ? 2 : 1);
        txt(c, tr(g.t), 50, yA + h / 2, on ? DARK : '#ffffff', 'center', 11.5);
        if (on) top = yA;
        yA += h + gap;
        box(c, 118, ry2 + 1, 134, rowH - 3, on ? 'rgba(245,200,76,.2)' : 'rgba(201,214,226,.06)', on ? COL.f : FAINT, 3, on ? 2 : 1);
        txt(c, tr(g.t), 124, ry2 + rowH / 2 - 0.5, g.col, 'left', 11);
        txt(c, String(g.b), 190, ry2 + rowH / 2 - 0.5, '#ffffff', 'center', 11.5);
        txt(c, String(g.g), 232, ry2 + rowH / 2 - 0.5, on && bad ? COL.d : '#ffffff', 'center', 11.5);
        var ya = y0 + g.b / 8000 * H, hb = g.g / 8000 * H;
        box(c, 303, ya, 78, hb, tint(g.col, on ? 0.75 : 0.28), on ? '#ffffff' : g.col, 2, on ? 1.8 : 0.9);
        txt(c, tr(g.t), 342, ya + hb / 2, on ? DARK : '#ffffff', 'center', 11);
        txt(c, String(g.b), 298, ya + 5, DIM, 'right', 11);
      });
      var hs = hh * sel.g / tot, la = top + Math.min(1.12, st.d / sel.g) * hs, my = tY + st.g * rowH + rowH / 2;
      line(c, 12, la, 22, la, bad ? COL.d : COL.f, 3);
      line(c, 78, la, 88, la, bad ? COL.d : COL.f, 3);
      link(90, la, 115, my, bad ? COL.d : COL.f);
      if (bad) {
        C.chipLabel(c, L.tr('pomeraj ≥ granica: STOP', 'offset ≥ limit: STOP'), 190, 222, COL.d, 12);
      } else {
        var fy2 = y0 + (sel.b + st.d) / 8000 * H;
        line(c, 303, fy2, 313, fy2, COL.f, 3);
        line(c, 371, fy2, 381, fy2, COL.f, 3);
        link(255, my, 300, fy2, COL.f);
      }
    }
  });
}

function klasteri() {
  var fig = $('lab-klasteri');
  if (!fig) return;
  var SIZES = [130, 45, 10, 200, 70, 3, 90, 25, 150, 6, 110, 38];
  var HUE = [COL.a, COL.b, COL.c, COL.e, COL.d, COL.f, '#7fd6c9', '#e89ac7'];
  var st = { v: 16, files: [], next: 0, sel: null, msg: null };
  function count() { return 2048 / st.v; }
  function used() {
    var u = [];
    st.files.forEach(function (f) { f.cl.forEach(function (x) { u[x] = f; }); });
    return u;
  }
  function runs(f) {
    var r = 1;
    for (var i = 1; i < f.cl.length; i++) if (f.cl[i] !== f.cl[i - 1] + 1) r++;
    return r;
  }
  function place(id, kb) {
    var need = Math.ceil(kb / st.v), u = used(), cl = [];
    for (var i = 0; i < count() && cl.length < need; i++) if (!u[i]) cl.push(i);
    if (cl.length < need) return false;
    st.files.push({ id: id, kb: kb, cl: cl, born: 0 });
    return true;
  }
  function relayout() {
    var old = st.files, lost = 0;
    st.files = [];
    old.forEach(function (f) { if (!place(f.id, f.kb)) lost++; });
    st.sel = null;
    return lost;
  }
  function add() {
    var kb = SIZES[st.next % SIZES.length];
    if (place(st.next + 1, kb)) {
      var f = st.files[st.files.length - 1], r = runs(f);
      st.next++;
      st.msg = r > 1
        ? ['Datoteka ' + f.id + ' (' + kb + ' KB) nije stala u jednu rupu, pa je u ' + r + ' dela.', 'File ' + f.id + ' (' + kb + ' KB) did not fit in one gap, so it is in ' + r + ' pieces.']
        : ['Upisana je datoteka ' + f.id + ' od ' + kb + ' KB: klastera ' + f.cl.length + '.', 'File ' + f.id + ' of ' + kb + ' KB was written: ' + f.cl.length + ' clusters.'];
    } else st.msg = ['Nema dovoljno slobodnih klastera za ' + kb + ' KB. Prvo nešto obriši.', 'There are not enough free clusters for ' + kb + ' KB. Delete something first.'];
  }
  function reset() {
    st.files = [];
    st.next = 0;
    st.sel = null;
    for (var i = 0; i < 6; i++) add();
    st.msg = ['Klikni na datoteku na mapi, pa na „Obriši datoteku”. Zatim upiši novu.', 'Click a file on the map, then "Delete a file". After that write a new one.'];
  }
  function paint() {
    var data = 0, cl = 0, fr = 0;
    st.files.forEach(function (f) { data += f.kb; cl += f.cl.length; if (runs(f) > 1) fr++; });
    var occ = cl * st.v, lost = occ - data;
    read('lab-klasteri',
      L.tr('Datoteka: ' + st.files.length + ' · podataka: ' + data + ' KB · klastera: ' + cl + ' od ' + count() + ' · rasutih: ' + fr, 'Files: ' + st.files.length + ' · data: ' + data + ' KB · clusters: ' + cl + ' of ' + count() + ' · fragmented: ' + fr),
      L.tr('Izgubljeno: ' + lost + ' KB', 'Lost: ' + lost + ' KB') + (occ ? ' (' + L.fmtNum(100 * lost / occ, 0) + ' %)' : ''),
      tr(st.msg));
  }
  seg('kl-size', function (v) {
    st.v = +v;
    var lost = relayout();
    st.msg = lost ? ['Sa ovolikim klasterima neke datoteke više ne staju: ' + lost + '.', 'With clusters this large some files no longer fit: ' + lost + '.'] : ['Iste datoteke, drugi klasteri. Uporedi izgubljen prostor.', 'The same files, different clusters. Compare the lost space.'];
    paint();
  });
  $('kl-add').addEventListener('click', function () { add(); paint(); });
  $('kl-del').addEventListener('click', function () {
    if (!st.files.length) { st.msg = ['Disk je već prazan.', 'The disk is already empty.']; paint(); return; }
    var i = st.sel ? st.files.indexOf(st.sel) : Math.floor(st.files.length / 3);
    var f = st.files.splice(i, 1)[0];
    st.sel = null;
    st.msg = ['Obrisana je datoteka ' + f.id + '. Na njenom mestu je ostala rupa od ' + f.cl.length * st.v + ' KB.', 'File ' + f.id + ' was deleted. A gap of ' + f.cl.length * st.v + ' KB is left in its place.'];
    paint();
  });
  $('kl-defrag').addEventListener('click', function () {
    relayout();
    st.msg = ['Svaka datoteka je sada u jednom delu, a slobodan prostor je spojen. Izgubljen prostor se nije promenio.', 'Every file is now in one piece and the free space is joined. The lost space has not changed.'];
    paint();
  });
  $('kl-reset').addEventListener('click', function () { reset(); paint(); });
  L.onLang(paint);
  reset();
  paint();
  function geo() {
    var cols = st.v === 4 ? 32 : st.v === 16 ? 16 : 8;
    return { cols: cols, s: 384 / cols };
  }
  var sc = scene(fig, function (c, dt, t) {
    var g = geo(), u = used(), n = count(), i;
    st.files.forEach(function (f) { f.born = Math.min(1, f.born + dt * 2.2); });
    for (i = 0; i < n; i++) {
      var x = 8 + (i % g.cols) * g.s, y = 8 + Math.floor(i / g.cols) * g.s, f = u[i], m = g.s > 20 ? 1.5 : 0.7;
      box(c, x + m, y + m, g.s - 2 * m, g.s - 2 * m, 'rgba(201,214,226,.06)', FAINT, g.s > 20 ? 4 : 2, 0.8);
      if (!f) continue;
      var at = f.cl.indexOf(i), h = HUE[(f.id - 1) % 8], full = at < f.cl.length - 1 ? 1 : (f.kb - (f.cl.length - 1) * st.v) / st.v;
      if (at / f.cl.length > f.born) continue;
      var hh = (g.s - 2 * m) * full;
      box(c, x + m, y + m, g.s - 2 * m, g.s - 2 * m, tint(h, 0.18), f === st.sel ? '#ffffff' : h, g.s > 20 ? 4 : 2, f === st.sel ? 2 : 0.8);
      rect(c, x + m, y + m + (g.s - 2 * m - hh), g.s - 2 * m, hh, tint(h, 0.85));
      if (g.s > 20) txt(c, String(f.id), x + g.s / 2, y + g.s / 2 + 0.5, full > 0.55 ? DARK : '#ffffff', 'center', g.s > 40 ? 14 : 11);
      if (runs(f) > 1) {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(x + g.s - m - (g.s > 20 ? 4 : 2.4), y + m + (g.s > 20 ? 4 : 2.4), g.s > 20 ? 2.4 : 1.6, 0, Math.PI * 2);
        c.fill();
      }
    }
    txt(c, L.tr('● deo rasute datoteke', '● part of a fragmented file'), 10, 216, '#ffffff', 'left', 11.5);
    txt(c, L.tr('tamno: neiskorišćen ostatak', 'dark: unused remainder'), 390, 216, INK, 'right', 11.5);
    var s = st.sel;
    txt(c, s ? L.tr('Izabrana: datoteka ' + s.id + ', ' + s.kb + ' KB, klastera ' + s.cl.length, 'Selected: file ' + s.id + ', ' + s.kb + ' KB, clusters ' + s.cl.length) : L.tr('Klikni na mapu da izabereš datoteku', 'Click the map to choose a file'), 200, 237, s ? COL.f : DIM, 'center', 12);
  });
  sc.cv.style.cursor = 'pointer';
  sc.cv.addEventListener('click', function (e) {
    var r = sc.cv.getBoundingClientRect(), p = local(sc, e.clientX - r.left, e.clientY - r.top), g = geo();
    var col = Math.floor((p[0] - 8) / g.s), row = Math.floor((p[1] - 8) / g.s);
    var i = row * g.cols + col, f = col >= 0 && col < g.cols && row >= 0 && i < count() ? used()[i] : null;
    st.sel = f && f !== st.sel ? f : null;
  });
}

function dozvole() {
  var fig = $('lab-dozvole');
  if (!fig) return;
  var KEYS = ['u', 'g', 'o'], BITS = [['r', 4], ['w', 2], ['x', 1]];
  var st = { v: [6, 4, 4], kind: 'f', err: false };
  function sym() {
    return (st.kind === 'd' ? 'd' : '-') + st.v.map(function (n) {
      return BITS.map(function (b) { return n & b[1] ? b[0] : '-'; }).join('');
    }).join('');
  }
  function note() {
    var u = st.v[0], g = st.v[1], o = st.v[2], d = st.kind === 'd';
    if (st.err) return ['Upiši tačno tri cifre od 0 do 7, na primer 644.', 'Type exactly three digits from 0 to 7, for example 644.'];
    if (o & 2) return d
      ? ['Pazi: svako može da pravi i briše datoteke u ovoj fascikli, i tuđe.', 'Careful: anyone can create and delete files in this folder, including other people\'s.']
      : ['Pazi: svako na računaru može da izmeni ovu datoteku.', 'Careful: anyone on the computer can change this file.'];
    if (d && [u, g, o].some(function (n) { return n & 4 && !(n & 1); })) return ['Neko ima r bez x: vidi imena, ali ne može da uđe ni da otvori datoteke. Kod fascikle r i x skoro uvek idu zajedno.', 'Someone has r without x: they see the names but cannot go in or open the files. For a folder, r and x almost always go together.'];
    if (!d && [u, g, o].some(function (n) { return n & 1 && !(n & 4); })) return ['Neko ima x bez r. Program će moći da pokrene, ali skriptu neće: ljuska mora i da je pročita.', 'Someone has x without r. They can run a compiled program but not a script: the shell also has to read it.'];
    if (!(u & 4) && (g & 4 || o & 4)) return ['Zanimljivo: vlasnik ima manje prava od drugih. Za njega važi samo prva grupa slova, ali uvek može sebi da vrati prava.', 'Interesting: the owner has fewer rights than others. Only the first group of letters applies to them, but they can always give themselves the rights back.'];
    if (!d && u & 1) return ['Pravo x je potrebno samo programima i skriptama. Običnom dokumentu ne treba.', 'The x right is needed only for programs and scripts. An ordinary document does not need it.'];
    if (o === 0) return ['Ostali nemaju nikakva prava. Dobar izbor za poverljive podatke.', 'Others have no rights at all. A good choice for confidential data.'];
    return ['Vlasnik menja, ostali samo čitaju: uobičajen izbor za dokumente.', 'The owner makes changes and others only read: the usual choice for documents.'];
  }
  function cell(ok) { return '<td class="' + (ok ? 'yes' : 'no') + '">' + (ok ? both(['da', 'yes']) : both(['ne', 'no'])) + '</td>'; }
  function paint(skip) {
    st.v.forEach(function (n, i) {
      BITS.forEach(function (b) { $('dz-' + KEYS[i] + b[0]).checked = !!(n & b[1]); });
    });
    var num = st.v.join(''), d = st.kind === 'd';
    if (!skip) $('dz-oct').value = num;
    $('dz-oct').setAttribute('aria-invalid', st.err ? 'true' : 'false');
    $('dz-sym').textContent = sym();
    $('dz-cmd').textContent = 'chmod ' + num + (d ? ' zadaci' : ' skripta.sh');
    var head = d ? [['vidi spisak', 'sees the list'], ['ulazi', 'goes in'], ['pravi i briše', 'creates and deletes']] : [['čita', 'reads'], ['menja', 'changes'], ['pokreće', 'runs']];
    var who = [['ana', ['vlasnik', 'owner']], ['marko', ['grupa ucenici', 'group ucenici']], ['gost', ['ostali', 'others']]];
    $('dz-who').innerHTML = '<div class="tbl-wrap"><table class="scale free os-t os-who"><thead><tr><th>' + both(['Ko', 'Who']) + '</th>' + head.map(function (h) { return '<th>' + both(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + who.map(function (w, i) {
      var n = st.v[i];
      var can = d ? [n & 4, n & 1, (n & 3) === 3] : [n & 4, n & 2, n & 1];
      return '<tr><td><b>' + w[0] + '</b> <small>' + both(w[1]) + '</small></td>' + can.map(cell).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
    $('lab-dozvole-note').textContent = tr(note());
  }
  KEYS.forEach(function (k, i) {
    BITS.forEach(function (b) {
      $('dz-' + k + b[0]).addEventListener('change', function (e) {
        st.v[i] = e.target.checked ? st.v[i] | b[1] : st.v[i] & ~b[1];
        st.err = false;
        paint();
      });
    });
  });
  function setOct(s, skip) {
    if (/^[0-7]{3}$/.test(s)) {
      st.v = s.split('').map(Number);
      st.err = false;
    } else st.err = true;
    paint(skip);
  }
  $('dz-oct').addEventListener('input', function (e) { setOct(e.target.value.trim(), true); });
  fig.querySelectorAll('[data-oct]').forEach(function (b) {
    b.addEventListener('click', function () { setOct(b.getAttribute('data-oct')); });
  });
  seg('dz-kind', function (v) { st.kind = v; paint(); });
  L.onLang(function () { paint(true); });
  paint();
}

function meta() {
  var fig = $('lab-meta');
  if (!fig) return;
  var inf = $('lab-meta-info'), st, msg, pick = null, hot = {};
  function clock(m) { var h = Math.floor(m / 60), x = m % 60; return (h < 10 ? '0' : '') + h + ':' + (x < 10 ? '0' : '') + x; }
  function stamp(t) { return (t.d) + '. 12. ' + clock(t.m); }
  function lsTime(t) { return 'Dec ' + t.d + ' ' + clock(t.m); }
  function after(a, b) { return a.d * 1440 + a.m >= b.d * 1440 + b.m; }
  function reset() {
    st = {
      now: 640, name: 'izvestaj.txt', perm: '-rw-r--r--', links: 1, size: 1240, inode: 262310,
      a: { d: 21, m: 1022 }, m: { d: 22, m: 615 }, c: { d: 22, m: 615 }, birth: { d: 20, m: 510 }, hard: null, copy: null
    };
    pick = null;
    hot = {};
    msg = [['Red iz komande ls -l', 'A line from ls -l'], ['Klikni na bilo koji deo reda ili uradi nešto sa datotekom.', 'Click any part of the line, or do something with the file.']];
    paint();
  }
  var PART = {
    perm: [['Vrsta i dozvole', 'Type and permissions'], ['Prvo mesto je vrsta: crtica znači obična datoteka. Zatim idu prava vlasnika, grupe i ostalih.', 'The first place is the type: a dash means an ordinary file. Then come the rights of the owner, the group and others.']],
    links: [['Broj čvrstih veza', 'Number of hard links'], ['Koliko imena pokazuje na isti zapis. Podaci se brišu tek kad ovaj broj padne na nulu.', 'How many names point to the same record. The data are deleted only when this number falls to zero.']],
    owner: [['Vlasnik', 'Owner'], ['Korisnik kome datoteka pripada. Samo on i administrator mogu da menjaju dozvole.', 'The user the file belongs to. Only they and the administrator can change its permissions.']],
    group: [['Grupa', 'Group'], ['Za članove ove grupe važe srednja tri slova dozvola.', 'The middle three letters of the permissions apply to members of this group.']],
    size: [['Veličina u bajtovima', 'Size in bytes'], ['Koliko sadržaj stvarno ima. Na disku zauzima ceo klaster, dakle 4 KB.', 'How big the content really is. On the disk it takes a whole cluster, that is 4 KB.']],
    time: [['Vreme izmene (mtime)', 'Modification time (mtime)'], ['Kad je sadržaj poslednji put promenjen. Ostala vremena prikazuje komanda stat.', 'When the content was last changed. The stat command shows the other times.']],
    name: [['Ime', 'Name'], ['Ime se ne čuva u zapisu datoteke, nego u fascikli, uz broj zapisa (inode).', 'The name is not stored in the file\'s record but in the folder, next to the record number (inode).']]
  };
  function tick() { st.now += 7; return { d: 22, m: st.now }; }
  function touchRead(t) {
    if (after(st.m, st.a) || after(st.c, st.a)) { st.a = t; return true; }
    return false;
  }
  var ACT = {
    read: function () {
      var t = tick();
      if (touchRead(t)) { hot = { a: 1 }; msg = [['Promenio se samo atime', 'Only atime changed'], ['Čitanje ne menja sadržaj, pa mtime i veličina ostaju isti.', 'Reading does not change the content, so mtime and the size stay the same.']]; }
      else { hot = {}; msg = [['Ništa se nije promenilo', 'Nothing changed'], ['Da bi štedeo disk, Linux upisuje atime samo ako je datoteka u međuvremenu menjana ili je prošao ceo dan (opcija relatime).', 'To spare the disk, Linux records atime only if the file has been changed in the meantime or a whole day has passed (the relatime option).']]; }
    },
    write: function () {
      var t = tick();
      st.m = t; st.c = t; st.size += 85;
      hot = { m: 1, c: 1, size: 1 };
      msg = [['Promenili su se veličina, mtime i ctime', 'The size, mtime and ctime changed'], ['Sadržaj je izmenjen, a time i podaci o njemu. Bekap program po novom mtime zna da treba ponovo da kopira datoteku.', 'The content was changed, and so were the data about it. From the new mtime a backup program knows it must copy the file again.']];
    },
    chmod: function () {
      st.c = tick(); st.perm = '-rw-r-----';
      hot = { c: 1, perm: 1 };
      msg = [['Promenili su se dozvole i ctime', 'The permissions and ctime changed'], ['Sadržaj je isti, pa mtime ostaje. Zato ctime nije vreme nastanka, nego vreme promene metapodataka.', 'The content is the same, so mtime stays. That is why ctime is not the creation time but the time the metadata changed.']];
    },
    rename: function () {
      st.c = tick(); st.name = st.name === 'izvestaj.txt' ? 'konacno.txt' : 'izvestaj.txt';
      hot = { c: 1, name: 1 };
      msg = [['Promenili su se ime i ctime', 'The name and ctime changed'], ['Ime je izmenjeno u fascikli. Broj zapisa (inode) je isti, pa je to i dalje ista datoteka.', 'The name was changed in the folder. The record number (inode) is the same, so it is still the same file.']];
    },
    link: function () {
      if (st.hard) { hot = {}; msg = [['Veza već postoji', 'The link already exists'], ['Oba imena pokazuju na isti zapis. Izmeni datoteku i videćeš da se menjaju oba reda.', 'Both names point to the same record. Change the file and you will see both lines change.']]; return; }
      st.c = tick(); st.hard = 'veza.txt'; st.links = 2;
      hot = { c: 1, links: 1 };
      msg = [['Dva imena, jedan zapis', 'Two names, one record'], ['Broj veza je sada 2, a prostor na disku je isti. Kad obrišeš jedno ime, datoteka ostaje pod drugim.', 'The number of links is now 2 and the disk space is the same. If you delete one name, the file stays under the other.']];
    },
    copy: function () {
      var t = tick(), read = touchRead(t);
      st.copy = { inode: 262377, perm: st.perm, size: st.size, t: t };
      hot = read ? { a: 1, copy: 1 } : { copy: 1 };
      msg = [['Nova datoteka, nov zapis', 'A new file, a new record'], ['Kopija ima svoj inode i svoja vremena. Original je samo pročitan. Da se vremena sačuvaju, koristi cp -p.', 'The copy has its own inode and its own times. The original was only read. To keep the times, use cp -p.']];
    }
  };
  function part(k, v) { return '<button type="button" data-part="' + k + '" aria-pressed="' + (pick === k) + '"' + (hot[k] || (k === 'time' && hot.m) ? ' class="hot"' : '') + '>' + v + '</button>'; }
  function paint() {
    var row = [part('perm', st.perm), part('links', st.links), part('owner', 'ana'), part('group', 'ucenici'), part('size', st.size), part('time', lsTime(st.m)), part('name', st.name)].join(' ');
    var more = '';
    if (st.hard) more += '<p>' + [st.perm, st.links, 'ana', 'ucenici', st.size, lsTime(st.m), st.hard].join(' ') + '</p>';
    if (st.copy) more += '<p' + (hot.copy ? ' class="hot"' : '') + '>' + [st.copy.perm, 1, 'ana', 'ucenici', st.copy.size, lsTime(st.copy.t), 'kopija.txt'].join(' ') + '</p>';
    $('mt-line').innerHTML = '<p class="os-cmd">$ ls -l</p><div class="os-parts">' + row + '</div>' + more;
    var rows = [
      ['inode', ['broj zapisa', 'record number'], String(st.inode)],
      ['size', ['veličina', 'size'], st.size + ' B'],
      ['disk', ['zauzeto na disku', 'space on disk'], '4 KB'],
      ['a', ['atime, poslednje čitanje', 'atime, last read'], stamp(st.a)],
      ['m', ['mtime, izmena sadržaja', 'mtime, content changed'], stamp(st.m)],
      ['c', ['ctime, izmena metapodataka', 'ctime, metadata changed'], stamp(st.c)],
      ['birth', ['nastanak', 'created'], stamp(st.birth)]
    ];
    if (st.copy) rows.push(['copy', ['kopija.txt, broj zapisa', 'kopija.txt, record number'], String(st.copy.inode)]);
    $('mt-card').innerHTML = '<p class="os-cmd">$ stat ' + st.name + '</p><dl>' + rows.map(function (r) {
      return '<div' + (hot[r[0]] ? ' class="hot"' : '') + '><dt>' + both(r[1]) + '</dt><dd>' + r[2] + '</dd></div>';
    }).join('') + '</dl>';
    info(inf, 0, msg[0], msg[1]);
  }
  $('mt-line').addEventListener('click', function (e) {
    var b = e.target.closest('[data-part]');
    if (!b) return;
    pick = b.getAttribute('data-part');
    hot = {};
    msg = PART[pick];
    paint();
    var again = $('mt-line').querySelector('[data-part="' + pick + '"]');
    if (again) again.focus({ preventScroll: true });
  });
  $('mt-act').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    pick = null;
    ACT[b.getAttribute('data-act')]();
    paint();
  });
  $('mt-reset').addEventListener('click', reset);
  reset();
}

function ui() {
  var fig = $('lab-ui');
  if (!fig) return;
  var N = 12, st = { mode: 'poll', g: 10, p: 0 };
  function total() { return N * st.g; }
  function cost() { return st.mode === 'poll' ? total() : st.mode === 'int' ? N * 2 : 4; }
  function busyAt(t) {
    if (st.mode === 'poll') return true;
    if (st.mode === 'int') return t >= st.g && t % st.g < 2 || t >= total();
    return t < 2 || t >= total();
  }
  var NOTE = {
    poll: ['Procesor sve vreme pita „je li gotovo?” i ne radi ništa drugo. Sporiji uređaj znači samo više pitanja.', 'The processor keeps asking "is it ready?" and does nothing else. A slower device just means more questions.'],
    int: ['Uređaj javlja svaki podatak posebno. Za tastaturu je to odlično, a kod brzog uređaja prekidi pojedu procesor.', 'The device reports every item separately. That is great for a keyboard, but with a fast device the interrupts eat up the processor.'],
    dma: ['Procesor samo zada posao i dobije jedan prekid na kraju. Zato disk i mrežna kartica koriste DMA.', 'The processor only sets up the job and gets one interrupt at the end. That is why disks and network cards use DMA.']
  };
  function paint() {
    var T = total() + (st.mode === 'poll' ? 0 : 2), w = cost(), u = st.mode === 'poll' ? 0 : (T - w) / T;
    read('lab-ui',
      L.tr('Ukupno otkucaja: ' + T + ' · na uređaj: ' + (st.mode === 'poll' ? T : w), 'Total ticks: ' + T + ' · for the device: ' + (st.mode === 'poll' ? T : w)),
      L.tr('Korisnog rada: ', 'Useful work: ') + L.fmtNum(u * 100, 0) + ' %',
      tr(NOTE[st.mode]));
  }
  L.range('ui-gap', { obj: st, key: 'g', fmt: function (v) { return v + ' ' + L.tr('otk.', 'ticks'); }, on: function () { st.p = 0; paint(); } });
  seg('ui-mode', function (v) { st.mode = v; st.p = 0; paint(); });
  $('ui-run').addEventListener('click', function () { st.p = 0; });
  L.onLang(paint);
  paint();
  scene(fig, function (c, dt, t) {
    var T = total() + (st.mode === 'poll' ? 0 : 2), i;
    st.p = Math.min(T, st.p + dt * T / 9);
    var end = st.p >= T, tick = Math.floor(st.p), busy = !end && busyAt(tick);
    var got = Math.min(N, Math.floor(st.p / st.g));
    box(c, 14, 14, 104, 58, tint(COL.c, 0.16), COL.c, 8, 1.6);
    txt(c, L.tr('uređaj', 'device'), 66, 32, '#ffffff', 'center', 12.5);
    txt(c, got + ' / ' + N, 66, 54, COL.c, 'center', 13);
    var col = end ? DIM : busy ? COL.b : COL.a;
    box(c, 148, 14, 118, 58, tint(busy ? COL.b : COL.a, end ? 0.08 : 0.25), col, 8, 2);
    txt(c, L.tr('procesor', 'processor'), 207, 32, '#ffffff', 'center', 12.5);
    var say = end ? ['gotovo', 'done'] : st.mode === 'poll' ? (tick % st.g === 0 && tick > 0 ? ['preuzima', 'takes data'] : ['„gotovo?”', '"ready?"']) : busy ? (st.mode === 'dma' ? (tick < 2 ? ['zadaje DMA', 'sets up DMA'] : ['prekid', 'interrupt']) : ['prekid', 'interrupt']) : ['svoj posao', 'own work'];
    txt(c, tr(say), 207, 54, col === DIM ? INK : col, 'center', 12);
    box(c, 296, 14, 90, 58, 'rgba(201,214,226,.07)', DIM, 8, 1.4);
    txt(c, 'RAM', 341, 27, INK, 'center', 11.5);
    for (i = 0; i < N; i++) box(c, 306 + (i % 6) * 12, 38 + Math.floor(i / 6) * 14, 9, 11, i < got ? COL.c : null, i < got ? null : DIM, 2, 1);
    if (!end) {
      if (st.mode === 'poll') {
        var a = Math.sin(t * 14) > 0;
        if (a) C.arrow(c, 146, 38, 121, 38, COL.b, 2, 7); else C.arrow(c, 121, 50, 146, 50, COL.d, 2, 7);
      } else if (st.mode === 'int' && busy) C.arrow(c, 120, 43, 146, 43, COL.f, 3, 9);
      else if (st.mode === 'dma') {
        c.save();
        c.setLineDash([5, 4]);
        c.lineDashOffset = -t * 26;
        c.strokeStyle = COL.c;
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(66, 74);
        c.lineTo(66, 92);
        c.lineTo(341, 92);
        c.lineTo(341, 74);
        c.stroke();
        c.restore();
        C.chipLabel(c, 'DMA', 207, 92, COL.c, 11.5);
      }
    }
    var x0 = 14, W = 372, k = W / T, x;
    txt(c, L.tr('podaci sa uređaja', 'data from the device'), x0, 116, COL.c, 'left', 11.5);
    line(c, x0, 142, x0 + W, 142, FAINT, 1);
    for (i = 1; i <= N; i++) {
      x = x0 + i * st.g * k;
      if (i * st.g <= st.p) C.arrow(c, x, 126, x, 141, COL.c, 2, 6);
      else line(c, x, 137, x, 142, FAINT, 1.5);
    }
    txt(c, L.tr('čime je zauzet procesor', 'what the processor is doing'), x0, 162, INK, 'left', 11.5);
    rect(c, x0, 172, W, 36, 'rgba(201,214,226,.07)');
    var s0 = 0, state = busyAt(0);
    for (i = 1; i <= T; i++) {
      var nb = i < T ? busyAt(i) : null;
      if (nb !== state) {
        var to = Math.min(i, st.p);
        if (to > s0) rect(c, x0 + s0 * k, 172, (to - s0) * k, 36, state ? COL.b : COL.a);
        s0 = i;
        state = nb;
      }
    }
    line(c, x0 + st.p * k, 166, x0 + st.p * k, 214, '#ffffff', 1.8);
    rect(c, 14, 226, 11, 11, COL.a);
    txt(c, L.tr('koristan rad', 'useful work'), 30, 232, INK, 'left', 11.5);
    rect(c, 146, 226, 11, 11, COL.b);
    txt(c, L.tr('posao oko uređaja', 'work for the device'), 162, 232, INK, 'left', 11.5);
  });
}

function inst() {
  var fig = $('lab-inst');
  if (!fig) return;
  var TASK = {
    gpu: [
      { t: ['Zapiši model kartice i verziju Windowsa', 'Write down the card model and Windows version'], n: [] },
      { t: ['Preuzmi drajver sa sajta proizvođača', 'Download the driver from the maker\'s site'], n: [0], w: ['Koji drajver? Prvo moraš da znaš tačan model i verziju sistema.', 'Which driver? First you must know the exact model and system version.'] },
      { t: ['Napravi tačku vraćanja', 'Create a restore point'], n: [] },
      { t: ['Pokreni instalaciju drajvera', 'Run the driver installer'], n: [1, 2], w: ['Još nije vreme: treba ti preuzet drajver i tačka vraćanja za slučaj da nešto krene naopako.', 'Not yet: you need the downloaded driver and a restore point in case something goes wrong.'] },
      { t: ['Ponovo pokreni računar', 'Restart the computer'], n: [3], w: ['Ponovno pokretanje ima smisla tek kad je drajver instaliran.', 'A restart makes sense only after the driver is installed.'] },
      { t: ['Proveri Upravljač uređajima i probaj karticu', 'Check Device Manager and try the card'], n: [4], w: ['Provera ide na kraju, kad novi drajver zaista radi.', 'The check comes last, when the new driver is really running.'] }
    ],
    prn: [
      { t: ['Pročitaj uputstvo: šta ide prvo, kabl ili program', 'Read the manual: what goes first, the cable or the software'], n: [] },
      { t: ['Stavi papir i boju i uključi štampač u struju', 'Load paper and ink and plug the printer into power'], n: [] },
      { t: ['Poveži štampač USB kablom', 'Connect the printer with a USB cable'], n: [0, 1], w: ['Prvo pročitaj uputstvo i uključi štampač. Nekima program mora da se instalira pre kabla.', 'First read the manual and power the printer on. Some need the software installed before the cable.'] },
      { t: ['Sačekaj da Windows sam nađe drajver', 'Wait for Windows to find the driver itself'], n: [2], w: ['Windows ne može da prepozna štampač koji još nije povezan.', 'Windows cannot recognise a printer that is not connected yet.'] },
      { t: ['Sa sajta proizvođača dodaj ono što nedostaje', 'Add what is missing from the maker\'s site'], n: [3], w: ['Prvo vidi šta je Windows sam uradio, pa dodaj samo ono što nedostaje, npr. skener.', 'First see what Windows did by itself, then add only what is missing, for example the scanner.'] },
      { t: ['Odštampaj probnu stranicu', 'Print a test page'], n: [4], w: ['Probna stranica je poslednja provera, kad je drajver na mestu.', 'The test page is the last check, once the driver is in place.'] }
    ]
  };
  var MIX = { gpu: [3, 0, 5, 2, 4, 1], prn: [4, 2, 5, 1, 3, 0] };
  var st;
  function reset(task) { st = { task: task, done: [], bad: 0, hint: null, last: -1 }; paint(); }
  function paint() {
    var T = TASK[st.task], full = st.done.length === T.length;
    $('in-done').innerHTML = st.done.map(function (i) { return '<li>' + both(T[i].t) + '</li>'; }).join('') || '<li class="empty">' + both(['Ovde se ređaju koraci', 'The steps line up here']) + '</li>';
    $('in-pool').innerHTML = MIX[st.task].filter(function (i) { return st.done.indexOf(i) < 0; }).map(function (i) { return '<button type="button" class="' + (i === st.last ? 'bad' : '') + '" data-i="' + i + '">' + both(T[i].t) + '</button>'; }).join('');
    read('lab-inst',
      L.tr('Pogrešnih pokušaja: ' + st.bad, 'Wrong tries: ' + st.bad),
      full ? st.bad ? L.tr('Gotovo!', 'Done!') : L.tr('Bez greške!', 'No mistakes!') : L.tr('Korak ' + (st.done.length + 1) + ' od ' + T.length, 'Step ' + (st.done.length + 1) + ' of ' + T.length),
      full ? L.tr('Kad znaš zašto je redosled baš takav, ne moraš da ga učiš napamet.', 'When you know why the order is like this, you do not have to learn it by heart.') : st.hint ? tr(st.hint) : L.tr('Šta radiš sledeće?', 'What do you do next?'));
  }
  $('in-pool').addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]');
    if (!b) return;
    var i = +b.getAttribute('data-i'), x = TASK[st.task][i];
    if (x.n.every(function (k) { return st.done.indexOf(k) >= 0; })) { st.done.push(i); st.hint = null; st.last = -1; }
    else { st.bad++; st.hint = x.w; st.last = i; }
    paint();
    var f = $('in-pool').querySelector(st.last >= 0 ? '[data-i="' + st.last + '"]' : 'button') || $('in-reset');
    f.focus({ preventScroll: true });
  });
  seg('in-task', reset);
  $('in-reset').addEventListener('click', function () { reset(st.task); });
  L.onLang(function () { paint(); });
  reset('gpu');
}

function upravljac() {
  var fig = $('lab-upravljac');
  if (!fig) return;
  var DEV = [
    { n: ['Grafička kartica', 'Graphics card'], ic: '!', code: 'Windows has stopped this device because it has reported problems. (Code 43)', more: ['Kartica je do juče radila bez greške.', 'The card worked without errors until yesterday.'],
      o: [[['Deinstaliraj drajver i instaliraj ga ponovo', 'Uninstall the driver and install it again'], 1, ['Drajver je bio oštećen. Ako se kod 43 vrati, sledeći sumnjivac je sama kartica.', 'The driver was damaged. If code 43 comes back, the card itself is the next suspect.']], [['Odmah kupi novu karticu', 'Buy a new card at once'], 0, ['Prerano. Prvo se isključuje softver, a tek onda sumnja na hardver.', 'Too soon. First rule out the software, and only then suspect the hardware.']], [['Uključi uređaj (Enable device)', 'Enable the device'], 0, ['Uređaj nije isključen. To bi bio kod 22.', 'The device is not disabled. That would be code 22.']]] },
    { n: ['Unknown device', 'Unknown device'], ic: '?', code: 'The drivers for this device are not installed. (Code 28)', more: ['Windows je tek instaliran.', 'Windows has just been installed.'],
      o: [[['Vrati prethodni drajver (Roll Back)', 'Roll back the driver'], 0, ['Nema na šta da se vrati: drajver nikad nije ni bio instaliran.', 'There is nothing to go back to: a driver was never installed.']], [['Nađi Hardware ID i instaliraj drajver', 'Find the Hardware ID and install the driver'], 1, ['Tačno. Oznake VEN i DEV govore ko je proizvođač i koji je model.', 'Correct. The VEN and DEV codes tell you the maker and the model.']], [['Priključi uređaj', 'Connect the device'], 0, ['Već je priključen, čim ga Windows vidi.', 'It is already connected, since Windows can see it.']]] },
    { n: ['Wi‑Fi adapter', 'Wi‑Fi adapter'], ic: '↓', code: 'This device is disabled. (Code 22)', more: ['Na ikonici je strelica nadole.', 'The icon shows a down arrow.'],
      o: [[['Preuzmi nov drajver', 'Download a new driver'], 0, ['Drajver je ispravan. Uređaj je samo isključen.', 'The driver is fine. The device is just disabled.']], [['Deinstaliraj drajver', 'Uninstall the driver'], 0, ['Bez potrebe. Kod 22 znači samo da je neko isključio uređaj.', 'No need. Code 22 only means that someone disabled the device.']], [['Uključi uređaj (Enable device)', 'Enable the device'], 1, ['Tačno. Jedan klik i mreža radi.', 'Correct. One click and the network works.']]] },
    { n: ['Zvučna kartica', 'Sound card'], ic: '!', code: 'This device cannot start. (Code 10)', more: ['Drajver je juče ažuriran. Pre toga je zvuk radio.', 'The driver was updated yesterday. Sound worked before that.'],
      o: [[['Vrati prethodni drajver (Roll Back)', 'Roll back the driver'], 1, ['Tačno. Poslednja promena je bila ažuriranje, pa se ono poništava.', 'Correct. The last change was the update, so you undo it.']], [['Pojačaj zvuk', 'Turn up the volume'], 0, ['Uređaj uopšte nije pokrenut, pa jačina zvuka nije važna.', 'The device has not started at all, so the volume does not matter.']], [['Uključi uređaj (Enable device)', 'Enable the device'], 0, ['Nije isključen. Pokušao je da se pokrene i nije uspeo.', 'It is not disabled. It tried to start and failed.']]] },
    { n: ['Veb-kamera', 'Webcam'], ic: '×', code: 'Currently, this hardware device is not connected to the computer. (Code 45)', more: ['Kamera se vidi samo kad je uključeno „Show hidden devices”.', 'The camera is visible only with "Show hidden devices" on.'],
      o: [[['Ponovo instaliraj drajver', 'Reinstall the driver'], 0, ['Drajver ne može da pomogne uređaju koji nije tu.', 'A driver cannot help a device that is not there.']], [['Priključi kameru u USB', 'Plug the camera into USB'], 1, ['Tačno. Ako se i dalje ne vidi, probaj drugi port ili kabl.', 'Correct. If it still does not show, try another port or cable.']], [['Ažuriraj BIOS', 'Update the BIOS'], 0, ['BIOS nema veze sa izvađenim kablom.', 'The BIOS has nothing to do with an unplugged cable.']]] },
    { n: ['Skener', 'Scanner'], ic: '!', code: 'Windows cannot verify the digital signature for the drivers required for this device. (Code 52)', more: ['Drajver je preuzet sa nepoznatog sajta.', 'The driver was downloaded from an unknown site.'],
      o: [[['Isključi proveru potpisa u Windowsu', 'Turn off signature checking in Windows'], 0, ['Tako bi mogao da se učita i zlonameran drajver. Problem je u datoteci, a ne u proveri.', 'Then a malicious driver could load too. The problem is the file, not the check.']], [['Uključi uređaj (Enable device)', 'Enable the device'], 0, ['Nije isključen. Windows namerno odbija drajver.', 'It is not disabled. Windows is refusing the driver on purpose.']], [['Preuzmi potpisan drajver od proizvođača', 'Get the signed driver from the maker'], 1, ['Tačno. Potpis dokazuje ko je napravio drajver i da nije menjan.', 'Correct. The signature proves who made the driver and that it was not changed.']]] }
  ];
  var st;
  function reset() { st = { i: 0, ok: [], first: [], msg: null }; paint(); }
  function paint() {
    $('dm-list').innerHTML = DEV.map(function (d, i) {
      return '<button type="button" data-d="' + i + '" aria-pressed="' + (i === st.i) + '"><i class="' + (st.ok[i] ? 'ok' : d.ic === '↓' || d.ic === '×' ? 'off' : 'warn') + '">' + (st.ok[i] ? '✓' : d.ic) + '</i>' + both(d.n) + '</button>';
    }).join('');
    var d = DEV[st.i], fixed = st.ok[st.i];
    $('dm-prop').innerHTML = '<b>' + both(d.n) + '</b><p class="os-status">Device status<br><span>' + (fixed ? 'This device is working properly.' : d.code) + '</span></p><p>' + both(d.more) + '</p>' +
      (fixed ? '' : '<div class="os-opts">' + d.o.map(function (o, k) { return '<button type="button" class="btn" data-o="' + k + '">' + both(o[0]) + '</button>'; }).join('') + '</div>') +
      (st.msg ? '<p class="os-fb ' + (st.msg[1] ? 'good' : 'bad') + '">' + both(st.msg[0]) + '</p>' : '');
    var solved = st.ok.filter(Boolean).length, first = st.first.filter(function (x) { return x === 1; }).length;
    read('lab-upravljac',
      L.tr('Popravljeno: ' + solved + ' od 6', 'Fixed: ' + solved + ' of 6'),
      L.tr('Iz prve: ' + first, 'First try: ' + first),
      solved === 6 ? (first === 6 ? L.tr('Svih šest iz prve. Čitaš kodove kao serviser.', 'All six at the first try. You read the codes like a technician.') : L.tr('Sve radi. Vrati se na tabelu kodova i probaj ponovo za svih šest iz prve.', 'Everything works. Go back to the table of codes and try again for all six at the first try.')) : L.tr('Pročitaj kod na kraju poruke, pa tek onda biraj.', 'Read the code at the end of the message before you choose.'));
  }
  $('dm-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-d]');
    if (!b) return;
    st.i = +b.getAttribute('data-d');
    st.msg = null;
    paint();
    $('dm-list').querySelector('[data-d="' + st.i + '"]').focus({ preventScroll: true });
  });
  $('dm-prop').addEventListener('click', function (e) {
    var b = e.target.closest('[data-o]');
    if (!b) return;
    var o = DEV[st.i].o[+b.getAttribute('data-o')];
    if (st.first[st.i] == null) st.first[st.i] = o[1];
    if (o[1]) st.ok[st.i] = true;
    st.msg = [o[2], o[1]];
    paint();
    var f = o[1] ? $('dm-list').querySelector('[data-d="' + st.i + '"]') : $('dm-prop').querySelector('[data-o="' + b.getAttribute('data-o') + '"]');
    if (f) f.focus({ preventScroll: true });
  });
  $('dm-reset').addEventListener('click', reset);
  L.onLang(paint);
  reset();
}

function boot() {
  var fig = $('lab-boot');
  if (!fig) return;
  var inf = $('lab-boot-info');
  var S = [
    { t: ['Struja', 'Power'], b: ['Napajanje javi da je napon stabilan. Procesor kreće i uzima prvu naredbu iz flash čipa sa BIOS-om.', 'The power supply reports that the voltage is stable. The processor starts and takes its first instruction from the flash chip with the BIOS.'], on: ['psu', 'cpu', 'rom'], a: [['psu', 'cpu'], ['rom', 'cpu']] },
    { t: ['Provera hardvera (POST)', 'Hardware check (POST)'], b: ['BIOS proverava procesor, memoriju i grafiku. Ako nešto nije u redu, čuje se pisak ili svetli lampica, i tu se staje.', 'The BIOS checks the processor, memory and graphics. If something is wrong, a beep sounds or a light comes on, and it stops there.'], on: ['cpu', 'ram', 'scr'], a: [['cpu', 'ram'], ['cpu', 'scr']] },
    { t: ['Podešavanja', 'Settings'], b: ['Čitaju se sačuvana podešavanja: sat, redosled pokretanja, brzina memorije. Sad je trenutak za taster Delete ili F2.', 'The saved settings are read: the clock, boot order, memory speed. This is the moment for the Delete or F2 key.'], on: ['rom', 'cpu'], a: [['rom', 'cpu']] },
    { t: ['Izbor uređaja', 'Choosing the device'], b: { uefi: ['UEFI otvara EFI particiju na prvom uređaju iz spiska i na njoj traži datoteku za pokretanje.', 'UEFI opens the EFI partition on the first device in the list and looks there for a boot file.'], bios: ['BIOS čita prvi sektor (MBR, 512 bajtova) sa prvog uređaja iz spiska. Ako nije ispravan, prelazi na sledeći.', 'The BIOS reads the first sector (MBR, 512 bytes) of the first device in the list. If it is not valid, it moves to the next one.'] }, on: ['cpu', 'dsk'], a: [['cpu', 'dsk']] },
    { t: ['Program za pokretanje', 'Boot loader'], b: { uefi: ['Učitava se bootmgfw.efi (Windows) ili GRUB (Linux). Secure Boot pre toga proverava potpis.', 'bootmgfw.efi (Windows) or GRUB (Linux) is loaded. Secure Boot checks its signature first.'], bios: ['Mali kod iz MBR-a učitava ostatak programa: bootmgr (Windows) ili GRUB (Linux). Potpis niko ne proverava.', 'The small code from the MBR loads the rest of the program: bootmgr (Windows) or GRUB (Linux). Nobody checks a signature.'] }, on: ['dsk', 'ram'], a: [['dsk', 'ram']] },
    { t: ['Jezgro', 'Kernel'], b: ['Jezgro (ntoskrnl.exe ili vmlinuz) i najvažniji drajveri učitavaju se u RAM. Od ovog trenutka upravlja operativni sistem.', 'The kernel (ntoskrnl.exe or vmlinuz) and the most important drivers are loaded into RAM. From now on the operating system is in charge.'], on: ['dsk', 'ram', 'cpu'], a: [['dsk', 'ram'], ['ram', 'cpu']] },
    { t: ['Drajveri i servisi', 'Drivers and services'], b: ['Jezgro preuzima uređaje svojim drajverima i pokreće servise: mrežu, zvuk, zaštitu.', 'The kernel takes over the devices with its own drivers and starts services: network, sound, protection.'], on: ['cpu', 'dsk', 'scr'], a: [['cpu', 'dsk'], ['cpu', 'scr']] },
    { t: ['Prijava', 'Sign-in'], b: ['Pojavljuje se ekran za prijavu. Posle lozinke se učitava radna površina.', 'The sign-in screen appears. After the password the desktop loads.'], on: ['scr'], a: [['cpu', 'scr']] }
  ];
  var B = {
    rom: { x: 18, y: 58, t: ['BIOS čip', 'BIOS chip'], c: COL.e },
    cpu: { x: 148, y: 58, t: ['procesor', 'processor'], c: COL.a },
    ram: { x: 278, y: 58, t: ['RAM', 'RAM'], c: COL.c },
    psu: { x: 18, y: 142, t: ['napajanje', 'power supply'], c: COL.f },
    dsk: { x: 148, y: 142, t: ['disk', 'disk'], c: COL.b },
    scr: { x: 278, y: 142, t: ['ekran', 'screen'], c: COL.a }
  };
  var W = 104, HB = 46;
  var st = { mode: 'uefi', i: 0, auto: 0 };
  function paint() {
    var s = S[st.i];
    info(inf, st.i + 1, s.t, Array.isArray(s.b) ? s.b : s.b[st.mode]);
    $('bt-prev').disabled = st.i === 0;
    $('bt-next').disabled = st.i === S.length - 1;
  }
  function go(i) { st.i = clamp(i, 0, S.length - 1); paint(); }
  seg('bt-mode', function (v) { st.mode = v; paint(); });
  $('bt-prev').addEventListener('click', function () { st.auto = 0; go(st.i - 1); });
  $('bt-next').addEventListener('click', function () { st.auto = 0; go(st.i + 1); });
  $('bt-auto').addEventListener('click', function () { go(0); st.auto = 0.001; });
  L.onLang(paint);
  paint();
  function edge(a, b) {
    var ax = a.x + W / 2, ay = a.y + HB / 2, bx = b.x + W / 2, by = b.y + HB / 2;
    if (a.y === b.y) return ax < bx ? [a.x + W + 2, ay, b.x - 3, by] : [a.x - 2, ay, b.x + W + 3, by];
    if (a.x === b.x) return ay < by ? [ax, a.y + HB + 2, bx, b.y - 3] : [ax, a.y - 2, bx, b.y + HB + 3];
    var r = ax < bx, d = ay < by;
    return [r ? a.x + W - 8 : a.x + 8, d ? a.y + HB + 2 : a.y - 2, r ? b.x + 8 : b.x + W - 8, d ? b.y - 3 : b.y + HB + 3];
  }
  scene(fig, function (c, dt, t) {
    if (st.auto) {
      st.auto += dt;
      if (st.auto > 3.2) { if (st.i < S.length - 1) { go(st.i + 1); st.auto = 0.001; } else st.auto = 0; }
    }
    var s = S[st.i], i;
    line(c, 32, 24, 368, 24, FAINT, 2);
    line(c, 32, 24, 32 + 48 * st.i, 24, COL.f, 2.4);
    for (i = 0; i < 8; i++) {
      c.fillStyle = i <= st.i ? COL.f : '#1b2936';
      c.strokeStyle = i <= st.i ? COL.f : DIM;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(32 + 48 * i, 24, i === st.i ? 13 : 10, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      txt(c, String(i + 1), 32 + 48 * i, 24.5, i <= st.i ? DARK : INK, 'center', i === st.i ? 13 : 11);
    }
    Object.keys(B).forEach(function (k) {
      var b = B[k], on = s.on.indexOf(k) >= 0;
      box(c, b.x, b.y, W, HB, tint(b.c, on ? 0.32 : 0.06), on ? b.c : tint(b.c, 0.4), 8, on ? 2.2 : 1.2);
      txt(c, tr(b.t), b.x + W / 2, b.y + HB / 2 + 0.5, on ? '#ffffff' : DIM, 'center', 12);
    });
    var f = (t * 0.9) % 1;
    s.a.forEach(function (e) {
      var p = edge(B[e[0]], B[e[1]]);
      C.arrow(c, p[0], p[1], p[2], p[3], COL.f, 2.4, 8);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(lerp(p[0], p[2], f), lerp(p[1], p[3], f), 3, 0, Math.PI * 2);
      c.fill();
    });
    var P = [[0, 4, st.mode === 'uefi' ? 'UEFI' : 'BIOS', COL.e], [4, 5, 'loader', COL.b], [5, 8, L.tr('operativni sistem', 'operating system'), COL.c]];
    txt(c, L.tr('ko upravlja:', 'who is in control:'), 20, 206, INK, 'left', 11.5);
    P.forEach(function (p) {
      var on = st.i >= p[0] && st.i < p[1], x = 20 + p[0] * 45;
      box(c, x + 1, 216, (p[1] - p[0]) * 45 - 2, 22, tint(p[3], on ? 0.9 : 0.16), p[3], 4, on ? 2 : 1);
      txt(c, p[2], x + (p[1] - p[0]) * 22.5, 227.5, on ? DARK : INK, 'center', p[2] === 'loader' ? 10.5 : 11.5);
    });
  });
}

function bios() {
  var fig = $('lab-bios');
  if (!fig) return;
  var scr = $('bs-screen');
  var DEVS = ['SSD', 'USB', 'Network'];
  var FACT = { date: 0, sata: 'AHCI', virt: 'Disabled', xmp: 'Disabled', fan: 'Standard', fast: 'Enabled', b1: 'SSD', b2: 'USB', b3: 'Network', pass: 'Not set', sb: 'Enabled', tpm: 'Enabled' };
  var TABS = ['Main', 'Advanced', 'Boot', 'Security', 'Exit'];
  var ITEMS = {
    Main: [
      { k: 'date', n: 'System Date', h: ['Datum računara. Ako je pogrešan, sajtovi javljaju grešku sertifikata, a datoteke dobijaju pogrešno vreme.', 'The computer\'s date. If it is wrong, websites report certificate errors and files get the wrong time.'] },
      { n: 'BIOS Version', v: 'F12', h: ['Trenutna verzija BIOS-a. Zapiši je pre ažuriranja.', 'The current BIOS version. Write it down before an update.'] },
      { n: 'Processor', v: '6 cores, 3.6 GHz', h: ['Samo podatak, ne može da se menja.', 'Information only, it cannot be changed.'] },
      { n: 'Total Memory', v: '16 GB', h: ['Ako ovde piše manje nego što si ugradio, neki modul nije dobro postavljen.', 'If this shows less than you installed, a module is not seated properly.'] }
    ],
    Advanced: [
      { k: 'sata', n: 'SATA Mode', o: ['AHCI', 'RAID'], h: ['Način rada diskova. Na računaru koji već radi ovo se ne dira.', 'How the drives work. Do not touch this on a computer that already works.'] },
      { k: 'virt', n: 'Virtualization', o: ['Disabled', 'Enabled'], h: ['VT-x ili SVM. Potrebno za VirtualBox, WSL i Android emulator.', 'VT-x or SVM. Needed for VirtualBox, WSL and an Android emulator.'] },
      { k: 'xmp', n: 'XMP / EXPO', o: ['Disabled', 'Profile 1'], h: ['Memorija radi punom deklarisanom brzinom umesto osnovnom.', 'Memory runs at its full rated speed instead of the basic one.'] },
      { k: 'fan', n: 'Fan Control', o: ['Silent', 'Standard', 'Full Speed'], h: ['Odnos tišine i hlađenja.', 'The balance between quiet and cooling.'] }
    ],
    Boot: [
      { k: 'fast', n: 'Fast Boot', o: ['Enabled', 'Disabled'], h: ['Preskače deo provera. Ako ne stižeš da uđeš u BIOS, isključi ga.', 'Skips some checks. If you cannot get into the BIOS in time, turn it off.'] },
      { k: 'b1', n: 'Boot Option #1', o: DEVS, h: ['Uređaj na kome se prvo traži sistem.', 'The device searched first for a system.'] },
      { k: 'b2', n: 'Boot Option #2', o: DEVS, h: ['Drugi uređaj, ako na prvom nema sistema.', 'The second device, if the first has no system.'] },
      { k: 'b3', n: 'Boot Option #3', o: DEVS, h: ['Treći uređaj. Network služi za pokretanje preko mreže.', 'The third device. Network is for starting over the network.'] }
    ],
    Security: [
      { k: 'pass', n: 'Administrator Password', o: ['Not set', 'Set'], h: ['Traži se za ulazak u BIOS. Zapiši je na sigurno mesto.', 'Asked for when opening the BIOS. Keep it written down somewhere safe.'] },
      { k: 'sb', n: 'Secure Boot', o: ['Enabled', 'Disabled'], h: ['Pokreće samo potpisane programe. Ostavi uključeno.', 'Starts only signed programs. Leave it on.'] },
      { k: 'tpm', n: 'TPM 2.0', o: ['Enabled', 'Disabled'], h: ['Čuva ključeve za šifrovanje diska. Windows 11 ga traži.', 'Keeps the keys for disk encryption. Windows 11 requires it.'] }
    ],
    Exit: [
      { a: 'save', n: 'Save Changes and Exit', h: ['Čuva izmene i ponovo pokreće računar. Isto što i F10.', 'Saves the changes and restarts the computer. The same as F10.'] },
      { a: 'discard', n: 'Discard Changes', h: ['Vraća sve kako je bilo pre ulaska.', 'Puts everything back as it was.'] },
      { a: 'defaults', n: 'Load Defaults', h: ['Vraća fabrička podešavanja. Datum ostaje isti. Isto što i F9.', 'Restores the factory settings. The date stays the same. The same as F9.'] }
    ]
  };
  var TASKS = [
    [['Pokreni računar sa USB-a', 'Start the computer from USB'], function (v) { return v.b1 === 'USB'; }],
    [['Uključi virtuelizaciju', 'Turn on virtualization'], function (v) { return v.virt === 'Enabled'; }],
    [['Ispravi datum', 'Correct the date'], function (v) { return v.date === 1; }]
  ];
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st = { tab: 0, row: 0, saved: copy(FACT), v: copy(FACT), msg: null };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateText(x) {
    if (!x) return '01.01.2020';
    var d = new Date();
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
  }
  function value(it) { return it.v ? it.v : it.k === 'date' ? dateText(st.v.date) : it.k ? st.v[it.k] : ''; }
  function change(it, dir) {
    if (it.a) { act(it.a); return; }
    if (it.k === 'date') { st.v.date = st.v.date ? 0 : 1; return; }
    if (!it.o) return;
    var n = it.o.length, old = st.v[it.k], nv = it.o[(it.o.indexOf(old) + dir + n) % n];
    if (/^b\d$/.test(it.k)) ['b1', 'b2', 'b3'].forEach(function (k) { if (k !== it.k && st.v[k] === nv) st.v[k] = old; });
    st.v[it.k] = nv;
  }
  function outcome(v) {
    if (v.b1 === 'USB') return [['Kreće instalacija sa USB-a', 'The installer starts from USB'], ['Računar je prvo pogledao USB. Kad završiš instalaciju, vrati SSD na prvo mesto.', 'The computer looked at the USB drive first. When you finish installing, put the SSD back in first place.']];
    if (v.sata === 'RAID') return [['INACCESSIBLE_BOOT_DEVICE', 'INACCESSIBLE_BOOT_DEVICE'], ['Windows je instaliran za AHCI, pa ne nalazi svoj disk. Uđi ponovo i vrati SATA Mode na AHCI.', 'Windows was installed for AHCI, so it cannot find its disk. Go back in and set SATA Mode to AHCI.']];
    if (v.tpm === 'Disabled' || v.sb === 'Disabled') return [['Traži se BitLocker ključ', 'BitLocker key required'], ['Zaštita pri pokretanju je promenjena, pa šifrovan disk traži ključ za oporavak. Vrati Secure Boot i TPM na Enabled.', 'The start-up protection was changed, so the encrypted disk asks for the recovery key. Set Secure Boot and TPM back to Enabled.']];
    if (!v.date) return [['Windows radi, internet ne', 'Windows works, the web does not'], ['Sat pokazuje 2020, pa pregledač odbija sertifikate sajtova. Ispravi System Date.', 'The clock shows 2020, so the browser rejects website certificates. Correct System Date.']];
    return [['Windows se pokreće normalno', 'Windows starts normally'], v.b1 === 'Network' ? ['Prvo je pokušano pokretanje preko mreže, pa sa SSD-a. Zato pokretanje traje duže.', 'It first tried to start over the network, then from the SSD. That is why starting takes longer.'] : ['Sva podešavanja su u redu.', 'All the settings are fine.']];
  }
  function act(a) {
    if (a === 'save') { st.saved = copy(st.v); st.msg = outcome(st.saved); st.tab = 0; st.row = 0; }
    else if (a === 'discard') { st.v = copy(st.saved); st.msg = [['Izmene su odbačene', 'Changes discarded'], ['Sve je kao pre ulaska u BIOS.', 'Everything is as it was before you opened the BIOS.']]; }
    else if (a === 'defaults') { var d = st.v.date; st.v = copy(FACT); st.v.date = d; st.msg = [['Fabrička podešavanja', 'Factory settings'], ['Učitana su, ali još nisu sačuvana. Sačuvaj sa F10.', 'They are loaded but not saved yet. Save with F10.']]; }
    else { st.saved = copy(FACT); st.v = copy(FACT); st.tab = 0; st.row = 0; st.msg = [['CMOS je obrisan', 'The CMOS is cleared'], ['Podešavanja i lozinka su na fabričkim vrednostima, a sat kreće iz početka. Program BIOS-a je ostao isti.', 'The settings and password are back to factory values and the clock starts over. The BIOS program is unchanged.']]; }
  }
  function changed() { return Object.keys(st.v).filter(function (k) { return st.v[k] !== st.saved[k]; }).length; }
  function paint() {
    var tab = TABS[st.tab], items = ITEMS[tab];
    scr.innerHTML = '<div class="bh">BIOS Setup Utility</div><div class="bt">' + TABS.map(function (x, i) { return '<button type="button" tabindex="-1" data-t="' + i + '" class="' + (i === st.tab ? 'on' : '') + '">' + x + '</button>'; }).join('') + '</div><div class="bb"><div class="bl">' + items.map(function (it, i) {
      var diff = it.k && st.v[it.k] !== st.saved[it.k];
      return '<button type="button" tabindex="-1" data-r="' + i + '" class="' + (i === st.row ? 'on' : '') + (it.v ? ' ro' : '') + '"><span>' + it.n + '</span><b>' + (it.a ? '' : it.v ? value(it) : '[' + value(it) + ']' + (diff ? ' *' : '')) + '</b></button>';
    }).join('') + '</div><div class="bi">' + both(items[st.row].h) + '</div></div><div class="bf">' + both(['←→ kartica · ↑↓ stavka · +/− promena · F9 fabrički · F10 sačuvaj', '←→ tab · ↑↓ item · +/− change · F9 defaults · F10 save']) + '</div>';
    var ok = TASKS.map(function (x) { return x[1](st.saved); });
    $('bs-tasks').innerHTML = TASKS.map(function (x, i) { return '<li class="' + (ok[i] ? 'ok' : '') + '">' + both(x[0]) + '</li>'; }).join('');
    var n = changed(), all = ok.every(Boolean);
    read('lab-bios',
      n ? L.tr('Nesačuvanih izmena: ' + n + ' (označene zvezdicom)', 'Unsaved changes: ' + n + ' (marked with an asterisk)') : L.tr('Nema nesačuvanih izmena', 'No unsaved changes'),
      st.msg ? tr(st.msg[0]) : L.tr('U BIOS-u si', 'You are in the BIOS'),
      (all && !n ? L.tr('Sva tri zadatka su urađena. ', 'All three tasks are done. ') : '') + (st.msg ? tr(st.msg[1]) : L.tr('Uradi tri zadatka, pa sačuvaj.', 'Do the three tasks, then save.')));
  }
  scr.addEventListener('click', function (e) {
    var t = e.target.closest('[data-t]'), r = e.target.closest('[data-r]');
    if (t) { st.tab = +t.getAttribute('data-t'); st.row = 0; }
    else if (r) {
      var i = +r.getAttribute('data-r');
      st.row = i;
      change(ITEMS[TABS[st.tab]][i], 1);
    } else return;
    paint();
    scr.focus({ preventScroll: true });
  });
  scr.addEventListener('keydown', function (e) {
    var items = ITEMS[TABS[st.tab]], k = e.key;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (k === 'ArrowRight' || k === 'ArrowLeft') { st.tab = (st.tab + (k === 'ArrowRight' ? 1 : 4)) % 5; st.row = 0; }
    else if (k === 'ArrowDown' || k === 'ArrowUp') st.row = (st.row + (k === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
    else if (k === 'Enter' || k === '+' || k === '=') change(items[st.row], 1);
    else if (k === '-' || k === '−') { if (!items[st.row].a) change(items[st.row], -1); }
    else if (k === 'F10') act('save');
    else if (k === 'F9') act('defaults');
    else if (k === 'Escape') { st.tab = 4; st.row = 0; }
    else return;
    e.preventDefault();
    paint();
  });
  $('bs-save').addEventListener('click', function () { act('save'); paint(); });
  $('bs-defaults').addEventListener('click', function () { act('defaults'); paint(); });
  $('bs-cmos').addEventListener('click', function () { act('cmos'); paint(); });
  L.onLang(paint);
  paint();
}

function flash() {
  var fig = $('lab-flash');
  if (!fig) return;
  var CELLS = 48, st = { p: 0, run: false, end: null, ups: false, timer: null, last: 0 };
  var chip = $('fl-chip');
  chip.innerHTML = new Array(CELLS + 1).join('<i></i>');
  var cells = chip.querySelectorAll('i');
  var PH = [
    [10, ['1. Provera datoteke', '1. Checking the file']],
    [35, ['2. Brisanje starog programa', '2. Erasing the old program']],
    [85, ['3. Upisivanje novog programa', '3. Writing the new program']],
    [100, ['4. Provera upisanog', '4. Verifying what was written']]
  ];
  var END = {
    ok: [['BIOS je ažuriran', 'The BIOS is updated'], ['Računar se sam ponovo pokreće. Uđi u BIOS, proveri verziju i vrati svoja podešavanja.', 'The computer restarts by itself. Open the BIOS, check the version and restore your settings.']],
    bad: [['Datoteka je odbijena', 'The file was rejected'], ['Oznaka u datoteci ne odgovara ploči, pa ništa nije obrisano. Ne traži način da preskočiš ovu proveru.', 'The code in the file does not match the board, so nothing was erased. Do not look for a way to skip this check.']],
    early: [['Ništa se nije desilo', 'No harm done'], ['Struje je nestalo tokom provere, pre brisanja. Stari BIOS je ceo i računar se pokreće.', 'The power went during the check, before erasing. The old BIOS is whole and the computer starts.']],
    dead: [['Ploča se ne pokreće', 'The board does not start'], ['Stari program je obrisan, a novi nije ceo. Pomažu samo USB Flashback ili servis koji ponovo upisuje čip.', 'The old program is erased and the new one is not complete. Only USB Flashback or a repair shop that rewrites the chip can help.']],
    dual: [['Pokrenuo se rezervni BIOS', 'The backup BIOS started'], ['Glavni čip je neispravan, ali ploča kreće iz rezervnog i nudi da popravi glavni.', 'The main chip is damaged, but the board starts from the backup and offers to repair the main one.']],
    late: [['Verovatno je sve u redu', 'It is probably fine'], ['Upis je završen pre prekida, samo provera nije. Uđi u BIOS i pogledaj verziju, pa po potrebi ponovi.', 'Writing finished before the cut, only the check did not. Open the BIOS, look at the version and repeat if needed.']]
  };
  function lock(on) {
    $('fl-file').querySelectorAll('button').forEach(function (b) { b.disabled = on; });
    $('fl-ups').disabled = on;
    $('fl-dual').disabled = on;
    $('fl-go').disabled = on;
    $('fl-cut').disabled = !on;
  }
  function phase() { for (var i = 0; i < PH.length; i++) if (st.p < PH[i][0]) return i; return 3; }
  function draw() {
    var er = clamp((st.p - 10) / 25, 0, 1) * CELLS, wr = clamp((st.p - 35) / 50, 0, 1) * CELLS;
    for (var i = 0; i < CELLS; i++) {
      var k = i < wr ? 'new' : i < er ? 'no' : 'old';
      if (cells[i].className !== k) cells[i].className = k;
    }
    $('fl-bar').style.width = st.p + '%';
    $('fl-bar').className = st.end === 'dead' ? 'bad' : st.end === 'ok' ? 'good' : '';
  }
  function paint() {
    draw();
    $('fl-phase').textContent = st.run ? tr(PH[phase()][1]) + ' · ' + Math.floor(st.p) + ' %' : L.tr('plavo: stari program · prazno: obrisano · zeleno: novi program', 'blue: old program · empty: erased · green: new program');
    if (st.end) read('lab-flash', st.end === 'ok' ? L.tr('Završeno, verzija F15', 'Finished, version F15') : L.tr('Zaustavljeno na ', 'Stopped at ') + Math.floor(st.p) + ' %', tr(END[st.end][0]), tr(END[st.end][1]));
    else if (st.run) read('lab-flash', st.ups ? L.tr('Struje je nestalo, radi UPS', 'The power is out, the UPS is running') : L.tr('Ne diraj računar', 'Do not touch the computer'), tr(PH[phase()][1]).slice(3), st.ups ? L.tr('Baterija traje dovoljno dugo da se upis završi.', 'The battery lasts long enough for the writing to finish.') : phase() === 0 ? L.tr('Još ništa nije obrisano.', 'Nothing has been erased yet.') : phase() < 3 ? L.tr('Najopasniji deo: čip nema ispravan program.', 'The most dangerous part: the chip has no valid program.') : L.tr('Novi program je upisan, još se proverava.', 'The new program is written and is being checked.'));
    else read('lab-flash', L.tr('Verzija F12 → F15', 'Version F12 → F15'), L.tr('Spremno', 'Ready'), L.tr('Izaberi datoteku i zaštitu, pa pokreni.', 'Choose the file and protection, then start.'));
  }
  function finish(end) {
    st.run = false;
    st.end = end;
    clearInterval(st.timer);
    lock(false);
    paint();
  }
  function choose() { if (st.run) return; st.end = null; st.p = 0; st.ups = false; paint(); }
  seg('fl-file', choose);
  $('fl-ups').addEventListener('change', choose);
  $('fl-dual').addEventListener('change', choose);
  $('fl-go').addEventListener('click', function () {
    st.p = 0;
    st.end = null;
    st.ups = false;
    st.run = true;
    st.last = Date.now();
    lock(true);
    paint();
    st.timer = setInterval(function () {
      var now = Date.now();
      st.p = Math.min(100, st.p + Math.min(0.2, (now - st.last) / 1000) * 9);
      st.last = now;
      var bad = $('fl-file').querySelector('[aria-pressed="true"]').getAttribute('data-v') === 'bad';
      if (bad && st.p >= 10) { st.p = 10; finish('bad'); }
      else if (st.p >= 100) finish('ok');
      else paint();
    }, 60);
  });
  $('fl-cut').addEventListener('click', function () {
    if (!st.run) return;
    if ($('fl-ups').checked) { st.ups = true; paint(); return; }
    finish(st.p < 10 ? 'early' : st.p >= 85 ? 'late' : $('fl-dual').checked ? 'dual' : 'dead');
  });
  L.onLang(paint);
  lock(false);
  paint();
}

[put, rezim, kvant, niti, stanja, isk, adrese, klasteri, dozvole, meta, ui, inst, upravljac, boot, bios, flash].forEach(function (f) { f(); });
})();
