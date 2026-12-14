/* Vánoční mise „Tajný Ježíšek v ohrožení“ – bonusová úniková hra pro týmy.
   Je samostatná: nepotřebuje jméno, stranu ani splněnou akademii a nemění body ani diplom.
   Každý tým hraje na svém zařízení, postup se ukládá zvlášť (klíč sifrovaci-akademie-vanoce).
   Živý přehled pro učitele: učitel na #vanoce-prehled dostane kód hry, týmy ho zadají a jejich zařízení
   posílají krátká hlášení (název týmu, strana, zámek, čas, nápovědy) přes veřejnou službu ntfy.sh.
   Adresy: #vanoce, #vanoce-1 … #vanoce-5, #vanoce-konec, #vanoce-prehled, #vanoce-kod-KÓD (předvyplní kód). */
(function (u) {
  'use strict';

  var STORE = 'sifrovaci-akademie-vanoce';
  var LIMIT = 40 * 60;        // odpočet v sekundách
  var HINT_PENALTY = 60;      // nápověda = minuta navíc
  var WRONG_PENALTY = 30;     // špatná odpověď u výběru (zámky 3–5) = 30 sekund navíc
  var WRONG_LOCKS = { 3: 1, 4: 1, 5: 1 };
  var miss = function () { /* nastaví showLock */ };
  var LOCKS = 5;

  /* ---------- uložení hry ---------- */
  function load() {
    try { var g = JSON.parse(localStorage.getItem(STORE) || 'null'); if (g && typeof g.seed === 'number') return clean(g); } catch (e) { /* nic */ }
    return null;
  }
  function clean(g) {
    g.ans = g.ans && typeof g.ans === 'object' ? g.ans : {};
    g.hints = g.hints && typeof g.hints === 'object' ? g.hints : {};
    g.lock = Math.max(1, Math.min(LOCKS + 1, g.lock | 0 || 1));
    g.pen = g.pen | 0;
    g.wrong = g.wrong | 0;
    g.role = g.role === 'utocnik' ? 'utocnik' : 'obrance';
    g.team = String(g.team || 'Tým').slice(0, 30);
    g.id = /^[a-z0-9]{4,16}$/.test(g.id) ? g.id : g.seed.toString(36);
    g.code = validCode(g.code) ? g.code : '';
    return g;
  }
  var game = load();
  function save() { try { localStorage.setItem(STORE, JSON.stringify(game)); } catch (e) { /* soukromý režim */ } }
  function att() { return game && game.role === 'utocnik'; }
  function esc(s) { return u.esc(s); }
  function totalHints() { var t = 0; for (var k in game.hints) t += game.hints[k] | 0; return t; }

  /* ---------- hlášení učiteli (ntfy.sh) ---------- */
  var NTFY = 'https://ntfy.sh/', CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function topic(code) { return 'sifrovaci-akademie-vanoce-' + code.toLowerCase(); }
  function normCode(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
  function validCode(c) { return typeof c === 'string' && c.length === 6 && c.split('').every(function (x) { return CODE_ABC.indexOf(x) >= 0; }); }
  function newCode() {
    var a = new Uint32Array(6), c = '';
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 6; i++) a[i] = Math.floor(Math.random() * 4294967296);
    for (i = 0; i < 6; i++) c += CODE_ABC[a[i] % CODE_ABC.length];
    return c;
  }
  var net = { ok: null, busy: false };
  // Hlášení je vždy celý aktuální stav týmu, takže když se jedno ztratí, další ho nahradí.
  function report() { if (!game || !game.code) return; game.unsent = true; game.rev = (game.rev | 0) + 1; save(); flush(); }
  function flush() {
    if (!game || !game.code || !game.unsent || net.busy || !window.fetch) return;
    var g = game, rev = g.rev, body = JSON.stringify({ app: 'sa-vanoce', v: 1, id: g.id, team: g.team, role: g.role, lock: g.lock, pen: g.pen, hints: totalHints(), wrong: g.wrong, el: elapsed(), end: !!g.end });
    net.busy = true;
    fetch(NTFY + topic(g.code), { method: 'POST', body: body }).then(function (r) {
      net.busy = false; net.ok = r.ok;
      if (r.ok && game && game.id === g.id && game.rev === rev) { game.unsent = false; save(); }
      netChip();
    }, function () { net.busy = false; net.ok = false; netChip(); });
  }
  function netChip() {
    var c = document.querySelector('.xnet');
    if (!c || !game) return;
    c.textContent = game.unsent ? (net.ok === false ? '📡 ⚠️ neodesláno' : '📡 …') : '📡 ' + game.code;
    c.title = game.unsent ? 'Hlášení pro vyučující se zatím nepodařilo odeslat. Zkusí se to znovu samo.' : 'Vyučující vidí váš postup.';
    c.classList.toggle('bad', !!game.unsent && net.ok === false);
  }

  /* ---------- náhoda podle semínka týmu ---------- */
  function rng(name) {
    var h = 2166136261 ^ game.seed;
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
    f.shuffle = function (arr) { arr = arr.slice(); for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
    return f;
  }

  /* ---------- zadání týmu ---------- */
  var MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
  var MORSE_WORDS = ['SNIH', 'DAREK', 'HVEZDA', 'SANE', 'KAPR', 'ZVONEK', 'VLOCKA', 'SVICKA', 'JMELI', 'KOLEDA', 'STROMEK', 'PERNIK'];
  var GIFTS = [
    ['NOVOU LOPATU', ['LOPAT']], ['TEPLE PONOZKY', ['PONOZ']], ['KNIHU O SIFRACH', ['KNIH']], ['VONAVOU SVICKU', ['SVIC']],
    ['HRNEK NA CAJ', ['HRNEK', 'HRNK']], ['PERNIKOVOU CHALOUPKU', ['CHALOUP']], ['STOLNI HRU', ['STOLNI', 'HRU', 'HRA']],
    ['VLNENOU SALU', ['SAL']], ['KALENDAR S KOCKAMI', ['KALENDAR']], ['ZIMNI CEPICI', ['CEPIC']]
  ];
  var WHO = [['pan školník', 'PAN SKOLNIK DOSTANE'], ['paní učitelka', 'PANI UCITELKA'], ['pan ředitel', 'PAN REDITEL']];
  var CRIB = 'TAJNY JEZISEK';
  var LETTERS = [
    ['Prosíme o nový míč na fotbal a sáňky na školní kopec.', 'míč', 'mobil'],
    ['Přejeme si deskovou hru do družiny a teplý čaj o přestávkách.', 'čaj', 'volno'],
    ['Chtěli bychom výlet na hory a nový koš na basketbal.', 'výlet', 'týden'],
    ['Do třídy prosíme rychlovarnou konvici a krabici pastelek.', 'pastelek', 'jedniček'],
    ['Pro naši třídu prosíme kytaru a zpěvník s koledami.', 'kytaru', 'prázdniny'],
    ['Přáli bychom si stolní tenis na chodbu a sněhuláka na dvoře.', 'sněhuláka', 'bazén']
  ];
  var CLASSES = ['6. A', '7. B', '8. A', '9. C', '6. C', '8. B'];
  var KEYS = [[5, 13], [7, 11], [7, 13], [3, 17], [5, 17], [3, 19], [7, 17]];
  var ORDERS = [
    'Spusť rozdávání dárků v 10:00 v tělocvičně.',
    'Spusť rozdávání dárků hned teď v ředitelně.',
    'Zruš rozdávání a pošli všechny dárky na adresu útočníka.',
    'Spusť rozdávání dárků v 11:00 na školním dvoře.',
    'Odlož rozdávání dárků na leden.'
  ];
  var cache = {};
  function P() {
    if (cache.seed === game.seed) return cache.p;
    var r = rng('vanoce'), p = {};
    p.digits = [r.int(1, 9), r.int(0, 9), r.int(0, 9), r.int(0, 9)];
    // 1: Morseovka
    p.word = r.pick(MORSE_WORDS);
    // 2: záměna písmen se známým začátkem
    var gifts = r.shuffle(GIFTS).slice(0, 3);
    p.plain = CRIB + ': ' + WHO[0][1] + ' ' + gifts[0][0] + ', ' + WHO[1][1] + ' ' + gifts[1][0] + ' A ' + WHO[2][1] + ' ' + gifts[2][0] + '. NIKOMU TO NEPROZRAD.';
    p.ask = r.int(0, 2); p.gifts = gifts;
    var abc = u.ABC.split(''), perm;
    do { perm = r.shuffle(abc); } while (perm.some(function (c, i) { return c === abc[i]; }));
    p.key = {}; abc.forEach(function (c, i) { p.key[c] = perm[i]; });
    p.cipher = p.plain.replace(/[A-Z]/g, function (c) { return p.key[c]; });
    // 3: otisky dopisů
    var li = r.shuffle(LETTERS.map(function (_, i) { return i; })).slice(0, 4), cls = r.shuffle(CLASSES).slice(0, 4);
    p.fake = r.int(0, 3);
    p.letters = li.map(function (i, k) {
      var L = LETTERS[i], shown = k === p.fake ? L[0].replace(L[1], L[2]) : L[0];
      return { cls: cls[k], text: shown, stored: hash(L[0]), changed: k === p.fake ? [L[1], L[2]] : null };
    });
    // 4: podpis
    var k, e, phi, d;
    do {
      k = r.pick(KEYS); e = r.pick([5, 7, 11, 13]); phi = (k[0] - 1) * (k[1] - 1); d = inv(e, phi);
    } while (!d || d === e);
    p.n = k[0] * k[1]; p.e = e; p.d = d; p.pq = k;
    var ord = r.shuffle(ORDERS.map(function (_, i) { return i; })).slice(0, 3);
    // pravý rozkaz nesmí být ten o adrese útočníka
    p.good = r.int(0, 2);
    if (ord[p.good] === 2) { var sw = (p.good + 1) % 3; var t = ord[p.good]; ord[p.good] = ord[sw]; ord[sw] = t; }
    var used = {};
    p.orders = ord.map(function (oi, i) {
      var h; do { h = r.int(2, p.n - 2); } while (used[h]); used[h] = 1;
      var s;
      if (i === p.good) s = u.modpow(h, d, p.n);
      else do { s = r.int(2, p.n - 2); } while (u.modpow(s, e, p.n) === h);
      return { label: 'ABC'[i], text: ORDERS[oi], h: h, s: s };
    });
    cache = { seed: game.seed, p: p };
    return p;
  }
  function inv(e, m) { for (var x = 1; x < m; x++) if ((e * x) % m === 1) return x; return 0; }
  // Hračkový „otisk“ (hash): z písmen textu vyrobí čtyřmístné číslo. Malá změna textu změní celý otisk.
  function hash(text) {
    var s = u.lettersOnly(text), h = 7;
    for (var i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i) * (i + 3)) % 9973;
    for (i = 0; i < 3; i++) h = (h * h + 4111) % 9973;
    return ('000' + h).slice(-4);
  }

  /* ---------- čas ---------- */
  function elapsed() { return Math.floor(((game.end || Date.now()) - game.start) / 1000) + game.pen; }
  function fmt(x) { x = Math.abs(x); return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
  function clockText() {
    var left = LIMIT - elapsed();
    return left >= 0 ? '⏱️ ' + fmt(left) : '⏰ přesčas +' + fmt(-left);
  }

  /* ---------- společné části obrazovek ---------- */
  function bar() {
    return '<div class="topbar xbar"><a class="link back" href="#vanoce">← Mise</a>' +
      '<span class="tools"><button type="button" class="tool tool-anim' + (document.body.classList.contains('no-anim') ? ' off' : '') + '" title="Animace" aria-label="Animace">✨</button>' +
      '<span class="chip xteam">' + (att() ? '🕶️ ' : '🛡️ ') + esc(game.team) + '</span>' +
      (game.code ? '<span class="chip xnet"></span>' : '') +
      '<span class="chip xclock" aria-live="off">' + clockText() + '</span></span></div>';
  }
  function keychain() {
    var p = P(), h = '<div class="keychain" aria-label="Získané číslice kódu trezoru">🔑';
    for (var i = 0; i < 4; i++) h += '<span class="kc' + (game.lock > i + 1 ? ' got' : '') + '">' + (game.lock > i + 1 ? p.digits[i] : '?') + '</span>';
    var dots = '';
    for (i = 1; i <= LOCKS; i++) dots += '<a class="ld' + (i < game.lock ? ' ok' : i === game.lock ? ' cur' : '') + '"' + (i <= game.lock || u.teacher ? ' href="#vanoce-' + i + '"' : '') + ' title="Zámek ' + i + '">' + (i < game.lock ? '🔓' : '🔒') + '</a>';
    return h + '</div><div class="lockdots">' + dots + '</div>';
  }
  function tick(root) {
    var retry = 0;
    netChip(); flush();
    var iv = setInterval(function () {
      var c = root.querySelector('.xclock');
      if (!c) return clearInterval(iv);
      c.textContent = clockText();
      c.classList.toggle('over', LIMIT - elapsed() < 0);
      c.classList.toggle('hurry', LIMIT - elapsed() >= 0 && LIMIT - elapsed() < 300);
      if (game.unsent && ++retry % 15 === 0) flush();
    }, 1000);
    u.timers().push(iv);
  }

  /* ---------- úvod ---------- */
  function animBtn() {
    var off = document.body.classList.contains('no-anim');
    return '<button type="button" class="tool tool-anim' + (off ? ' off' : '') + '" aria-pressed="' + (off ? 'false' : 'true') + '" title="Animace" aria-label="Animace">✨</button>';
  }
  function intro(root, preCode) {
    var g = game;
    var html = '<div class="topbar"><a class="link back" href="#">← Šifrovací akademie</a><span class="tools">' + animBtn() + '</span></div>' +
      '<header class="hero xhero"><div class="hero-badge">🎄 VÁNOČNÍ MISE · BONUS</div><h1>Tajný Ježíšek v ohrožení</h1>' +
      '<p class="lead">Ve škole běží systém <b>Tajný Ježíšek</b>: kdo komu dává dárek, je tajné až do rozdávání. Jenže se do něj někdo naboural. Do rozdávání dárků zbývá <b>40 minut</b>.</p></header>';
    if (g) {
      html += '<section class="card center">' + (g.end
        ? '<h2>Mise splněná 🎉</h2><p>Tým <b>' + esc(g.team) + '</b> to zvládl za <b>' + fmt(elapsed()) + '</b>.</p><div class="btn-row"><a class="btn primary" href="#vanoce-konec">🏆 Výsledek a certifikát</a>'
        : '<h2>Rozehraná mise</h2><p>Tým <b>' + esc(g.team) + '</b> (' + (g.role === 'utocnik' ? '🕶️ útočníci' : '🛡️ obránci') + ') je u zámku ' + Math.min(g.lock, LOCKS) + ' z ' + LOCKS + '.</p><div class="btn-row"><a class="btn primary big" href="#vanoce-' + Math.min(g.lock, LOCKS) + '">▶ Pokračovat</a>') +
        '<button type="button" class="btn secondary newgame">Nová hra pro jiný tým</button></div></section>';
    } else {
      html += '<section class="card setup"><h2>Začínáme</h2>' +
        '<label class="field">Kód hry od vyučujících <input class="tcode mono" maxlength="7" placeholder="např. K7QX2M" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>' +
        '<p class="small">Díky kódu uvidí vyučující na svém počítači, jak vám to jde. Bez kódu hrajete jen sami pro sebe.</p>' +
        '<label class="field">Název týmu <input class="tname" maxlength="30" placeholder="např. Sněhové vločky" autocomplete="off"></label>' +
        '<p class="small">Jen vymyšlený název, žádná jména a příjmení.</p>' +
        '<p><b>Za kterou stranu hraje váš tým?</b></p><p class="small">Úkoly jsou pro obě strany stejné, liší se jen příběh. Týmů může být ve třídě kolik chcete, klidně několik na každé straně.</p><div class="roles">' +
        '<button type="button" class="role-card xrole" data-role="obrance"><span class="role-icon">🛡️</span><span class="role-title">Obránci</span><span class="role-text">Útočník Specter rozházel seznam dárků, podstrčil falešný dopis a rozeslal falešné rozkazy. Zachraňte Vánoce!</span></button>' +
        '<button type="button" class="role-card xrole" data-role="utocnik"><span class="role-icon"><span class="ico-dark">🕶️</span></span><span class="role-title">Útočníci</span><span class="role-text">Vaše parta chce jako první zjistit, kdo co dostane, a dostat se až k trezoru s dárky. (Jen ve hře!)</span></button>' +
        '</div><div class="feedback" aria-live="polite"></div></section>';
    }
    html += '<section class="card"><h2>Jak se hraje</h2><ul class="ticks">' +
      '<li>👥 Hraje se v týmech (kolik týmů chcete). Každý tým hraje na svém počítači, tabletu nebo telefonu. Z akademie nemusíte mít nic splněného.</li>' +
      '<li>🔒 Čeká vás 5 zámků. Každý vás naučí nový trik z kryptografie a dá vám jednu číslici kódu trezoru.</li>' +
      '<li>⏱️ Máte 40 minut. Každá nápověda stojí minutu navíc. U zámků 3 až 5 přidá každá špatná odpověď 30 sekund, takže nehádejte.</li>' +
      '<li>🏆 Na konci uvidíte svůj čas a můžete si vytisknout vánoční certifikát.</li></ul>' +
      '<p class="small teacher-link">👩‍🏫 Pro vyučující: <a href="#vanoce-prehled">živý přehled týmů a kód hry</a></p></section>';
    root.innerHTML = html;
    var tc = root.querySelector('.tcode');
    if (tc) {
      if (preCode) tc.value = preCode;
      tc.addEventListener('input', function () { tc.value = normCode(tc.value); });
    }
    var ng = root.querySelector('.newgame');
    if (ng) {
      var armed = false;
      ng.addEventListener('click', function () {
        if (!armed) { armed = true; ng.textContent = '⚠️ Opravdu? Postup týmu se smaže. Klikněte znovu.'; return; }
        try { localStorage.removeItem(STORE); } catch (e) { /* nic */ }
        var keep = game && game.code;
        game = null; intro(root, keep);
        var f = root.querySelector('.tcode'); if (f) f.focus();
      });
    }
    root.querySelectorAll('.xrole').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = root.querySelector('.tname'), name = t.value.trim().replace(/\s+/g, ' '), code = normCode(tc.value), fb = root.querySelector('.setup .feedback');
        if (code && !validCode(code)) { u.setFb(fb, false, 'Kód hry má 6 znaků (písmena a číslice). Zkontrolujte ho, nebo pole nechte prázdné.'); tc.focus(); return; }
        if (name.length < 2) { u.setFb(fb, false, 'Nejdřív napište název týmu.'); t.focus(); return; }
        var seed = Math.floor(Math.random() * 4294967296);
        game = clean({ seed: seed, id: (seed.toString(36) + Math.random().toString(36).slice(2, 6)).slice(0, 12), team: name, role: b.getAttribute('data-role'), code: code, start: Date.now(), pen: 0, lock: 1, ans: {}, hints: {} });
        save(); report();
        location.hash = '#vanoce-1';
      });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- zámky ---------- */
  var LOCK = {};

  LOCK[1] = {
    title: 'Blikající stromeček',
    story: function () {
      return att() ? 'Na školním stromečku bliká hvězda. Správce systému si tak prý pro zábavu „schoval“ heslo do systému Tajný Ježíšek. To je ale nápad!'
        : 'Na školním stromečku začala blikat hvězda. Specter ji ovládl a nechal v ní vzkaz: heslo, kterým systém zamkl.';
    },
    hints: function () { var w = P().word; return ['Krátké bliknutí je tečka (•), dlouhé čárka (—). Lomítko odděluje písmena. Každou skupinu najdi v tabulce.', 'První písmeno je ' + w[0] + ', heslo má ' + w.length + ' písmen.']; },
    solution: function () { return P().word; },
    render: function (b, done) {
      var w = P().word;
      b.innerHTML = '<div class="tree-wrap"><div class="tree" aria-hidden="true"><span class="star">★</span><span class="tree-body">🎄</span></div>' +
        '<div><button type="button" class="btn play">▶ Přehrát světýlka</button><p class="small">Sledujte hvězdu: krátké bliknutí = tečka, dlouhé = čárka.</p></div></div>' +
        '<div class="tape mono" aria-live="polite"></div>' +
        '<details class="morse-table"><summary>📖 Tabulka Morseovy abecedy</summary><div class="mt-grid mono">' +
        Object.keys(MORSE).map(function (k) { return '<span><b>' + k + '</b> ' + MORSE[k].replace(/\./g, '•').replace(/-/g, '—') + '</span>'; }).join('') + '</div></details>' +
        '<div class="callout">💡 <b>Morseovka není šifra, ale kód.</b> Tabulku zná každý, takže nic neutají, jen převádí písmena na signály (světlo, zvuk, rádio). Šifra potřebuje tajný klíč.</div>';
      var star = b.querySelector('.star'), tape = b.querySelector('.tape'), m = u.memo();
      var full = w.split('').map(function (c) { return MORSE[c].replace(/\./g, '•').replace(/-/g, '—'); }).join(' / ');
      function showAll() { tape.textContent = full; }
      if (m.get() || u.calm()) showAll();
      b.querySelector('.play').addEventListener('click', function () {
        if (u.calm()) { showAll(); m.set(1); return; }
        var seq = [], U = 170;
        w.split('').forEach(function (c, ci) {
          MORSE[c].split('').forEach(function (s, si) { seq.push({ on: s === '.' ? U : 3 * U, sym: s === '.' ? '•' : '—', gap: si < MORSE[c].length - 1 ? U : 3 * U, sep: si === MORSE[c].length - 1 && ci < w.length - 1 }); });
        });
        tape.textContent = '';
        var i = 0, btn = this; btn.disabled = true;
        (function next() {
          if (!star.isConnected) return;
          if (i >= seq.length) { btn.disabled = false; m.set(1); return; }
          var s = seq[i++];
          star.classList.add('lit');
          u.timers().push(setTimeout(function () {
            star.classList.remove('lit');
            tape.textContent += s.sym + (s.sep ? ' / ' : '');
            u.timers().push(setTimeout(next, s.gap));
          }, s.on));
        })();
      });
      u.answer(b, {
        label: 'Heslo z hvězdy:',
        check: function (v) { return u.lettersOnly(v) === w || 'Tohle heslo systém nepustí. Zkontrolujte každé písmeno v tabulce.'; },
        success: 'Heslo <b>' + w + '</b> sedí. První zámek je venku!',
        onOk: done
      });
    }
  };

  LOCK[2] = {
    title: 'Rozházený seznam dárků',
    story: function () {
      return att() ? 'Jste v systému! Seznam, kdo co komu dává, je ale zašifrovaný: každé písmeno je nahrazené jiným. Klíč nemáte. Máte ale dvě zbraně: <b>známý začátek</b> a <b>počítání písmen</b>.'
        : 'Specter seznam dárků zašifroval: každé písmeno nahradil jiným. Klíč nemáme. Máme ale dvě zbraně: <b>známý začátek</b> a <b>počítání písmen</b>.';
    },
    hints: function () {
      var p = P();
      return ['Porovnejte první dvě slova šifry s „TAJNY JEZISEK“ a zapište, které písmeno je které.',
        'Slova, kde už znáte skoro všechna písmena, dokončíte odhadem (třeba „PAN“, „PANI“, „DOSTANE“). Pomůže i graf: nejčastější písmena v češtině jsou O, E, A, N, I.',
        WHO[p.ask][0][0].toUpperCase() + WHO[p.ask][0].slice(1) + ' dostane: ' + p.gifts[p.ask][0] + '.'];
    },
    solution: function () { var p = P(); return p.gifts[p.ask][0] + ' (celý text: ' + p.plain + ')'; },
    render: function (b, done) {
      var p = P(), letters = {}, counts = {};
      p.cipher.replace(/[A-Z]/g, function (c) { counts[c] = (counts[c] || 0) + 1; letters[c] = 1; });
      var used = Object.keys(letters).sort(), max = Math.max.apply(null, used.map(function (c) { return counts[c]; }));
      var byFreq = used.slice().sort(function (a, c) { return counts[c] - counts[a] || (a < c ? -1 : 1); });
      b.innerHTML =
        '<p>🔎 <b>Známý začátek:</b> každý seznam ze systému začíná slovy <b class="mono">TAJNY JEZISEK</b>. Díky tomu hned znáte několik písmen. (Při luštění Enigmy za 2. světové války se takovému známému kousku zprávy říkalo „crib“.)</p>' +
        '<div class="ciph mono big-code"></div>' +
        '<h3>Kolikrát je ve zprávě které písmeno</h3><div class="freq">' + byFreq.map(function (c) {
          return '<span class="fq"><span class="fq-bar" style="height:' + Math.round(8 + 52 * counts[c] / max) + 'px"></span><b class="mono">' + c.toLowerCase() + '</b><small>' + counts[c] + '</small></span>';
        }).join('') + '</div><p class="small">Nejčastější písmena v české větě (bez háčků a čárek) bývají O, E, A, N, I, T, S.</p>' +
        '<h3>Tabulka záměny</h3><p class="small">Pod šifrové písmeno napište, jaké je doopravdy. Text nahoře se hned přepisuje.</p>' +
        '<div class="subst">' + used.map(function (c) { return '<label class="sb"><b class="mono">' + c + '</b><input maxlength="1" class="mono" data-c="' + c + '" autocomplete="off" spellcheck="false" aria-label="Šifrové ' + c + ' je"></label>'; }).join('') + '</div>';
      var m = u.memo(), map = m.get() && typeof m.get() === 'object' ? m.get() : {};
      var ciph = b.querySelector('.ciph');
      function draw() {
        ciph.innerHTML = p.cipher.split('').map(function (c) {
          if (!/[A-Z]/.test(c)) return c === ' ' ? ' ' : c;
          return map[c] ? '<span class="pl">' + map[c] + '</span>' : '<span class="cp">' + c.toLowerCase() + '</span>';
        }).join('');
      }
      b.querySelectorAll('.subst input').forEach(function (i) {
        var c = i.getAttribute('data-c');
        if (map[c]) i.value = map[c];
        i.addEventListener('input', function () {
          var v = u.lettersOnly(i.value).slice(-1);
          i.value = v;
          if (v) map[c] = v; else delete map[c];
          m.set(map); draw();
          if (v) { var all = b.querySelectorAll('.subst input'), k = Array.prototype.indexOf.call(all, i); if (all[k + 1]) all[k + 1].focus(); }
        });
      });
      draw();
      add(b, '<p class="small">Šifrová písmena jsou malá a tmavší, vaše odhady velká a zelená.</p>');
      var g = p.gifts[p.ask];
      u.answer(b, {
        label: 'Co dostane ' + WHO[p.ask][0] + '?',
        check: function (v) {
          var x = u.lettersOnly(v);
          if (g[1].some(function (s) { return x.indexOf(s) >= 0; })) return true;
          if (p.gifts.some(function (o, i) { return i !== p.ask && o[1].some(function (s) { return x.indexOf(s) >= 0; }); })) return 'Tenhle dárek dostane někdo jiný. Najděte v textu, komu je určený.';
          return 'Tohle v seznamu není. Dešifrujte ještě pár písmen.';
        },
        success: '🎁 ' + WHO[p.ask][0][0].toUpperCase() + WHO[p.ask][0].slice(1) + ' dostane <b>' + g[0] + '</b>. Seznam je prolomený!',
        onOk: done
      });
    }
  };
  function add(c, h) { return u.add(c, h); }

  LOCK[3] = {
    title: 'Podvržený dopis',
    story: function () {
      return att() ? 'Zkusíte podstrčit falešný dopis s přáním? Někdo z vaší party to už udělal: v jednom dopise přepsal jediné slovo. Zjistěte, jestli si toho systém všimne.'
        : 'Specter přepsal jeden z dopisů s přáním tříd. Změnil v něm jediné slovo. Naštěstí si systém ke každému dopisu uložil <b>otisk</b>.';
    },
    hints: function () { return ['U každého dopisu klikněte na „Spočítat otisk“ a porovnejte ho s otiskem uloženým v systému.', 'Podvržený je dopis třídy ' + P().letters[P().fake].cls + '.']; },
    solution: function () { var p = P(), f = p.letters[p.fake]; return 'třída ' + f.cls + ' (slovo „' + f.changed[0] + '“ změněno na „' + f.changed[1] + '“); 2. otázka: ano, otisk spočítá kdokoli'; },
    render: function (b, done) {
      var p = P();
      b.innerHTML =
        '<div class="callout">🧬 <b>Otisk (hash)</b> je krátké číslo, které se spočítá z celého textu. Stejný text dá vždycky stejný otisk, ale stačí změnit jediné písmeno a otisk je úplně jiný. Z otisku se text zpátky vyrobit nedá.</div>' +
        '<h3>🧪 Otiskovač – vyzkoušejte si to</h3><div class="answer-row"><input class="try mono" value="Veselé Vánoce" aria-label="Text pro otisk" autocomplete="off"><output class="try-out mono big-num"></output></div>' +
        '<p class="small">Změňte jedno písmeno (třeba V na v nebo e na a) a sledujte otisk.</p>' +
        '<h3>📬 Dopisy v systému</h3><div class="xletters"></div>';
      var t = b.querySelector('.try'), to = b.querySelector('.try-out');
      function upd() { to.textContent = hash(t.value); }
      t.addEventListener('input', upd); upd();
      var box = b.querySelector('.xletters');
      p.letters.forEach(function (L) {
        var c = add(box, '<div class="xletter"><div class="l-head">✉️ Dopis třídy <b>' + L.cls + '</b></div><p class="l-text"></p>' +
          '<div class="l-foot"><span>Otisk uložený v systému: <b class="mono">' + L.stored + '</b></span><button type="button" class="btn small calc">Spočítat otisk</button><span class="l-now mono"></span></div></div>');
        c.querySelector('.l-text').textContent = '„' + L.text + '“';
        c.querySelector('.calc').addEventListener('click', function () {
          var h = hash(L.text), ok = h === L.stored;
          c.querySelector('.l-now').innerHTML = 'Teď: <b>' + h + '</b> ' + (ok ? '✅' : '❌');
          c.classList.toggle('bad-letter', !ok);
        });
      });
      u.quiz(b, [
        { q: 'Který dopis je podvržený?', keepOrder: true,
          options: p.letters.map(function (L, i) { return { t: 'Dopis třídy ' + L.cls, ok: i === p.fake, why: i === p.fake ? 'Ano! Spočítaný otisk nesedí s uloženým, takže text někdo změnil.' : 'Otisk tohohle dopisu sedí, ten je v pořádku.' }; }) },
        { q: 'Mohl útočník po přepsání dopisu spočítat nový otisk a přepsat ho v systému taky?',
          options: [
            { t: 'Ano. Otisk umí spočítat kdokoli, žádný klíč k tomu není potřeba.', ok: true, why: 'Přesně tak. Otisk sám odhalí jen náhodnou nebo neopatrnou změnu. Proti útočníkovi je potřeba ještě <b>digitální podpis</b> – to je další zámek.' },
            { t: 'Ne, otisk se nedá spočítat bez tajného klíče.', why: 'Ale dá. Otiskovač nahoře jste si sami vyzkoušeli a žádný klíč jste nepotřebovali.' },
            { t: 'Ne, otisk se po uložení nedá změnit.', why: 'Kdo se dostane do systému, může přepsat i uložený otisk. Proto samotný otisk nestačí.' }
          ] }
      ], done, miss);
    }
  };

  LOCK[4] = {
    title: 'Pravý rozkaz',
    story: function () {
      return att() ? 'Chcete poslat vlastní rozkaz k rozdávání dárků. Systém ale přijme jen rozkaz <b>podepsaný Ježíškovým klíčem</b>. Zjistěte, který ze tří rozkazů v systému je pravý – a proč ten váš neprojde.'
        : 'Do systému dorazily tři rozkazy ke spuštění rozdávání dárků. Dva podvrhl Specter. Pravý rozkaz je <b>podepsaný Ježíškovým klíčem</b>. Najděte ho.';
    },
    hints: function () {
      var p = P(), o = p.orders[0];
      return ['Do kalkulačky dejte podpis, nahoru mocninu e = ' + p.e + ' a za „mod“ n = ' + p.n + '. Výsledek porovnejte s otiskem rozkazu.',
        'Rozkaz A: ' + o.s + '^' + p.e + ' mod ' + p.n + ' = ' + u.modpow(o.s, p.e, p.n) + ', otisk je ' + o.h + (u.modpow(o.s, p.e, p.n) === o.h ? ' – sedí!' : ' – nesedí.'),
        'Pravý je rozkaz ' + p.orders[p.good].label + '.'];
    },
    solution: function () { var p = P(); return 'rozkaz ' + p.orders[p.good].label + ' (n = ' + p.pq[0] + ' × ' + p.pq[1] + ', e = ' + p.e + ', d = ' + p.d + ')'; },
    render: function (b, done) {
      var p = P();
      b.innerHTML =
        '<div class="callout">✍️ <b>Digitální podpis</b> funguje jako RSA pozpátku. Ježíšek vezme otisk rozkazu a „zašifruje“ ho svým <b>soukromým klíčem</b>. Ten má jen on. Ověřit podpis ale umí kdokoli <b>veřejným klíčem</b>: <span class="mono">podpis<sup>e</sup> mod n</span> musí vyjít stejně jako otisk.</div>' +
        '<div class="keys"><div class="key pub">🔓 Ježíškův veřejný klíč<br><b class="mono">n = ' + p.n + ', e = ' + p.e + '</b></div></div>' +
        '<div class="orders">' + p.orders.map(function (o) {
          return '<div class="order-card"><div class="l-head">📜 Rozkaz ' + o.label + '</div><p>„' + o.text + '“</p><p class="mono small">otisk = <b>' + o.h + '</b> · podpis = <b>' + o.s + '</b></p></div>';
        }).join('') + '</div><div class="cc"></div>';
      u.modCalc(b.querySelector('.cc'), null, p.e, p.n);
      u.quiz(b, [
        { q: 'Který rozkaz je opravdu od Ježíška?', keepOrder: true,
          options: p.orders.map(function (o, i) { return { t: 'Rozkaz ' + o.label, ok: i === p.good, why: i === p.good ? 'Ano! ' + o.s + '<sup>' + p.e + '</sup> mod ' + p.n + ' = ' + o.h + ', přesně otisk rozkazu.' : 'Podpis nesedí: ' + o.s + '<sup>' + p.e + '</sup> mod ' + p.n + ' = ' + u.modpow(o.s, p.e, p.n) + ', ale otisk je ' + o.h + '.' }; }) },
        { q: att() ? 'Proč váš vlastní rozkaz systém nepřijme?' : 'Proč Specter nedokázal podpis zfalšovat?',
          options: [
            { t: 'K podepsání je potřeba soukromý klíč a ten má jen Ježíšek.', ok: true, why: 'Správně. Veřejný klíč umí podpis jen ověřit, ne vyrobit.' },
            { t: 'Protože podpis je napsaný jinou barvou.', why: '😄 Digitální podpis je číslo, ne obrázek.' },
            { t: 'Protože neznal veřejný klíč.', why: 'Veřejný klíč zná každý, je přece veřejný. Na výrobu podpisu ale nestačí.' }
          ] }
      ], function () {
        add(b, '<div class="callout warn">⚠️ Háček: Ježíškův klíč je malý (n = ' + p.n + '). Kdo by n rozložil na ' + p.pq[0] + ' × ' + p.pq[1] + ' jako v kapitole o RSA, spočítal by soukromý klíč a podpis zfalšoval. Skutečné podpisy proto používají obrovské klíče a nově i postkvantové podpisy (např. ML-DSA).</div>');
        done();
      }, miss);
    }
  };

  LOCK[5] = {
    title: 'Trezor s dárky',
    story: function () {
      return att() ? 'Stojíte před trezorem s dárky. Otevře ho čtyřmístný kód z číslic, které jste získali. Trezor se ale nejdřív zeptá, jestli víte, co jste se cestou naučili.'
        : 'Poslední krok: trezor s dárky. Otevře ho čtyřmístný kód z číslic, které jste získali. Trezor se ale nejdřív zeptá, jestli víte, co jste se cestou naučili.';
    },
    hints: function () { return ['Číslice kódu máte nahoře v řádku s klíčem 🔑, v pořadí zámků 1 až 4.']; },
    solution: function () { return 'třídění: kód / šifra / otisk / podpis; kód trezoru ' + P().digits.join(''); },
    render: function (b, done) {
      var p = P();
      b.innerHTML = '<p>Ke každé věci z mise vyberte, co to bylo:</p>';
      var G = ['📡 Kód', '🔐 Šifra', '🧬 Otisk', '✍️ Podpis'];
      // Rámeček na kód musí mít třídy dřív, než se obnoví třídění (onDone se pak zavolá hned při vykreslení).
      var codeBox = document.createElement('div');
      codeBox.className = 'vault hidden'; codeBox.innerHTML = '<h3>🔐 Kód trezoru</h3>';
      u.sort(b, {
        groups: G,
        items: [
          { name: '⭐ Blikající hvězda (Morseovka)', group: 0, why: 'Kód: tabulku zná každý, nic neutají.' },
          { name: '🎁 Seznam se záměnou písmen', group: 1, why: 'Šifra: bez klíče to nejde přečíst (ale slabou šifru jste prolomili).' },
          { name: '✉️ Číslo, které prozradí změnu dopisu', group: 2, why: 'Otisk: změna jediného písmena změní celé číslo.' },
          { name: '📜 Ověření rozkazu veřejným klíčem', group: 3, why: 'Podpis: vyrobit ho umí jen majitel soukromého klíče.' }
        ],
        onDone: function () { codeBox.classList.remove('hidden'); },
        onWrong: miss
      });
      b.appendChild(codeBox);
      if (b.querySelectorAll('.sort-card.solved').length === 4) codeBox.classList.remove('hidden');
      u.answer(codeBox, {
        label: 'Čtyřmístný kód:', numeric: true, placeholder: '????',
        check: function (v) { return v.replace(/\D/g, '') === p.digits.join('') || 'Trezor zabzučel a zůstal zavřený. Zkontrolujte pořadí číslic.'; },
        success: '🎉 Cvak! Trezor je otevřený.',
        onWrong: miss,
        onOk: function () { done(); }
      });
    }
  };

  function showLock(root, n) {
    if (!game) { location.hash = '#vanoce'; return; }
    if (n > game.lock && !u.teacher) { location.hash = '#vanoce-' + Math.min(game.lock, LOCKS); return; }
    var L = LOCK[n], hintList = L.hints(), used = game.hints[n] | 0, solved = n < game.lock;
    root.innerHTML = bar() + keychain() +
      '<section class="card step xlock"><div class="kind kind-break">🔒 Zámek ' + n + ' z ' + LOCKS + '</div><h1>' + L.title + '</h1>' +
      '<div class="story">' + L.story() + '</div>' +
      (WRONG_LOCKS[n] ? '<p class="penalty-note">⚠️ <b>Pozor:</b> každá špatná odpověď v tomto zámku přidá k vašemu času <b>30 sekund</b>. Než kliknete, ověřte si to.</p>' : '') +
      '<div class="step-body"></div><div class="hints"></div></section>' +
      '<div class="after"></div>';
    var hb = root.querySelector('.hints');
    if (u.teacher) add(hb, '<p class="solution"></p>').innerHTML = '👩‍🏫 <b>Řešení:</b> ' + L.solution();
    function showHint(i) { add(hb, '<p class="hint"></p>').innerHTML = '💡 ' + hintList[i]; }
    for (var i = 0; i < Math.min(used, hintList.length); i++) showHint(i);
    if (used < hintList.length) {
      var btn = add(hb, '<button type="button" class="link hint-btn">💡 Nápověda (+1 minuta)</button>');
      btn.addEventListener('click', function () {
        var k = game.hints[n] | 0;
        if (k >= hintList.length) return;
        if (!solved) game.pen += HINT_PENALTY;
        game.hints[n] = k + 1; save();
        if (!solved) report();
        btn.remove(); showHint(k);
        if (k + 1 < hintList.length) hb.appendChild(btn);
        var c = root.querySelector('.xclock'); if (c) c.textContent = clockText();
        if (!solved) u.toast('+1 minuta');
      });
    }
    miss = function () {
      if (!WRONG_LOCKS[n] || solved || game.end) return;
      game.pen += WRONG_PENALTY; game.wrong++; save(); report();
      var c = root.querySelector('.xclock'); if (c) c.textContent = clockText();
      u.toast('❌ +30 s');
    };
    var after = root.querySelector('.after');
    function finish(restored) {
      solved = true;
      if (n === LOCKS) {
        if (!game.end) { game.end = Date.now(); game.lock = LOCKS + 1; save(); report(); }
        if (!restored) setTimeout(function () { location.hash = '#vanoce-konec'; }, 900);
        else after.innerHTML = '<div class="btn-row"><a class="btn primary big" href="#vanoce-konec">🏆 Výsledek</a></div>';
        return;
      }
      if (game.lock === n) { game.lock = n + 1; save(); report(); }
      var d = P().digits[n - 1];
      after.innerHTML = '<section class="card center unlocked"><div class="big-icon">🔓</div><p class="lead">Zámek ' + n + ' je otevřený! Číslice kódu trezoru: <b class="digit">' + d + '</b></p>' +
        '<div class="btn-row"><a class="btn primary big" href="#vanoce-' + (n + 1) + '">Další zámek →</a></div></section>';
      var kc = root.querySelectorAll('.keychain .kc')[n - 1];
      if (kc) { kc.textContent = d; kc.classList.add('got'); }
      if (!restored) after.scrollIntoView({ behavior: u.calm() ? 'auto' : 'smooth', block: 'center' });
    }
    u.scope('L' + n, game.ans, save);
    var restoring = true;
    L.render(root.querySelector('.step-body'), function () { finish(restoring); });
    restoring = false;
    tick(root);
    window.scrollTo(0, 0);
  }

  /* ---------- konec a certifikát ---------- */
  function showEnd(root) {
    if (!game || !game.end) { location.hash = '#vanoce'; return; }
    var t = elapsed(), inTime = t <= LIMIT, d = new Date(game.end);
    var head = att() ? (inTime ? '🕶️ Systém prolomen!' : '🕶️ Prolomeno, i když po čase') : (inTime ? '🎄 Vánoce zachráněny!' : '🎄 Zachráněno na poslední chvíli');
    var text = att()
      ? 'Zjistili jste, kdo co dostane, a dostali jste se až k trezoru. Podpis rozkazu jste ale zfalšovat nedokázali: bez soukromého klíče to nejde.'
      : 'Prolomili jste Specterovu šifru, odhalili podvržený dopis, našli pravý rozkaz a otevřeli trezor. Rozdávání dárků může začít!';
    root.innerHTML = '<div class="topbar no-print"><a class="link back" href="#vanoce">← Mise</a></div>' +
      '<section class="card center no-print"><div class="big-icon">🏆</div><h1>' + head + '</h1><p class="lead">' + text + '</p>' +
      '<p class="xtime">Čas týmu <b>' + esc(game.team) + '</b>: <b>' + fmt(t) + '</b>' + penText() + '</p>' +
      (inTime ? '<p>Stihli jste to v limitu 40 minut. 🎉</p>' : '<p>Limit 40 minut jste přetáhli o ' + fmt(t - LIMIT) + ', ale mise je splněná.</p>') +
      (att() ? '<p class="small">⚖️ Útočit se smí jen ve hře. Vniknout do cizího systému bez svolení je trestný čin.</p>' : '') +
      '<div class="btn-row"><button type="button" class="btn primary print">🖨️ Vytisknout certifikát</button><a class="btn secondary" href="#vanoce">Nová hra pro další tým</a></div></section>' +
      '<div class="diploma xcert"><div class="d-inner"><div class="d-seal">🎄</div><div class="d-small">Šifrovací akademie · vánoční mise</div><h1>Certifikát</h1>' +
      '<p>Tým</p><div class="d-name"></div>' +
      '<p>' + (att() ? 'prolomil zabezpečení systému Tajný Ježíšek' : 'zachránil systém Tajný Ježíšek před útočníkem Specterem') + ' a cestou se naučil Morseovku, frekvenční analýzu, otisky a digitální podpis.</p>' +
      '<p class="d-score">Čas: ' + fmt(t) + '</p><p class="d-date">' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() + '</p></div></div>';
    root.querySelector('.d-name').textContent = game.team;
    root.querySelector('.print').addEventListener('click', function () { try { window.print(); } catch (e) { /* tisk zakázán */ } });
    window.scrollTo(0, 0);
  }

  /* ---------- živý přehled pro učitele ---------- */
  var TSTORE = 'sifrovaci-akademie-vanoce-ucitel';
  function loadT() { try { var t = JSON.parse(localStorage.getItem(TSTORE) || 'null'); if (t && validCode(t.code)) return t; } catch (e) { /* nic */ } return null; }
  function saveT(t) { try { localStorage.setItem(TSTORE, JSON.stringify(t)); } catch (e) { /* nic */ } }
  // Hlášení z ntfy.sh je cizí vstup: bereme jen známá pole se správným typem a rozsahem.
  function penText() {
    var w = game.wrong * WRONG_PENALTY, h = game.pen - w, parts = [];
    if (h > 0) parts.push(fmt(h) + ' za nápovědy');
    if (w > 0) parts.push(fmt(w) + ' za ' + game.wrong + (game.wrong === 1 ? ' špatnou odpověď' : game.wrong < 5 ? ' špatné odpovědi' : ' špatných odpovědí'));
    return parts.length ? ' (z toho ' + parts.join(' a ') + ')' : '';
  }
  function readReport(m) {
    var d; try { d = JSON.parse(m.message); } catch (e) { return null; }
    if (!d || d.app !== 'sa-vanoce' || typeof d.id !== 'string' || !/^[a-z0-9]{4,16}$/.test(d.id)) return null;
    var num = function (x, lo, hi) { x = Math.floor(+x); return x >= lo && x <= hi ? x : null; };
    var r = { id: d.id, team: String(d.team || '').slice(0, 30) || '?', role: d.role === 'utocnik' ? 'utocnik' : 'obrance',
      lock: num(d.lock, 1, LOCKS + 1), pen: num(d.pen, 0, 36000), hints: num(d.hints, 0, 99), wrong: num(d.wrong, 0, 999) || 0, el: num(d.el, 0, 864000), end: d.end === true, time: num(m.time, 0, 1e11) };
    return r.lock === null || r.el === null || r.time === null ? null : r;
  }
  function dashboard(root) {
    var T = loadT();
    if (!T) { T = { code: newCode() }; saveT(T); }
    var link = location.href.split('#')[0].replace(/[?&]ucitel\b/, '') + '#vanoce-kod-' + T.code;
    var qr = ''; try { qr = '<div class="qr">' + QR.svg(link) + '</div>'; } catch (e) { /* bez QR */ }
    root.innerHTML = '<div class="topbar"><a class="link back" href="#vanoce">← Vánoční mise</a><span class="tools">' + animBtn() + '</span></div>' +
      '<section class="card dash-head"><div><div class="hero-badge">👩‍🏫 ŽIVÝ PŘEHLED TÝMŮ</div><h1>Kód hry: <span class="mono big-code dash-code">' + T.code + '</span></h1>' +
      '<p>Týmy otevřou vánoční misi, zadají tenhle kód a pak se tu objeví. Nebo načtou QR kód. Ten otevře misi s už vyplněným kódem.</p>' +
      '<p class="small mono dash-link"></p><p class="dash-status small" aria-live="polite">⏳ Připojuji se…</p></div>' + qr + '</section>' +
      '<section class="card"><div class="dash-sum"></div><div class="table-wrap"><table class="dash"><thead><tr><th>#</th><th>Tým</th><th>Strana</th><th>Zámky</th><th>Čas</th><th title="nápovědy (+1 min)">💡</th><th title="špatné odpovědi (+30 s)">❌</th><th>Hlášeno</th></tr></thead><tbody></tbody></table></div>' +
      '<p class="small"><span class="lks ok">✓</span> otevřený zámek · <span class="lks cur">3</span> zámek, na kterém tým právě je · <span class="lks">4</span> zatím zavřený</p><p class="small">Čas běží od chvíle, kdy tým začal, a zahrnuje čas navíc: 💡 nápověda +1 min, ❌ špatná odpověď v zámcích 3–5 +30 s. Pořadí: nejdřív hotové týmy podle času, pak podle počtu zámků.</p>' +
      '<div class="btn-row"><button type="button" class="btn secondary newcode">Nový kód (další hodina)</button></div></section>' +
      '<p class="small center">Hlášení jdou přes veřejnou službu ntfy.sh. Obsahují jen název týmu, stranu, zámek, čas a počet nápověd. Kdo zná kód, může je číst.</p>';
    root.querySelector('.dash-link').textContent = link;
    var teams = {}, tbody = root.querySelector('tbody'), status = root.querySelector('.dash-status'), es = null, poll = null;
    function onMsg(m) {
      if (!m || m.event !== 'message') return;
      var r = readReport(m);
      if (r && (!teams[r.id] || teams[r.id].time <= r.time)) { teams[r.id] = r; draw(); }
    }
    function now() { return Date.now() / 1000; }
    function timeOf(t) { return t.end ? t.el : Math.max(t.el, Math.floor(t.el + now() - t.time)); }
    function draw() {
      var list = Object.keys(teams).map(function (k) { return teams[k]; });
      list.sort(function (a, b) { return (b.end - a.end) || (a.end ? timeOf(a) - timeOf(b) : (b.lock - a.lock) || (timeOf(a) - timeOf(b))); });
      root.querySelector('.dash-sum').innerHTML = list.length ? 'Týmů: <b>' + list.length + '</b> · hotovo: <b>' + list.filter(function (t) { return t.end; }).length + '</b>' : '<p class="muted">Zatím se nepřihlásil žádný tým.</p>';
      tbody.innerHTML = list.map(function (t, i) {
        var locks = '';
        for (var k = 1; k <= LOCKS; k++) locks += k < t.lock ? '<span class="lks ok" title="zámek ' + k + ' otevřený">✓</span>' : '<span class="lks' + (k === t.lock ? ' cur' : '') + '" title="zámek ' + k + (k === t.lock ? ' – tady tým je' : ' zavřený') + '">' + k + '</span>';
        var tt = timeOf(t), ago = Math.max(0, Math.round((now() - t.time) / 60));
        return '<tr class="' + (t.end ? 'fin' : '') + (tt > LIMIT ? ' late' : '') + '"><td>' + (i + 1) + '.</td><td class="tn">' + esc(t.team) + '</td><td>' + (t.role === 'utocnik' ? '🕶️' : '🛡️') + '</td>' +
          '<td class="lk" title="' + (t.end ? 'hotovo' : 'u zámku ' + t.lock) + '">' + locks + (t.end ? ' 🏆' : '') + '</td><td class="mono">' + fmt(tt) + '</td><td>' + t.hints + '</td><td>' + t.wrong + '</td>' +
          '<td class="small">' + (ago < 1 ? 'teď' : 'před ' + ago + ' min') + '</td></tr>';
      }).join('');
    }
    var url = NTFY + topic(T.code);
    function startPoll() {
      if (poll) return;
      var go = function () {
        if (!root.querySelector('.dash')) return;
        fetch(url + '/json?poll=1&since=all').then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (txt) {
          txt.split('\n').forEach(function (l) { if (l) { try { onMsg(JSON.parse(l)); } catch (e) { /* nic */ } } });
          status.textContent = '🟢 Připojeno (obnovuje se každých 20 s)';
        }).catch(function () { status.textContent = '🔴 Nedaří se spojit se službou ntfy.sh. Zkusím to znovu. Možná ji blokuje školní síť.'; });
      };
      go(); poll = setInterval(go, 20000); u.timers().push(poll);
    }
    if (window.EventSource) {
      var fails = 0;
      es = new EventSource(url + '/sse?since=all');
      es.onopen = function () { fails = 0; status.textContent = '🟢 Připojeno, přehled se obnovuje sám'; };
      es.onmessage = function (e) { try { onMsg(JSON.parse(e.data)); } catch (x) { /* nic */ } };
      es.onerror = function () {
        status.textContent = '🟠 Spojení vypadlo, připojuji se znovu…';
        if (++fails >= 3) { es.close(); es = null; startPoll(); }
      };
    } else startPoll();
    // překreslení časů a úklid spojení po odchodu z přehledu
    var iv = setInterval(function () {
      if (!root.querySelector('.dash')) { if (es) es.close(); return clearInterval(iv); }
      draw();
    }, 1000);
    u.timers().push(iv);
    window.addEventListener('hashchange', function off() { if (es) es.close(); window.removeEventListener('hashchange', off); });
    var nc = root.querySelector('.newcode'), armed = false;
    nc.addEventListener('click', function () {
      if (!armed) { armed = true; nc.textContent = '⚠️ Opravdu? Týmy se starým kódem tu přestanou být vidět. Klikněte znovu.'; return; }
      if (es) es.close();
      saveT({ code: newCode() }); dashboard(root);
    });
    draw();
    window.scrollTo(0, 0);
  }

  Akademie.route('vanoce', function (parts, root) {
    game = load();
    if (parts[0] === 'konec') return showEnd(root);
    if (parts[0] === 'prehled') return dashboard(root);
    if (parts[0] === 'kod') {
      var c = normCode(parts[1]);
      if (!game) return intro(root, validCode(c) ? c : '');
      if (validCode(c) && !game.code && !game.end) { game.code = c; save(); report(); u.toast('📡 Kód hry ' + c + ' přidán'); }
      return intro(root);
    }
    var n = parseInt(parts[0], 10);
    if (n >= 1 && n <= LOCKS) return showLock(root, n);
    intro(root);
  });
})(Akademie.u);
