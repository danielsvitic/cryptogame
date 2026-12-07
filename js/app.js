/* Šifrovací akademie – jádro hry: navigace, body, ukládání postupu a sdílené komponenty.
   Bez knihoven a bez sestavování: stačí otevřít index.html v prohlížeči. */
(function () {
  'use strict';

  var VERSION = '8';  // při změně zvyšte i ?v= v index.html, aby prohlížeče nenačítaly staré soubory
  var STORE = 'sifrovaci-akademie-v1';
  // Dvě strany: stejné šifry a úkoly, jiný příběh. Část třídy útočí, část brání.
  var ROLES = {
    obrance: { icon: '🛡️', name: 'Obránce', diploma: 'na straně obránců' },
    utocnik: { icon: '<span class="ico-dark">🕶️</span>', name: 'Útočník', diploma: 'na straně útočníků' }
  };
  function isRole(r) { return r === 'obrance' || r === 'utocnik'; }
  var HINT_COST = 3;
  var chapters = [];
  var teacher = /[?&]ucitel\b/.test(location.search);
  var state = load();

  // Každý hráč má vlastní „semínko“, ze kterého se generují jeho zadání (zprávy, čísla, klíče).
  // Semínko má 17 bitů (131 072 různých zadání), aby se vešlo do krátkého kódu postupu.
  function newSeed() { return Math.floor(Math.random() * 131072); }
  function load() {
    var st = { done: {}, score: {}, name: '', answers: {}, seed: newSeed(), role: '' };
    try {
      var s = JSON.parse(localStorage.getItem(STORE) || '{}');
      st.done = s.done || {}; st.score = s.score || {}; st.name = s.name || '';
      if (isRole(s.role)) st.role = s.role;
      // starší uložení bez semínka měla pevná zadání, jejich odpovědi k novým zadáním nepasují
      if (typeof s.seed === 'number') { st.seed = s.seed; st.answers = s.answers || {}; }
    } catch (e) { /* nic */ }
    try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) { /* soukromý režim */ }
    return st;
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* soukromý režim */ } }

  /* ---------- náhoda podle semínka ----------
     rng('název') vrací vždy stejnou posloupnost čísel pro stejného hráče a stejný název úlohy. */
  function rng(name) {
    var h = 2166136261 ^ state.seed;
    name = String(name);
    for (var i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
    var a = h >>> 0;
    var f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); };
    f.pick = function (arr) { return arr[Math.floor(f() * arr.length)]; };
    return f;
  }
  function seed() { return state.seed; }
  function role() { return state.role || 'obrance'; }
  // Oslovení: křestní jméno (první slovo ze zadaného jména) v 5. pádě, už ošetřené pro HTML.
  function name() { var n = (state.name || '').trim().split(/\s+/)[0]; return n ? esc(vokativ(n)) : 'agente'; }
  // 5. pád jen u běžných českých jmen ze seznamu; ostatní jména necháváme v 1. pádě, aby je hra nekomolila.
  var VOK_M = ('adam alan albert aleš alex alexandr alois antonín arnošt artur bedřich benjamin bohdan bohumil boris bořek břetislav ctibor čeněk dalibor damián dan daniel david denis dominik dušan eduard emil erik evžen felix filip františek hynek ' +
    'ignác igor ivan jáchym jakub jan jarda jaromír jaroslav jindřich jirka jonáš josef kamil karel kevin kristián kryštof kuba ladislav leon leoš libor lubomír luboš luděk ludvík lukáš marcel marek marian martin matěj matouš matyáš max maxmilián michael michal mikuláš milan miloslav miloš miroslav míra ' +
    'nikolas oldřich oliver ondra ondřej oskar ota otakar patrik pavel pepa petr prokop přemysl radek radim radovan richard robert robin roman rostislav rudolf samuel sebastian sebastián silvestr stanislav svatopluk šimon štěpán tadeáš teodor tobiáš tom tomáš vašek václav viktor vilém vincent vít vítek vladimír vladislav vlastimil vojta vojtěch zbyněk zdeněk honza').split(' ');
  var VOK_F = ('adéla adriana agáta alena alexandra alžběta amálie andrea aneta anežka anna anička apolena barbora bára bohdana daniela dana denisa diana dominika dorota eliška ela ema emma emilie eva gabriela hana hanka helena ivana iveta izabela jana jarmila jaroslava jiřina jitka johana jolana julia kamila karolína kateřina katka klára kristina kristýna laura lenka leona libuše linda lucka ludmila magdaléna marcela maria mariana markéta marta martina michaela mia milada milena monika naďa natálka nela nikola nina olga pavla pavlína petra radka renata romana rozálka sára simona sofia soňa stela stella šárka štěpánka tereza terezka vanda vendula veronika věra viktoria viktorka vlasta zdena zdeňka zuzana žaneta ' +
    'adela alice').split(' ').filter(function (x) { return /a$/.test(x); });
  function vokativ(n) {
    var l = n.toLowerCase(), cut = function (k, add) { return n.slice(0, n.length - k) + add; };
    if (VOK_F.indexOf(l) >= 0) return l.length > 3 && /ia$/.test(l) ? cut(1, 'e') : cut(1, 'o');
    if (VOK_M.indexOf(l) < 0) return n;
    if (l === 'pavel' || l === 'karel') return cut(2, 'le');
    if (/a$/.test(l)) return cut(1, 'o');
    if (/[eěiíoóyuůú]$/.test(l)) return n;
    if (/něk$/.test(l)) return cut(3, 'ňku');
    if (/děk$/.test(l)) return cut(3, 'ďku');
    if (/ek$/.test(l)) return cut(2, 'ku');
    if (/el$/.test(l)) return n + 'i';
    if (/[^aáeéěiíoóuúůyý]r$/.test(l)) return cut(1, 'ře');
    if (/[khg]$/.test(l)) return n + 'u';
    if (/[žščřcjďťňsxz]$/.test(l)) return n + 'i';
    return n + 'e';
  }
  // Animace jde vypnout v systému (prefers-reduced-motion) nebo tlačítkem v patičce mapy.
  var ANIM = 'sifrovaci-akademie-animace';
  function animOff() { try { return localStorage.getItem(ANIM) === 'off'; } catch (e) { return false; } }
  function calm() { return animOff() || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // Text může být řetězec, nebo funkce (když se liší podle role).
  function val(x) { return typeof x === 'function' ? x() : x; }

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
  // Typografie: nezlomitelné mezery za jednopísmennými předložkami a spojkami, mezi číslem a jednotkou a v datech.
  function typo(s) {
    for (var i = 0; i < 2; i++) s = s.replace(/(^|[\s(„])([KkSsVvZzOoUuAaIi]) (?=\S)/g, '$1$2\u00a0');
    return s
      .replace(/(\d) (?=(%|⭐|s|min|bodů|bitů|bajtů|let|číslic|stran|hodin)(?![a-zá-ž]))/g, '$1\u00a0')
      .replace(/(\d\.) (?=[\da-zá-ž])/g, '$1\u00a0')
      .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
      .replace(/§ /g, '§\u00a0');
  }
  function typoNode(n) {
    if (n.nodeType === 3) {
      var par = n.parentNode;
      if (par && par.closest && par.closest('.mono, textarea, svg, .alphabet, .calc-row')) return;
      var t = typo(n.nodeValue);
      // předložka na konci textu, za kterou následuje třeba tučné slovo
      if (n.nextSibling) t = t.replace(/(^|[\s(„])([KkSsVvZzOoUuAaIi]) $/, '$1$2\u00a0');
      if (t !== n.nodeValue) n.nodeValue = t;
    } else if (n.nodeType === 1) {
      for (var c = n.firstChild; c; c = c.nextSibling) typoNode(c);
    }
  }
  function watchTypo(el) {
    typoNode(el);
    if (typeof MutationObserver !== 'function') return;
    new MutationObserver(function (list) {
      list.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) typoNode(m.addedNodes[i]); });
    }).observe(el, { childList: true, subtree: true });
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
          var hadFocus = document.activeElement === b;
          b.remove();
          if (hadFocus) { var nb = pool.querySelector('button'); if (nb) nb.focus(); }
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
    t.textContent = typo(msg);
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

  // Horní lišta: zpět / název, ikony nástrojů a body. Kliknutí na ikony obsluhuje jeden posluchač ve start().
  function topbar(back, backHref) {
    var off = animOff();
    return '<div class="topbar">' + (back ? '<a class="link back" href="' + (backHref || '#') + '">← ' + (backHref && backHref !== '#' ? 'Zpět' : 'Mapa<span class="wide"> akademie</span>') + '</a>' : '<span class="brand">🔐 Šifrovací akademie</span>') +
      '<span class="tools">' +
      '<a class="tool" href="#prenos" title="Pokračovat na jiném zařízení" aria-label="Pokračovat na jiném zařízení">📲</a>' +
      '<button type="button" class="tool tool-anim' + (off ? ' off' : '') + '" aria-pressed="' + (off ? 'false' : 'true') + '" title="' + (off ? 'Zapnout animace' : 'Vypnout animace') + '" aria-label="Animace">✨</button>' +
      (state.name || total() ? '<button type="button" class="tool tool-del" title="Smazat můj postup" aria-label="Smazat můj postup">🗑️</button>' : '') +
      '<span class="chip" title="Tvoje body">⭐ <b class="score">' + total() + '</b></span></span></div>';
  }
  function toggleAnim(btn) {
    try { if (animOff()) localStorage.removeItem(ANIM); else localStorage.setItem(ANIM, 'off'); } catch (e) { /* soukromý režim */ }
    var off = animOff();
    document.body.classList.toggle('no-anim', off);
    btn.classList.toggle('off', off);
    btn.setAttribute('aria-pressed', off ? 'false' : 'true');
    btn.title = off ? 'Zapnout animace' : 'Vypnout animace';
    toast(off ? 'Animace vypnuté' : 'Animace zapnuté');
  }
  // Potvrzovací okno pro smazání postupu.
  function confirmDelete(opener) {
    var ov = add(document.body, '<div class="modal-bg" role="presentation"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mdl-t">' +
      '<h2 id="mdl-t">🗑️ Smazat postup?</h2><p>Přijdeš o všechny body (⭐ ' + total() + ') a začneš úplně od začátku: znovu zadáš jméno a vybereš stranu.</p>' +
      '<p class="small">Chceš jen pokračovat na jiném zařízení? Pak nic nemaž a klikni nahoře na 📲.</p>' +
      '<div class="btn-row"><button type="button" class="btn danger yes">Smazat</button><button type="button" class="btn secondary no">Zrušit</button></div></div></div>');
    function close() { ov.remove(); document.removeEventListener('keydown', esc); if (opener && opener.isConnected) opener.focus(); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.no').addEventListener('click', close);
    ov.querySelector('.yes').addEventListener('click', function () {
      close();
      state = { done: {}, score: {}, name: '', answers: {}, seed: newSeed(), role: '' }; save(); briefSeen = {};
      if (location.hash === '' || location.hash === '#') route(); else location.hash = '#';
      toast('Postup smazán');
    });
    ov.querySelector('.no').focus();
  }
  // Kam se vrátit: první nesplněný úkol (nebo mapa, když je všechno hotové).
  function resumeHash() {
    for (var ci = 0; ci < chapters.length; ci++) {
      var c = chapters[ci];
      if (state.done[c.id]) continue;
      for (var si = 0; si < c.steps.length; si++) if (c.steps[si].points && state.score[c.id + ':' + si] === undefined) return '#k-' + c.id + '-' + si;
      return '#k-' + c.id + '-' + (c.steps.length - 1);
    }
    return '';
  }

  function showHome() {
    var html = topbar(false) +
      '<header class="hero"><div class="hero-badge">TAJNÉ · PROSINEC 2026</div>' +
      '<h1>Šifrovací akademie</h1>' +
      '<p class="lead">' + (role() === 'utocnik'
        ? 'Umělá inteligence právě objevila slabiny v šifrách, které chrání internet. Pro útočníka je to šance: zabezpečení škol je často zastaralé. ' +
          'Tvůj cíl je prolomit zabezpečení školy. Nejdřív ale musíš pochopit, jak šifry fungují a kde mají slabiny.'
        : 'Umělá inteligence právě objevila slabiny v šifrách, které chrání internet. Bezpečnostní úřady po celém světě vyhlásily poplach. ' +
          'Než pomůžeš ochránit svou školu, musíš pochopit, jak šifry fungují a jak se prolamují.') + '</p>' +
      '<p class="role-line">Ahoj, <b>' + name() + '</b>! Tvoje strana: <b>' + ROLES[role()].icon + ' ' + ROLES[role()].name + '</b> · <a class="link" href="#role">Změnit</a></p>' +
      '<p class="lead small">Každá kapitola má dvě části: nejdřív se naučíš, jak šifra funguje, a pak ji zkusíš prolomit.</p>' +
      '<div class="progress-line"><span style="width:' + Math.round(100 * total() / Math.max(1, maxTotal())) + '%"></span></div>' +
      '<div class="progress-text">⭐ ' + total() + ' z ' + maxTotal() + ' bodů</div>' +
      (total() > 0 && resumeHash() ? '<a class="btn primary resume" href="' + resumeHash() + '">▶ Pokračovat, kde jsem skončil(a)</a>' : '') + '</header>' +
      '<div class="chapters">';
    chapters.forEach(function (c, i) {
      var open = unlocked(i), done = state.done[c.id];
      html += '<a class="ch-card' + (open ? '' : ' locked') + (done ? ' done' : '') + '" href="' + (open ? '#k-' + c.id + '-0' : '#') + '"' + (open ? '' : ' aria-disabled="true"') + '>' +
        '<span class="ch-icon">' + c.icon + '</span><span class="ch-text"><span class="ch-num">Kapitola ' + (i + 1) + (done ? ' · splněno ✓' : open ? '' : ' · 🔒 zamčeno') + '</span>' +
        '<span class="ch-title">' + val(c.title) + '</span><span class="ch-sum">' + val(c.summary) + '</span></span></a>';
    });
    html += '</div>';
    if (allDone()) {
      html += '<a class="btn primary big diploma-btn" href="#diplom">🎓 Získat diplom</a>';
    }
    html += '<footer class="foot"><p>Hra vychází z událostí a doporučení známých k 6. 12. 2026. Co je nepotvrzené, je ve hře tak označené. Verze ' + VERSION + '.</p>' +
      (teacher ? '<p>👩‍🏫 Režim pro učitele: všechny kapitoly jsou odemčené.</p>' : '') +
      '<p class="credit">Autor: Mgr. Daniel Svitič feat. Claude</p></footer>';
    root.innerHTML = html;
    root.querySelectorAll('.ch-card.locked').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); toast('Nejdřív dokonči předchozí kapitolu.'); });
    });
  }

  // Ukazatel souboje: kolik kapitol (misí) je splněných.
  function hud(extra) {
    var pct = Math.round(100 * chapters.filter(function (c) { return state.done[c.id]; }).length / Math.max(1, chapters.length));
    var a = role() === 'utocnik';
    return '<div class="hud ' + (a ? 'hud-a' : 'hud-d') + '"><span class="hud-label">' + (a ? '<span class="ico-dark">🕶️</span> Průnik do školy' : '🛡️ Škola v bezpečí') + '</span>' +
      '<span class="hud-bar"><span style="width:' + (extra ? Math.max(0, pct - extra) : pct) + '%" data-to="' + pct + '"></span></span><b class="hud-pct">' + pct + ' %</b></div>';
  }
  function animateHud() {
    var bar = root.querySelector('.hud-bar span');
    if (bar) setTimeout(function () { bar.style.width = bar.getAttribute('data-to') + '%'; }, 300);
  }
  // Příchozí zpráva na začátku kapitoly, vypisuje se jako v terminálu (kliknutím se vypíše hned).
  function briefing(box, msg) {
    box.innerHTML = '<div class="brief-head">📡 Příchozí zpráva · <b>' + msg.from + '</b></div><p class="brief-text"></p>';
    var p = box.querySelector('.brief-text'), full = msg.text, i = 0;
    if (calm() || msg.seen) { p.innerHTML = full; return; }
    // vypisujeme jen viditelný text, značky HTML vkládáme celé
    var tick = function () {
      if (!box.isConnected) return;
      if (full[i] === '<') i = full.indexOf('>', i) + 1;
      else if (full[i] === '&' && full.indexOf(';', i) > i && full.indexOf(';', i) - i < 8) i = full.indexOf(';', i) + 1;
      else i++;
      p.innerHTML = full.slice(0, i) + '<span class="caret">▌</span>';
      if (i < full.length) timers.push(setTimeout(tick, 18)); else p.innerHTML = full;
    };
    box.addEventListener('click', function () { i = full.length; p.innerHTML = full; });
    tick();
  }
  var timers = [], briefSeen = {};
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }
  // Odpočet u prolamování. Po vypršení se jen změní příběh, body se neztrácejí.
  function countdown(box, t, onEnd) {
    var left = t.sec, start = Date.now();
    var fmt = function (x) { return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); };
    box.innerHTML = '<span class="cd-label">⏱️ ' + t.label + '</span> <b class="cd-time" role="timer">' + fmt(left) + '</b>';
    var iv = setInterval(function () {
      if (!box.isConnected) return clearInterval(iv);
      left = Math.max(0, t.sec - Math.floor((Date.now() - start) / 1000));
      box.querySelector('.cd-time').textContent = fmt(left);
      box.classList.toggle('hurry', left <= 30);
      if (!left) { clearInterval(iv); box.classList.remove('hurry'); box.classList.add('over'); box.innerHTML = '<span>⏰ ' + t.expired + '</span>'; }
    }, 250);
    timers.push(iv);
    return function () {
      clearInterval(iv);
      var used = Math.floor((Date.now() - start) / 1000);
      box.classList.remove('hurry'); box.classList.add('won');
      box.classList.remove('over');
      box.innerHTML = '<span>' + (used <= t.sec ? '✅ ' + t.won + ' Tvůj čas: <b>' + fmt(used) + '</b>.' : '✅ Hotovo! Čas sice vypršel, ale úkol máš splněný.') + '</span>';
    };
  }

  function showRole() {
    var card = function (id, title, text) {
      return '<button type="button" class="role-card' + (state.role === id ? ' cur' : '') + '" data-role="' + id + '">' +
        '<span class="role-icon">' + ROLES[id].icon + '</span><span class="role-title">' + title + '</span><span class="role-text">' + text + '</span></button>';
    };
    root.innerHTML = topbar(!!(state.role && state.name)) +
      '<header class="hero"><div class="hero-badge">TAJNÉ · PROSINEC 2026</div><h1>Vítej v Šifrovací akademii</h1>' +
      '<p class="lead">Umělá inteligence právě objevila slabiny v šifrách, které chrání internet. Školní síť je v ohrožení.</p></header>' +
      '<section class="card name-card"><h2>1. Jak se jmenuješ?</h2>' +
      '<div class="answer-row narrow"><input class="pname" maxlength="40" placeholder="Křestní jméno" autocomplete="given-name" aria-label="Křestní jméno"></div>' +
      '<p class="small">Stačí křestní jméno, hra tě jím bude oslovovat. Zůstane jen v tomhle prohlížeči. Příjmení doplníš až na diplomu.</p><div class="feedback" aria-live="polite"></div></section>' +
      '<h2 class="center">2. Na čí straně budeš?</h2>' +
      '<div class="roles">' +
      card('obrance', 'Obránce: zachraň školu', 'Útočník s přezdívkou Specter napadl školní server. Prolomíš jeho šifru, získáš data zpátky a připravíš školu na budoucnost.') +
      card('utocnik', 'Útočník: prolom zabezpečení školy', 'Najdeš slabiny ve školním zabezpečení, prolomíš heslo ke školnímu serveru a zjistíš, kde je škola nejzranitelnější.') +
      '</div><p class="small center">Obě strany se naučí stejné šifry, liší se příběhem. Stranu můžeš později změnit, body zůstanou.</p>' +
      '<p class="small center">Už jsi hrál(a) na jiném zařízení? <a class="link" href="#prenos">📲 Zadej kód postupu</a></p>' +
      '<footer class="foot"><p>Verze ' + VERSION + '.</p><p class="credit">Autor: Mgr. Daniel Svitič feat. Claude</p></footer>';
    var pn = root.querySelector('.pname');
    pn.value = state.name || '';
    pn.addEventListener('input', function () { state.name = pn.value.trim(); save(); });
    root.querySelectorAll('.role-card').forEach(function (b) {
      b.addEventListener('click', function () {
        var nm = pn.value.trim();
        if (nm.length < 2) { setFb(root.querySelector('.name-card .feedback'), false, 'Nejdřív napiš své křestní jméno.'); pn.focus(); return; }
        state.name = nm; state.role = b.getAttribute('data-role'); save();
        if (location.hash === '' || location.hash === '#') route(); else location.hash = '#';
      });
    });
    window.scrollTo(0, 0);
  }

  function showStep(ci, si) {
    var ch = chapters[ci], step = ch.steps[si], key = ch.id + ':' + si;
    var done = !step.points || state.score[key] !== undefined;
    var hintsUsed = 0;
    var dots = ch.steps.map(function (s, i) {
      var cls = i === si ? 'cur' : (!s.points || state.score[ch.id + ':' + i] !== undefined) && i < si ? 'ok' : '';
      return '<span class="dot ' + cls + '" title="' + esc(val(s.title)) + '"></span>';
    }).join('');
    var last = si === ch.steps.length - 1;
    root.innerHTML = topbar(true) +
      '<div class="chapter-head"><span class="ch-icon">' + ch.icon + '</span><div><div class="ch-num">Kapitola ' + (ci + 1) + ' · krok ' + (si + 1) + ' z ' + ch.steps.length + '</div><h1>' + val(ch.title) + '</h1></div></div>' +
      hud() + '<div class="dots">' + dots + '</div>' +
      '<div class="brief hidden"></div><div class="countdown hidden" aria-live="off"></div>' +
      '<section class="card step"><div class="kind kind-' + step.kind + '">' + kinds[step.kind] + (step.points ? ' · ' + step.points + ' ⭐' : '') + '</div>' +
      '<h2>' + val(step.title) + '</h2><div class="step-body"></div><div class="hints"></div></section>' +
      '<nav class="step-nav"><button type="button" class="btn secondary prev">' + (si ? '← Zpět' : '← Mapa') + '</button>' +
      '<button type="button" class="btn primary next">' + (last ? 'Dokončit kapitolu ✓' : 'Další →') + '</button></nav>' +
      '<p class="next-note" aria-live="polite"></p>';
    var body = root.querySelector('.step-body'), next = root.querySelector('.next'), note = root.querySelector('.next-note');
    function refreshNext() {
      next.classList.toggle('waiting', !done);
      note.textContent = done ? '' : 'Pokračovat můžeš, až splníš úkol.';
    }
    var stopTimer = null;
    var api = {
      complete: function () {
        if (done) return;
        done = true;
        if (stopTimer) { stopTimer(); stopTimer = null; }
        if (step.points) {
          var pts = Math.max(Math.ceil(step.points / 2), step.points - hintsUsed * HINT_COST);
          state.score[key] = pts; save();
          root.querySelector('.score').textContent = total();
          toast('+' + pts + ' ⭐');
        }
        refreshNext();
      }
    };
    var hints = typeof step.hints === 'function' ? step.hints() : step.hints;
    if (teacher && step.solution) {
      add(root.querySelector('.hints'), '<p class="solution"></p>').innerHTML = '👩‍🏫 <b>Řešení:</b> ' + step.solution();
    }
    if (hints && hints.length) {
      var hb = root.querySelector('.hints'), hi = 0;
      var hbtn = add(hb, '<button type="button" class="link hint-btn"></button>');
      var setLabel = function () { hbtn.textContent = '💡 Nápověda' + (done ? '' : ' (−' + HINT_COST + ' ⭐)'); };
      setLabel();
      // Zobrazené nápovědy se pamatují (v odpovědích kroku pod klíčem „h“), aby je nešlo „vrátit“ obnovením stránky.
      var showHint = function () {
        add(hb, '<p class="hint"></p>').innerHTML = '💡 ' + hints[hi++];
        if (hi >= hints.length) hbtn.remove(); else setLabel();
      };
      hbtn.addEventListener('click', function () {
        if (!done) hintsUsed++;
        showHint();
        (state.answers[key] = state.answers[key] || {}).h = hi; save();
      });
      var hSaved = Math.min(hints.length, Math.floor(+(state.answers[key] || {}).h) || 0);
      if (!done) hintsUsed = hSaved;
      while (hi < hSaved) showHint();
    }
    var br = si === 0 && ch.briefing && ch.briefing[role()];
    if (br) {
      var bb = root.querySelector('.brief'); bb.classList.remove('hidden');
      var msg = br(name()); msg.seen = !!briefSeen[ch.id];
      briefSeen[ch.id] = true;
      briefing(bb, msg);
    }
    var tm = step.timer && step.timer[role()];
    if (tm && !done) {
      var cb = root.querySelector('.countdown'); cb.classList.remove('hidden');
      stopTimer = countdown(cb, typeof tm === 'function' ? tm(name()) : tm);
    }
    curStep = { key: key, n: 0 };
    try { step.render(body, api); } catch (e) {
      // poškozené uložené odpovědi (např. z upraveného kódu postupu): zahodíme je a krok vykreslíme znovu
      if (!state.answers[key]) throw e;
      delete state.answers[key]; save();
      curStep = { key: key, n: 0 }; body.innerHTML = ''; step.render(body, api);
    }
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
      hud(Math.round(100 / chapters.length)) +
      '<section class="card center done-card"><div class="big-icon">' + ch.icon + '</div><h1>' + (ch.debrief ? ch.debrief[role()] : 'Kapitola splněna') + ', ' + name() + '!</h1>' +
      '<p class="lead">' + val(ch.outro) + '</p><p>Máš celkem <b>⭐ ' + total() + '</b> bodů.</p>' +
      '<div class="btn-row">' + (nextCh ? '<a class="btn primary big" href="#k-' + nextCh.id + '-0">Další kapitola: ' + val(nextCh.title) + ' →</a>' : '<a class="btn primary big" href="#diplom">🎓 Získat diplom</a>') +
      '<a class="btn secondary" href="#">Mapa akademie</a></div></section>';
    animateHud();
    window.scrollTo(0, 0);
  }

  /* ---------- přenos postupu na jiné zařízení ----------
     Postup (body, splněné kapitoly a odpovědi, ne jméno) se zabalí do JSON, zkomprimuje
     a převede na text. Ten jde zkopírovat jako kód, nebo je součástí odkazu v QR kódu. */
  function b64u(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64u(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    var bin = atob(str), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function pipe(bytes, stream) {
    return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  var canZip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';

  /* Krátký kód postupu: 8 znaků (např. K7QM-2XAP). Hra se hraje popořadě, takže stačí uložit,
     kam hráč došel, kolik bodů ztratil za nápovědy, stranu a semínko. Rozepsané odpovědi se nepřenášejí.
     Bity: semínko 17, strana 1, splněné kapitoly 3, splněné bodované kroky v další kapitole 3,
     ztracené body 7, nápovědy v rozdělaném kroku 3 a kontrolní součet 6 = 40 bitů = 8 znaků base32. */
  var B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';  // bez I, L, O a U, aby se nepletly
  function pointedSteps(c) { var r = []; c.steps.forEach(function (st, i) { if (st.points) r.push(i); }); return r; }
  function shortCode() {
    var d = 0, k = 0, pen = 0, cur = 0;
    while (d < chapters.length && state.done[chapters[d].id]) {
      pointedSteps(chapters[d]).forEach(function (i) { var c = chapters[d], v = state.score[c.id + ':' + i]; pen += c.steps[i].points - (v === undefined ? c.steps[i].points : v); });
      d++;
    }
    if (d < chapters.length) {
      var c = chapters[d], ps = pointedSteps(c);
      while (k < ps.length && state.score[c.id + ':' + ps[k]] !== undefined) { pen += c.steps[ps[k]].points - state.score[c.id + ':' + ps[k]]; k++; }
      var a = k < ps.length && state.answers[c.id + ':' + ps[k]];
      cur = a && typeof a.h === 'number' ? a.h : 0;
    }
    var v = ((((((state.seed % 131072) * 2 + (state.role === 'utocnik' ? 1 : 0)) * 8 + d) * 8 + k) * 128 + Math.min(pen, 127)) * 8 + Math.min(cur, 7));
    var full = v * 64 + v % 61, out = '';
    for (var i = 0; i < 8; i++) { out = B32[full % 32] + out; full = Math.floor(full / 32); }
    return out;
  }
  function readShort(code) {
    var full = 0;
    for (var i = 0; i < 8; i++) {
      var x = B32.indexOf(code[i]);
      if (x < 0) throw new Error('znak');
      full = full * 32 + x;
    }
    var v = Math.floor(full / 64);
    if (full % 64 !== v % 61) throw new Error('kontrola');
    var cur = v % 8; v = Math.floor(v / 8);
    var pen = v % 128; v = Math.floor(v / 128);
    var k = v % 8; v = Math.floor(v / 8);
    var d = v % 8; v = Math.floor(v / 8);
    var r = v % 2, seed = Math.floor(v / 2);
    if (d > chapters.length || (d === chapters.length && (k || cur))) throw new Error('rozsah');
    var res = { done: {}, score: {}, answers: {}, seed: seed, role: r ? 'utocnik' : 'obrance' }, keys = [];
    for (var ci = 0; ci <= d && ci < chapters.length; ci++) {
      var c = chapters[ci], ps = pointedSteps(c);
      if (ci < d) res.done[c.id] = true;
      var n = ci < d ? ps.length : k;
      if (n > ps.length) throw new Error('rozsah');
      for (var j = 0; j < n; j++) keys.push([c.id + ':' + ps[j], c.steps[ps[j]].points]);
      if (ci === d && cur) { if (k >= ps.length) throw new Error('rozsah'); res.answers[c.id + ':' + ps[k]] = { h: cur }; }
    }
    // ztracené body rozdělíme od začátku (nejvýš na polovinu každého úkolu, stejně jako u nápověd)
    keys.forEach(function (kp) { var cut = Math.min(pen, kp[1] - Math.ceil(kp[1] / 2)); res.score[kp[0]] = kp[1] - cut; pen -= cut; });
    if (pen) throw new Error('rozsah');
    return res;
  }
  // Text od uživatele na kód: velká písmena, bez mezer a pomlček, záměny O→0 a I/L→1.
  function normShort(text) { return String(text).toUpperCase().replace(/[\s-]+/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); }
  function prettyCode(c) { return c.slice(0, 4) + '-' + c.slice(4); }

  function packProgress() { return Promise.resolve(shortCode()); }
  function codeFrom(text) {
    text = String(text || '').trim();
    var i = text.indexOf('#postup-');
    if (i >= 0) text = text.slice(i + 8);
    return text.replace(/\s+/g, '');
  }
  function unpackProgress(text) {
    var code = codeFrom(text), sc = normShort(code);
    if (/^[0-9A-Z]{8}$/.test(sc)) return Promise.resolve().then(function () { return readShort(sc); });
    // starší dlouhé kódy (verze 1–7) pořád fungují
    return Promise.resolve().then(function () {
      if (!/^[zp][A-Za-z0-9_-]+$/.test(code)) throw new Error('format');
      var bytes = unb64u(code.slice(1));
      if (code[0] === 'p') return bytes;
      if (!canZip) throw new Error('zip');
      return pipe(bytes, new DecompressionStream('deflate-raw'));
    }).then(function (bytes) {
      return sanitize(JSON.parse(new TextDecoder().decode(bytes)));
    });
  }
  // Převezme jen to, co ve hře opravdu existuje, a body nejvýš do maxima kroku.
  function sanitize(o) {
    if (!o || o.v !== 1) throw new Error('verze');
    var res = { done: {}, score: {}, answers: {}, seed: (typeof o.r === 'number' && o.r >= 0 && o.r < 4294967296) ? Math.floor(o.r) : null, role: isRole(o.o) ? o.o : '' }, steps = {};
    chapters.forEach(function (c) { c.steps.forEach(function (st, i) { steps[c.id + ':' + i] = st.points || 0; }); });
    (Array.isArray(o.d) ? o.d : []).forEach(function (id) {
      if (chapters.some(function (c) { return c.id === id; })) res.done[id] = true;
    });
    var s = o.s && typeof o.s === 'object' ? o.s : {};
    Object.keys(s).forEach(function (k) {
      var v = Number(s[k]);
      if (k in steps && steps[k] > 0 && isFinite(v) && v >= 0) res.score[k] = Math.min(Math.round(v), steps[k]);
    });
    var a = o.a && typeof o.a === 'object' ? o.a : {};
    // odpovědi patří k zadání ze semínka; bez semínka je nepřevezmeme
    if (res.seed !== null) Object.keys(a).forEach(function (k) {
      if (!(k in steps) || !a[k] || typeof a[k] !== 'object' || Array.isArray(a[k])) return;
      var c = cleanAns(a[k], 0);
      if (c !== undefined) res.answers[k] = c;
    });
    return res;
  }
  // Odpovědi z kódu postupu: jen čísla, krátké texty bez značek HTML a mělké seznamy. Cokoli jiného zahodíme.
  function cleanAns(v, depth) {
    if (typeof v === 'number') return isFinite(v) ? v : undefined;
    if (typeof v === 'string') return v.length <= 100 && !/[<>&"'`\\]/.test(v) ? v : undefined;
    if (!v || typeof v !== 'object' || depth > 4) return undefined;
    var out = Array.isArray(v) ? [] : {}, keys = Object.keys(v);
    if (keys.length > 200) return undefined;
    for (var i = 0; i < keys.length; i++) {
      var c = cleanAns(v[keys[i]], depth + 1);
      if (c === undefined) return undefined;
      out[keys[i]] = c;
    }
    return out;
  }
  function sumScore(sc) { var t = 0; for (var k in sc) t += sc[k]; return t; }
  function copyText(el, btn) {
    var text = el.value !== undefined ? el.value : el.textContent;
    function done() { btn.textContent = '✅ Zkopírováno'; setTimeout(function () { btn.textContent = '📋 Kopírovat'; }, 2000); }
    function fallback() {
      try { var r = document.createRange(); r.selectNodeContents(el); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy'); done(); }
      catch (e) { toast('Označ kód a zkopíruj ho ručně.'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  function showTransfer() {
    var doneCount = Object.keys(state.done).length, has = total() > 0 || doneCount > 0;
    var back = lastPlace && lastPlace !== '#prenos' ? lastPlace : '#';
    root.innerHTML = topbar(true, back) +
      '<section class="card"><h1>📲 Pokračuj na jiném zařízení</h1>' +
      (has ? '<p>Tvůj postup: <b>⭐ ' + total() + '</b> bodů, splněno <b>' + doneCount + ' z ' + chapters.length + '</b> kapitol. Ukládá se jen v tomhle prohlížeči. Na jiné zařízení si ho přeneseš kódem:</p>' +
        '<div class="bigcode-box"><div class="bigcode mono" aria-label="Kód postupu"></div><button type="button" class="btn copy">📋 Kopírovat</button></div>' +
        '<p class="small">Kód si opiš, vyfoť, nebo naskenuj QR kód telefonem. Na druhém zařízení otevři hru, klikni nahoře na 📲 a kód zadej. ' +
        'Kód přenese body, kam jsi došel(a), a tvoji stranu. Rozepsané odpovědi ani jméno nepřenáší.</p>' +
        '<div class="qr-box">Připravuji QR kód…</div>'
        : '<p>Zatím nemáš žádné body, takže tu není co přenášet. Jestli máš kód z jiného zařízení, zadej ho níže.</p>') + '</section>' +
      '<section class="card"><h2>📥 Mám kód z jiného zařízení</h2>' +
      '<div class="answer-row narrow"><input class="code-in mono" maxlength="1200" placeholder="např. K7QM-2XAP" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Kód postupu k načtení">' +
      '<button type="button" class="btn primary load">Načíst</button></div><div class="feedback" aria-live="polite"></div></section>';
    var qrBox = root.querySelector('.qr-box'), out = root.querySelector('.bigcode');
    if (has) packProgress().then(function (code) {
      out.textContent = prettyCode(code);
      var web = /^https?:$/.test(location.protocol);
      if (!web) {
        qrBox.innerHTML = '<p class="callout warn">QR kód funguje, jen když je hra zveřejněná na webu (třeba na GitHub Pages). Teď je hra otevřená ze souboru, takže by ji telefon neotevřel. Použij kód výše.</p>';
        return;
      }
      var link = location.origin + location.pathname + '#postup-' + code;
      try {
        qrBox.innerHTML = '<div class="qr">' + QR.svg(link) + '</div><p class="small">Otevři v telefonu fotoaparát a namiř ho na kód. Otevře se hra a nabídne ti načtení postupu.</p>';
      } catch (e) {
        qrBox.innerHTML = '';
      }
    });
    var cp = root.querySelector('.copy');
    if (cp) cp.addEventListener('click', function () { copyText(out, cp); });
    var inp = root.querySelector('.code-in');
    function go() {
      var v = inp.value;
      if (!v.trim()) return setFb(root.querySelector('.feedback'), false, 'Nejdřív zadej kód.');
      showImport(v);
    }
    root.querySelector('.load').addEventListener('click', go);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    window.scrollTo(0, 0);
  }

  function showImport(text) {
    root.innerHTML = topbar(true) + '<section class="card center"><h1>📥 Načíst postup</h1><p>Čtu kód…</p></section>';
    unpackProgress(text).then(function (p) {
      var pts = sumScore(p.score), dc = Object.keys(p.done).length;
      var card = root.querySelector('.card');
      card.innerHTML = '<h1>📥 Načíst postup?</h1>' +
        '<p class="lead">V kódu je <b>⭐ ' + pts + '</b> bodů a <b>' + dc + ' z ' + chapters.length + '</b> splněných kapitol.</p>' +
        (total() > 0 ? '<p class="callout warn">Na tomhle zařízení už máš <b>⭐ ' + total() + '</b> bodů. Načtením kódu tento postup nahradíš.</p>' : '') +
        '<div class="btn-row"><button type="button" class="btn primary big ok">Načíst postup</button><a class="btn secondary" href="#">Zrušit</a></div>';
      card.querySelector('.ok').addEventListener('click', function () {
        state.done = p.done; state.score = p.score; state.answers = p.answers; if (p.seed !== null) state.seed = p.seed; if (p.role) state.role = p.role; save();
        briefSeen = {};
        // bez jména se hra nejdřív zeptá na jméno, jinak rovnou pokračuje tam, kde hráč skončil
        var to = state.name ? (resumeHash() || '#') : '#';
        if (location.hash === to || (to === '#' && location.hash === '')) route(); else location.hash = to;
        toast('Postup načten: ⭐ ' + pts);
      });
    }).catch(function () {
      root.querySelector('.card').innerHTML = '<h1>📥 Načíst postup</h1><p class="callout warn">Kód se nepodařilo přečíst. Zkontroluj, že máš všech 8 znaků a žádný není přepsaný (třeba 8 a B nebo 5 a S).</p>' +
        '<div class="btn-row"><button type="button" class="btn primary retry">Zkusit znovu</button><a class="btn secondary" href="#">Mapa akademie</a></div>';
      root.querySelector('.retry').addEventListener('click', function () {
        if (location.hash === '#prenos') showTransfer(); else location.hash = '#prenos';
      });
    });
    window.scrollTo(0, 0);
  }

  function showDiploma() {
    if (!allDone() && !teacher) { location.hash = '#'; return; }
    var d = new Date();
    root.innerHTML = topbar(true) +
      '<section class="card center no-print"><h1>🎓 Diplom</h1><p>Doplň příjmení a zkontroluj, jestli je jméno na diplomu správně. Příjmení se nikam neukládá.</p>' +
      '<div class="answer-row narrow"><input class="dname" maxlength="40" placeholder="Jméno a příjmení" autocomplete="name"></div></section>' +
      '<div class="diploma"><div class="d-inner"><div class="d-seal">🔐</div><div class="d-small">Šifrovací akademie</div><h1>Diplom</h1>' +
      '<p>Tímto potvrzujeme, že</p><div class="d-name">—</div>' +
      '<p>má úspěšně za sebou výcvik Šifrovací akademie ' + ROLES[role()].diploma + ': Caesarova šifra, veřejný a soukromý klíč, RSA, kvantová hrozba a AI, postkvantová kryptografie a zabezpečení školy.</p>' +
      '<p class="d-score">Získané body: ⭐ ' + total() + ' z ' + maxTotal() + '</p>' +
      '<p class="d-date">' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() + '</p></div></div>' +
      '<div class="btn-row no-print"><button type="button" class="btn primary print">🖨️ Vytisknout / uložit PDF</button><a class="btn secondary" href="#">Mapa akademie</a></div>' +
      '<p class="small center no-print">Když se tisk neotevře, otevři hru přímo v prohlížeči. Na sdíleném počítači potom nahoře klikni na 🗑️ a postup smaž.</p>';
    var inp = root.querySelector('.dname'), nm = root.querySelector('.d-name');
    inp.value = state.name;
    inp.setAttribute('aria-label', 'Jméno a příjmení na diplomu');
    function upd() { nm.textContent = inp.value.trim() || '—'; }
    inp.addEventListener('input', upd); upd();
    root.querySelector('.print').addEventListener('click', function () {
      try { window.print(); } catch (e) { /* tisk zakázán */ }
    });
    window.scrollTo(0, 0);
  }

  var lastPlace = '#';
  function route() {
    clearTimers();
    document.body.classList.toggle('role-utocnik', state.role === 'utocnik');
    document.body.classList.toggle('no-anim', animOff());
    rainColor = getComputedStyle(document.body).getPropertyValue('--rain').trim() || '#3dff8f';
    if (location.hash.indexOf('#postup-') === 0) {
      var code = location.hash.slice(8);
      // kód z adresy hned odstraníme, aby nezůstal v historii a nešel omylem sdílet
      try { history.replaceState(null, '', location.pathname + location.search + '#'); } catch (e) { /* nic */ }
      return showImport(code);
    }
    var h = location.hash.replace(/^#\/?/, '').split(/[-\/]/);
    if (h[0] !== 'prenos') lastPlace = location.hash || '#';
    if (h[0] === 'role' || (h[0] !== 'prenos' && (!state.role || !state.name))) return showRole();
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
    } else if (h[0] === 'hotovo' && idx(h[1]) >= 0 && (teacher || state.done[h[1]])) {
      return showChapterDone(idx(h[1]));
    } else if (h[0] === 'prenos') {
      return showTransfer();
    } else if (h[0] === 'diplom') {
      return showDiploma();
    }
    showHome();
  }

  /* ---------- „padající kód“ v pozadí ----------
     Jemná animace: padají číslice a písmena (jako zašifrované zprávy). Na pozadí karty se zastaví,
     při omezení animací v systému se nespustí. */
  var rainColor = '#3dff8f';
  function startRain() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas'), cx = cv.getContext && cv.getContext('2d');
    if (!cx) return;
    cv.id = 'rain'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild);
    var CH = '0123456789ABCDEF+=#*<>%', size = 16, cols = [], w = 0, h = 0, last = 0;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = [];
      for (var i = 0; i < Math.ceil(w / size); i++) cols.push({ y: Math.random() * -h, v: .4 + Math.random() * .8 });
    }
    function frame(t) {
      requestAnimationFrame(frame);
      if (document.hidden || t - last < 60 || animOff()) return;  // asi 16 snímků za sekundu stačí
      last = t;
      cx.fillStyle = 'rgba(2, 8, 5, .18)'; cx.fillRect(0, 0, w, h);
      cx.font = size + 'px ui-monospace, Menlo, Consolas, monospace';
      cols.forEach(function (c, i) {
        cx.fillStyle = Math.random() < .04 ? '#eafff2' : rainColor;
        cx.fillText(CH[Math.floor(Math.random() * CH.length)], i * size, c.y);
        c.y += size * c.v;
        if (c.y > h + size && Math.random() > .97) { c.y = -size; c.v = .4 + Math.random() * .8; }
      });
    }
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  window.Akademie = {
    register: function (ch) { chapters.push(ch); },
    start: function () {
      root = document.getElementById('app');
      root.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('.tool-anim, .tool-del');
        if (!t) return;
        if (t.classList.contains('tool-anim')) toggleAnim(t); else confirmDelete(t);
      });
      watchTypo(root);
      startRain();
      window.addEventListener('hashchange', route);
      route();
    },
    u: {
      ABC: ABC, esc: esc, norm: norm, lettersOnly: lettersOnly, caesar: caesar, modpow: modpow,
      isPrime: isPrime, shuffle: shuffle, calm: calm, vokativ: vokativ, rng: rng, seed: seed, role: role, name: name, teacher: teacher, int: int, el: el, add: add, setFb: setFb,
      answer: answer, pair: pair, memo: memo, alphabet: alphabet, modCalc: modCalc, quiz: quiz, order: order, sort: sort, slides: slides, toast: toast
    }
  };
})();
