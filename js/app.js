/* Šifrovací akademie – jádro hry: navigace, body, ukládání postupu a sdílené komponenty.
   Bez knihoven a bez sestavování: stačí otevřít index.html v prohlížeči. */
(function () {
  'use strict';

  var STORE = 'sifrovaci-akademie-v1';
  var HINT_COST = 3;
  var chapters = [];
  var teacher = /[?&]ucitel\b/.test(location.search);
  var state = load();

  function load() {
    var empty = { done: {}, score: {}, name: '', answers: {} };
    try {
      var s = JSON.parse(localStorage.getItem(STORE) || '{}');
      return { done: s.done || {}, score: s.score || {}, name: s.name || '', answers: s.answers || {} };
    } catch (e) { return empty; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* soukromý režim */ } }

  /* ---------- pomocné funkce ---------- */
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); }
  function lettersOnly(s) { return norm(s).replace(/[^A-Z]/g, ''); }
  function caesar(s, k) {
    k = ((k % 26) + 26) % 26;
    return norm(s).replace(/[A-Z]/g, function (c) { return ABC[(ABC.indexOf(c) + k) % 26]; });
  }
  function modpow(b, e, m) {
    var M = BigInt(m);
    if (M === 1n) return 0;
    var r = 1n, B = ((BigInt(b) % M) + M) % M, E = BigInt(e);
    while (E > 0n) { if (E & 1n) r = r * B % M; B = B * B % M; E >>= 1n; }
    return Number(r);
  }
  function isPrime(n) {
    if (n < 2 || n % 1) return false;
    for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function int(v) { var n = parseInt(String(v).replace(/\s/g, ''), 10); return isNaN(n) ? null : n; }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function add(container, html) { var e = el(html); container.appendChild(e); return e; }
  function setFb(fb, ok, msg) {
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = (ok ? '✅ ' : '❌ ') + msg;
  }

  /* ---------- paměť odpovědí ----------
     Každá komponenta si při vytvoření vezme další pořadové číslo v rámci kroku a ukládá pod ním,
     co žák vyplnil. Při návratu na krok se odpovědi obnoví ve stejném pořadí. */
  var curStep = null;
  function memo() {
    if (!curStep) return { get: function () {}, set: function () {} };
    var key = curStep.key, id = curStep.n++;
    return {
      get: function () { var a = state.answers[key]; return a ? a[id] : undefined; },
      set: function (v) { (state.answers[key] = state.answers[key] || {})[id] = v; save(); }
    };
  }

  /* ---------- komponenty ---------- */

  // Políčko na odpověď s tlačítkem „Zkontrolovat“. check(v) vrací true, nebo text chyby.
  function answer(container, o) {
    var w = add(container,
      '<div class="answer"><label class="answer-label"></label>' +
      '<div class="answer-row"><input type="text" autocomplete="off" spellcheck="false">' +
      '<button class="btn" type="button">Zkontrolovat</button></div>' +
      '<div class="feedback" aria-live="polite"></div></div>');
    var input = w.querySelector('input'), btn = w.querySelector('button'), fb = w.querySelector('.feedback');
    w.querySelector('label').innerHTML = o.label;
    input.placeholder = o.placeholder || '';
    if (o.numeric) { input.inputMode = 'numeric'; }
    else { input.setAttribute('autocapitalize', 'characters'); }
    var id = 'a' + Math.random().toString(36).slice(2);
    input.id = id; w.querySelector('label').htmlFor = id;
    var m = memo();
    function run(restored) {
      var v = input.value.trim();
      if (!v) { setFb(fb, false, 'Nejdřív něco napiš.'); return; }
      var r = o.check(v);
      if (r === true) {
        setFb(fb, true, o.success || 'Správně!');
        input.disabled = true; btn.disabled = true;
        if (!restored) m.set(v);
        if (o.onOk) o.onOk(v, !!restored);
      } else {
        setFb(fb, false, typeof r === 'string' ? r : 'To není ono, zkus to znovu.');
      }
    }
    btn.addEventListener('click', function () { run(false); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(false); });
    var saved = m.get();
    if (typeof saved === 'string' && o.check(saved) === true) { input.value = saved; run(true); }
    return { el: w, input: input };
  }

  // Dvě čísla najednou (např. rozklad na prvočísla). check(a, b) vrací true, nebo text chyby.
  function pair(container, o) {
    var w = add(container, '<div class="answer"><div class="answer-row two"><input inputmode="numeric" class="p1"><span>×</span><input inputmode="numeric" class="p2">' +
      '<button class="btn" type="button">Zkontrolovat</button></div><div class="feedback" aria-live="polite"></div></div>');
    var i1 = w.querySelector('.p1'), i2 = w.querySelector('.p2'), btn = w.querySelector('button'), fb = w.querySelector('.feedback');
    i1.placeholder = o.ph1 || ''; i2.placeholder = o.ph2 || '';
    i1.setAttribute('aria-label', o.ph1 || 'první číslo'); i2.setAttribute('aria-label', o.ph2 || 'druhé číslo');
    var m = memo();
    function run(restored) {
      var a = int(i1.value), b = int(i2.value);
      if (a === null || b === null) return setFb(fb, false, 'Vyplň obě čísla.');
      var r = o.check(a, b);
      if (r !== true) return setFb(fb, false, typeof r === 'string' ? r : 'To není ono.');
      setFb(fb, true, o.success || 'Správně!');
      i1.disabled = i2.disabled = btn.disabled = true;
      if (!restored) m.set([a, b]);
      if (o.onOk) o.onOk(a, b, !!restored);
    }
    btn.addEventListener('click', function () { run(false); });
    [i1, i2].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(false); }); });
    var saved = m.get();
    if (saved && saved.length === 2 && o.check(saved[0], saved[1]) === true) { i1.value = saved[0]; i2.value = saved[1]; run(true); }
    return { el: w };
  }

  // Dva řádky abecedy: nahoře původní písmena, dole posunutá o k.
  function alphabet(container, k, highlight) {
    var w = add(container, '<div class="alphabet" aria-label="Tabulka posunu abecedy"></div>');
    function draw(k, hl) {
      hl = lettersOnly(hl || '');
      var top = '', bot = '';
      for (var i = 0; i < 26; i++) {
        var on = hl.indexOf(ABC[i]) >= 0 ? ' on' : '';
        top += '<span class="a-top' + on + '">' + ABC[i] + '</span>';
        bot += '<span class="a-bot' + on + '">' + ABC[(i + k) % 26] + '</span>';
      }
      w.innerHTML = '<div class="a-row">' + top + '</div><div class="a-arrow">↓ posun o ' + k + ' ↓</div><div class="a-row">' + bot + '</div>';
    }
    draw(k, highlight);
    return { el: w, draw: draw };
  }

  // Kalkulačka „číslo na mocninu modulo“, aby se nemusela velká čísla počítat ručně.
  function modCalc(container, a, b, n) {
    var w = add(container,
      '<div class="calc"><div class="calc-title">🧮 Kalkulačka zbytků</div>' +
      '<div class="calc-row"><input inputmode="numeric" aria-label="číslo" class="c-a">' +
      '<sup><input inputmode="numeric" aria-label="mocnina" class="c-b"></sup>' +
      '<span>mod</span><input inputmode="numeric" aria-label="modulo" class="c-n">' +
      '<span>=</span><output class="c-r">?</output></div>' +
      '<div class="calc-note">Do prvního políčka napiš <b>číslo</b>, do malého políčka nahoře <b>na kolikátou</b> ho umocnit a za „mod“ <b>čím dělit</b>. Za rovnítkem uvidíš zbytek.</div></div>');
    var ia = w.querySelector('.c-a'), ib = w.querySelector('.c-b'), inn = w.querySelector('.c-n'), out = w.querySelector('.c-r');
    ia.value = a == null ? '' : a; ib.value = b == null ? '' : b; inn.value = n == null ? '' : n;
    function upd() {
      var A = int(ia.value), B = int(ib.value), N = int(inn.value);
      out.textContent = (A === null || B === null || N === null || N < 1 || B < 0 || B > 100000) ? '?' : modpow(A, B, N);
    }
    [ia, ib, inn].forEach(function (i) { i.addEventListener('input', upd); });
    upd();
    return { el: w, set: function (a, b, n) { if (a != null) ia.value = a; if (b != null) ib.value = b; if (n != null) inn.value = n; upd(); } };
  }

  // Kvíz s výběrem odpovědi. Hotovo, když jsou všechny otázky správně.
  function quiz(container, questions, onDone) {
    var right = 0, m = memo(), mem = m.get();
    if (!mem || typeof mem !== 'object') mem = {};
    questions.forEach(function (q, qi) {
      var qm = mem[qi] || { w: [] };
      var buttons = {};
      var box = add(container, '<div class="quiz-q"><p class="q-text"><b>' + (qi + 1) + '.</b> ' + q.q + '</p><div class="q-opts"></div><div class="feedback" aria-live="polite"></div></div>');
      var opts = box.querySelector('.q-opts'), fb = box.querySelector('.feedback'), solved = false;
      var order = q.keepOrder ? q.options.map(function (_, i) { return i; }) : shuffle(q.options.map(function (_, i) { return i; }));
      order.forEach(function (i) {
        var o = q.options[i];
        var b = add(opts, '<button type="button" class="opt"></button>');
        b.innerHTML = o.t;
        buttons[i] = b;
        b.addEventListener('click', function () { pick(i, false); });
      });
      function pick(i, restored) {
        var o = q.options[i], b = buttons[i];
        if (solved || !o || !b) return;
        if (o.ok) {
          solved = true; b.classList.add('right');
          opts.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          setFb(fb, true, o.why || q.why || 'Správně!');
          if (!restored) { qm.r = i; mem[qi] = qm; m.set(mem); }
          right++;
          if (right === questions.length && onDone) onDone();
        } else {
          b.classList.add('wrong'); b.disabled = true;
          setFb(fb, false, o.why || 'To není ono.');
          if (!restored) { qm.w.push(i); mem[qi] = qm; m.set(mem); }
        }
      }
      (qm.w || []).forEach(function (i) { pick(i, true); });
      if (typeof qm.r === 'number') pick(qm.r, true);
    });
  }

  // Seřazení karet ťukáním ve správném pořadí.
  function order(container, items, onDone, prompt) {
    var w = add(container, '<div class="order"><p class="hint-text">' + (prompt || 'Ťukej na kroky ve správném pořadí.') + '</p><ol class="order-picked"></ol><div class="order-pool"></div><div class="feedback" aria-live="polite"></div></div>');
    var pool = w.querySelector('.order-pool'), picked = w.querySelector('.order-picked'), fb = w.querySelector('.feedback');
    var next = 0, m = memo(), btns = [];
    shuffle(items.map(function (t, i) { return { t: t, i: i }; })).forEach(function (it) {
      var b = add(pool, '<button type="button" class="card-btn"></button>');
      b.innerHTML = it.t;
      btns[it.i] = b;
      b.addEventListener('click', function () {
        if (it.i === next) {
          next++;
          add(picked, '<li></li>').innerHTML = it.t;
          b.remove();
          fb.className = 'feedback';
          fb.textContent = '';
          m.set(next);
          if (next === items.length) { setFb(fb, true, 'Pořadí je správně!'); if (onDone) onDone(); }
        } else {
          b.classList.add('shake');
          setTimeout(function () { b.classList.remove('shake'); }, 400);
          setFb(fb, false, 'Tenhle krok ještě nepřišel na řadu. Co se musí stát dřív?');
        }
      });
    });
    var saved = Math.min(+m.get() || 0, items.length);
    for (var k = 0; k < saved; k++) btns[k].click();
  }

  // Třídění karet do dvou skupin.
  function sort(container, o) {
    var left = o.items.length, m = memo(), mem = m.get();
    if (!mem || typeof mem !== 'object') mem = {};
    var w = add(container, '<div class="sort"></div>');
    o.items.forEach(function (it, ii) {
      var cm = mem[ii] || { w: [] }, gbtn = [];
      var c = add(w, '<div class="sort-card"><div class="sort-name"></div><div class="sort-btns"></div><div class="feedback" aria-live="polite"></div></div>');
      c.querySelector('.sort-name').innerHTML = it.name;
      var btns = c.querySelector('.sort-btns'), fb = c.querySelector('.feedback');
      o.groups.forEach(function (g, gi) {
        var b = add(btns, '<button type="button" class="opt small"></button>');
        b.innerHTML = g;
        gbtn[gi] = b;
        b.addEventListener('click', function () { pick(gi, false); });
      });
      function pick(gi, restored) {
        var b = gbtn[gi];
        if (!b || b.disabled) return;
        if (gi === it.group) {
          btns.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          b.classList.add('right'); c.classList.add('solved');
          setFb(fb, true, it.why);
          if (!restored) { cm.r = gi; mem[ii] = cm; m.set(mem); }
          if (--left === 0 && o.onDone) o.onDone();
        } else {
          b.classList.add('wrong'); b.disabled = true;
          setFb(fb, false, it.wrong || 'Zkus to ještě promyslet.');
          if (!restored) { cm.w.push(gi); mem[ii] = cm; m.set(mem); }
        }
      }
      (cm.w || []).forEach(function (gi) { pick(gi, true); });
      if (typeof cm.r === 'number') pick(cm.r, true);
    });
  }

  // Prezentace po krocích uvnitř jedné obrazovky.
  function slides(container, list, onEnd) {
    var w = add(container, '<div class="slides"><div class="slide"></div><div class="slide-nav"><span class="slide-count"></span><button type="button" class="btn">Další krok →</button></div></div>');
    var s = w.querySelector('.slide'), btn = w.querySelector('button'), cnt = w.querySelector('.slide-count'), i = 0;
    function show() {
      s.innerHTML = list[i];
      s.classList.remove('fade'); void s.offsetWidth; s.classList.add('fade');
      cnt.textContent = (i + 1) + ' / ' + list.length;
      if (i === list.length - 1) { btn.textContent = 'Hotovo ✓'; }
    }
    btn.addEventListener('click', function () {
      if (i < list.length - 1) { i++; show(); }
      else { btn.disabled = true; if (onEnd) onEnd(); }
    });
    show();
  }

  function toast(msg) {
    var t = add(document.body, '<div class="toast" role="status"></div>');
    t.textContent = msg;
    setTimeout(function () { t.classList.add('show'); }, 10);
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 2200);
  }

  /* ---------- body a postup ---------- */
  function total() { var s = 0; for (var k in state.score) s += state.score[k]; return s; }
  function maxTotal() {
    var s = 0;
    chapters.forEach(function (c) { c.steps.forEach(function (st) { s += st.points || 0; }); });
    return s;
  }
  function unlocked(i) { return teacher || i === 0 || !!state.done[chapters[i - 1].id]; }
  function allDone() { return chapters.every(function (c) { return state.done[c.id]; }); }

  /* ---------- obrazovky ---------- */
  var root;
  var kinds = {
    learn: '📘 Učíme se',
    task: '✏️ Úkol',
    break: '🔓 Prolom šifru',
    quiz: '❓ Kvíz',
    news: '📰 Aktuálně',
    mission: '🛡️ Mise'
  };

  function topbar(back) {
    return '<div class="topbar">' + (back ? '<a class="link" href="#">← Mapa akademie</a>' : '<span class="brand">🔐 Šifrovací akademie</span>') +
      '<span class="chip" title="Tvoje body">⭐ <b class="score">' + total() + '</b></span></div>';
  }

  function showHome() {
    var html = topbar(false) +
      '<header class="hero"><div class="hero-badge">TAJNÉ · PROSINEC 2026</div>' +
      '<h1>Šifrovací akademie</h1>' +
      '<p class="lead">Umělá inteligence právě objevila slabiny v šifrách, které chrání internet. Bezpečnostní úřady po celém světě vyhlásily poplach. ' +
      'Než pomůžeš ochránit svou školu, musíš pochopit, jak šifry fungují a jak se prolamují.</p>' +
      '<p class="lead small">Každá kapitola má dvě části: nejdřív se naučíš, jak šifra funguje, a pak ji zkusíš prolomit.</p>' +
      '<div class="progress-line"><span style="width:' + Math.round(100 * total() / Math.max(1, maxTotal())) + '%"></span></div>' +
      '<div class="progress-text">⭐ ' + total() + ' z ' + maxTotal() + ' bodů</div></header>' +
      '<div class="chapters">';
    chapters.forEach(function (c, i) {
      var open = unlocked(i), done = state.done[c.id];
      html += '<a class="ch-card' + (open ? '' : ' locked') + (done ? ' done' : '') + '" href="' + (open ? '#k-' + c.id + '-0' : '#') + '"' + (open ? '' : ' aria-disabled="true"') + '>' +
        '<span class="ch-icon">' + c.icon + '</span><span class="ch-text"><span class="ch-num">Kapitola ' + (i + 1) + (done ? ' · splněno ✓' : open ? '' : ' · 🔒 zamčeno') + '</span>' +
        '<span class="ch-title">' + c.title + '</span><span class="ch-sum">' + c.summary + '</span></span></a>';
    });
    html += '</div>';
    if (allDone()) {
      html += '<a class="btn primary big diploma-btn" href="#diplom">🎓 Získat diplom</a>';
    }
    html += '<footer class="foot"><p>Hra vychází z událostí a doporučení známých k 6. 12. 2026. Co je nepotvrzené, je ve hře tak označené.</p>' +
      (teacher ? '<p>👩‍🏫 Režim pro učitele: všechny kapitoly jsou odemčené.</p>' : '') +
      '<button type="button" class="link reset">Smazat můj postup</button></footer>';
    root.innerHTML = html;
    var rb = root.querySelector('.reset'), armed = false;
    rb.addEventListener('click', function () {
      if (!armed) { armed = true; rb.textContent = '⚠️ Opravdu smazat všechny body? Klikni znovu.'; return; }
      state = { done: {}, score: {}, name: '', answers: {} }; save(); showHome();
    });
    root.querySelectorAll('.ch-card.locked').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); toast('Nejdřív dokonči předchozí kapitolu.'); });
    });
  }

  function showStep(ci, si) {
    var ch = chapters[ci], step = ch.steps[si], key = ch.id + ':' + si;
    var done = !step.points || state.score[key] !== undefined;
    var hintsUsed = 0;
    var dots = ch.steps.map(function (s, i) {
      var cls = i === si ? 'cur' : (!s.points || state.score[ch.id + ':' + i] !== undefined) && i < si ? 'ok' : '';
      return '<span class="dot ' + cls + '" title="' + esc(s.title) + '"></span>';
    }).join('');
    var last = si === ch.steps.length - 1;
    root.innerHTML = topbar(true) +
      '<div class="chapter-head"><span class="ch-icon">' + ch.icon + '</span><div><div class="ch-num">Kapitola ' + (ci + 1) + ' · krok ' + (si + 1) + ' z ' + ch.steps.length + '</div><h1>' + ch.title + '</h1></div></div>' +
      '<div class="dots">' + dots + '</div>' +
      '<section class="card step"><div class="kind kind-' + step.kind + '">' + kinds[step.kind] + (step.points ? ' · ' + step.points + ' ⭐' : '') + '</div>' +
      '<h2>' + step.title + '</h2><div class="step-body"></div><div class="hints"></div></section>' +
      '<nav class="step-nav"><button type="button" class="btn secondary prev">' + (si ? '← Zpět' : '← Mapa') + '</button>' +
      '<button type="button" class="btn primary next">' + (last ? 'Dokončit kapitolu ✓' : 'Další →') + '</button></nav>' +
      '<p class="next-note" aria-live="polite"></p>';
    var body = root.querySelector('.step-body'), next = root.querySelector('.next'), note = root.querySelector('.next-note');
    function refreshNext() {
      next.classList.toggle('waiting', !done);
      note.textContent = done ? '' : 'Pokračovat můžeš, až splníš úkol.';
    }
    var api = {
      complete: function () {
        if (done) return;
        done = true;
        if (step.points) {
          var pts = Math.max(Math.ceil(step.points / 2), step.points - hintsUsed * HINT_COST);
          state.score[key] = pts; save();
          root.querySelector('.score').textContent = total();
          toast('+' + pts + ' ⭐');
        }
        refreshNext();
      }
    };
    if (step.hints && step.hints.length) {
      var hb = root.querySelector('.hints'), hi = 0;
      var hbtn = add(hb, '<button type="button" class="link hint-btn"></button>');
      var setLabel = function () { hbtn.textContent = '💡 Nápověda' + (done ? '' : ' (−' + HINT_COST + ' ⭐)'); };
      setLabel();
      hbtn.addEventListener('click', function () {
        if (!done) hintsUsed++;
        add(hb, '<p class="hint"></p>').innerHTML = '💡 ' + step.hints[hi++];
        if (hi >= step.hints.length) hbtn.remove(); else setLabel();
      });
    }
    curStep = { key: key, n: 0 };
    step.render(body, api);
    refreshNext();
    root.querySelector('.prev').addEventListener('click', function () {
      location.hash = si ? '#k-' + ch.id + '-' + (si - 1) : '#';
    });
    next.addEventListener('click', function () {
      if (!done) { note.textContent = '⚠️ Nejdřív splň úkol (případně si vezmi nápovědu).'; next.classList.add('shake'); setTimeout(function () { next.classList.remove('shake'); }, 400); return; }
      if (!last) { location.hash = '#k-' + ch.id + '-' + (si + 1); return; }
      state.done[ch.id] = true; save();
      location.hash = '#hotovo-' + ch.id;
    });
    window.scrollTo(0, 0);
  }

  function showChapterDone(ci) {
    var ch = chapters[ci], nextCh = chapters[ci + 1];
    root.innerHTML = topbar(true) +
      '<section class="card center done-card"><div class="big-icon">' + ch.icon + '</div><h1>Kapitola splněna!</h1>' +
      '<p class="lead">' + ch.outro + '</p><p>Máš celkem <b>⭐ ' + total() + '</b> bodů.</p>' +
      '<div class="btn-row">' + (nextCh ? '<a class="btn primary big" href="#k-' + nextCh.id + '-0">Další kapitola: ' + nextCh.title + ' →</a>' : '<a class="btn primary big" href="#diplom">🎓 Získat diplom</a>') +
      '<a class="btn secondary" href="#">Mapa akademie</a></div></section>';
    window.scrollTo(0, 0);
  }

  function showDiploma() {
    if (!allDone() && !teacher) { location.hash = '#'; return; }
    var d = new Date();
    root.innerHTML = topbar(true) +
      '<section class="card center no-print"><h1>🎓 Diplom</h1><p>Napiš své jméno, které bude na diplomu.</p>' +
      '<div class="answer-row narrow"><input class="dname" maxlength="40" placeholder="Jméno a příjmení" autocomplete="name"></div></section>' +
      '<div class="diploma"><div class="d-inner"><div class="d-seal">🔐</div><div class="d-small">Šifrovací akademie</div><h1>Diplom</h1>' +
      '<p>Tímto potvrzujeme, že</p><div class="d-name">—</div>' +
      '<p>úspěšně absolvoval/a výcvik Šifrovací akademie: Caesarova šifra, veřejný a soukromý klíč, RSA, kvantová hrozba a AI, postkvantová kryptografie a zabezpečení školy.</p>' +
      '<p class="d-score">Získané body: ⭐ ' + total() + ' z ' + maxTotal() + '</p>' +
      '<p class="d-date">' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() + '</p></div></div>' +
      '<div class="btn-row no-print"><button type="button" class="btn primary print">🖨️ Vytisknout / uložit PDF</button><a class="btn secondary" href="#">Mapa akademie</a></div>';
    var inp = root.querySelector('.dname'), nm = root.querySelector('.d-name');
    inp.value = state.name;
    function upd() { nm.textContent = inp.value.trim() || '—'; state.name = inp.value.trim(); save(); }
    inp.addEventListener('input', upd); upd();
    root.querySelector('.print').addEventListener('click', function () {
      try { window.print(); } catch (e) { /* tisk zakázán */ }
      toast('Když se tisk neotevře, otevři hru přímo v prohlížeči.');
    });
    window.scrollTo(0, 0);
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, '').split(/[-\/]/);
    var idx = function (id) { for (var i = 0; i < chapters.length; i++) if (chapters[i].id === id) return i; return -1; };
    if (h[0] === 'k') {
      var ci = idx(h[1]), si = parseInt(h[2], 10) || 0;
      if (ci >= 0 && unlocked(ci) && si >= 0 && si < chapters[ci].steps.length) {
        // do dalšího kroku se nedá přeskočit, dokud předchozí úkol není splněný
        for (var i = 0; i < si && !teacher; i++) {
          var st = chapters[ci].steps[i];
          if (st.points && state.score[chapters[ci].id + ':' + i] === undefined) { si = i; break; }
        }
        return showStep(ci, si);
      }
    } else if (h[0] === 'hotovo' && idx(h[1]) >= 0) {
      return showChapterDone(idx(h[1]));
    } else if (h[0] === 'diplom') {
      return showDiploma();
    }
    showHome();
  }

  window.Akademie = {
    register: function (ch) { chapters.push(ch); },
    start: function () {
      root = document.getElementById('app');
      window.addEventListener('hashchange', route);
      route();
    },
    u: {
      ABC: ABC, esc: esc, norm: norm, lettersOnly: lettersOnly, caesar: caesar, modpow: modpow,
      isPrime: isPrime, shuffle: shuffle, int: int, el: el, add: add, setFb: setFb,
      answer: answer, pair: pair, memo: memo, alphabet: alphabet, modCalc: modCalc, quiz: quiz, order: order, sort: sort, slides: slides, toast: toast
    }
  };
})();
