(function (u) {
  'use strict';

  // Zadání pro konkrétního hráče (podle jeho semínka)
  var MUL = [[13, 17], [11, 19], [7, 23], [13, 19], [11, 17], [7, 19]];
  var FAC = [[17, 19], [13, 23], [11, 29], [17, 23], [19, 23], [13, 29]];
  var KEYS = [[5, 13], [7, 11], [7, 13], [3, 17], [5, 17], [3, 19], [7, 17]];
  // bez písmene A: A = 1 a jednička se v RSA zašifruje zase na jedničku
  var WORDS = ['TYGR', 'KLIC', 'HESLO', 'MOST', 'ROBOT', 'BOBR', 'STROM', 'OKNO', 'PERO', 'KOLO', 'MRKEV', 'SLUNCE'];
  function inv(e, m) { for (var d = 2; d < m; d++) if ((e * d) % m === 1) return d; return 0; }
  var cache = {};
  function P() {
    var sd = u.seed();
    if (cache.seed === sd) return cache.p;
    var r = u.rng('rsa'), p = {};
    p.mul = r.pick(MUL); p.fac = r.pick(FAC);
    do { p.ma = r.int(20, 60); p.mm = r.int(4, 9); } while (p.ma % p.mm === 0);
    do { p.mb = r.int(100, 199); p.mn = r.int(6, 9); } while (p.mb % p.mn === 0);
    p.m = r.pick([4, 5, 6, 7]); p.m3 = p.m * p.m * p.m; p.c = p.m3 % 55;
    for (var tries = 0; tries < 500; tries++) {
      var k = r.pick(KEYS), e = r.pick([5, 7, 11, 13]), phi = (k[0] - 1) * (k[1] - 1), d = inv(e, phi), n = k[0] * k[1];
      if (!d || d === e) continue;
      var word = r.pick(WORDS);
      var nums = word.split('').map(function (ch) { return u.ABC.indexOf(ch) + 1; });
      var cip = nums.map(function (m) { return u.modpow(m, e, n); });
      if (cip.some(function (c, i) { return c === nums[i]; })) continue; // žádné písmeno nesmí zůstat nezašifrované
      p.p = k[0]; p.q = k[1]; p.N = n; p.E = e; p.PHI = phi; p.D = d; p.WORD = word; p.CIPHER = cip;
      break;
    }
    cache = { seed: sd, p: p };
    return p;
  }

  function letterTable() {
    var h = '<div class="letters">';
    for (var i = 0; i < 26; i++) h += '<span><b>' + u.ABC[i] + '</b>' + (i + 1) + '</span>';
    return h + '</div>';
  }

  // Ciferník pro počítání modulo
  function dial(container) {
    var w = u.add(container,
      '<div class="dial-box"><div class="dial-inputs">' +
      '<label class="field inline">Číslo <input class="d-x" inputmode="numeric" value="15"></label>' +
      '<label class="field inline">mod <input class="d-n" inputmode="numeric" value="12"></label></div>' +
      '<svg class="dial" viewBox="-110 -110 220 220" aria-hidden="true"></svg><p class="dial-text"></p></div>');
    var svg = w.querySelector('svg'), x = w.querySelector('.d-x'), n = w.querySelector('.d-n'), txt = w.querySelector('.dial-text');
    function draw() {
      var X = u.int(x.value), M = u.int(n.value);
      if (X === null || M === null || M < 2 || M > 24 || X < 0 || X > 9999) {
        txt.textContent = 'Zadej číslo od 0 do 9999 a modulo od 2 do 24.'; svg.innerHTML = ''; return;
      }
      var r = X % M, s = '<circle r="100" class="dial-face"/>';
      for (var i = 0; i < M; i++) {
        var a = (i / M) * 2 * Math.PI - Math.PI / 2;
        s += '<text x="' + (82 * Math.cos(a)).toFixed(1) + '" y="' + (82 * Math.sin(a)).toFixed(1) + '" class="dial-num' + (i === r ? ' on' : '') + '">' + i + '</text>';
      }
      var ar = (r / M) * 2 * Math.PI - Math.PI / 2;
      s += '<line x1="0" y1="0" x2="' + (62 * Math.cos(ar)).toFixed(1) + '" y2="' + (62 * Math.sin(ar)).toFixed(1) + '" class="dial-hand"/><circle r="5" class="dial-pin"/>';
      svg.innerHTML = s;
      txt.innerHTML = 'Ručička obejde ciferník <b>' + Math.floor(X / M) + '×</b> a zastaví se na <b>' + r + '</b>.<br><span class="mono">' + X + ' mod ' + M + ' = ' + r + '</span>, protože ' + X + ' = ' + Math.floor(X / M) + ' · ' + M + ' + ' + r + '.';
    }
    x.addEventListener('input', draw); n.addEventListener('input', draw); draw();
  }

  function utok() { return u.role() === 'utocnik'; }
  function storyObrana() {
    return '<div class="story">🚨 Někdo se v noci naboural do <b>sítě naší školy</b> a programem typu <b>ransomware</b> zašifroval školní server se známkami a osobními údaji žáků. Za jejich vrácení chce výkupné v bitcoinech. ' +
      'Policie útočníka zná jen pod přezdívkou <b>„Specter“</b>, kterou používá na hackerských fórech. ' +
      'Při vyšetřování zachytila zprávu, kterou si Specter poslal sám sobě na svůj druhý počítač: <b>heslo k serveru</b>, kde schovává klíč k datům školy. ' +
      'Zprávu zašifroval svým veřejným klíčem RSA, takže ji měl umět přečíst jen on. Když ji prolomíš, policie se na server dostane.</div>' +
      '<p class="small">Ransomware je vyděračský program: zašifruje data oběti a za jejich vrácení chce peníze.</p>';
  }
  function storyUtok() {
    return '<div class="story"><span class="ico-dark">🕶️</span> Tvůj cíl je <b>školní server</b> se známkami a osobními údaji žáků. Ve školní síti se ti podařilo zachytit zprávu, kterou si <b>správce sítě</b> poslal na svůj druhý počítač: <b>heslo k serveru</b>. ' +
      'Zašifroval ji svým veřejným klíčem RSA, takže ji měl umět přečíst jen on. Správce ale udělal chybu: zvolil <b>příliš malý klíč</b>. Prolom ho a jsi uvnitř.</div>' +
      '<p class="small">⚖️ Tohle je jen hra. Ve skutečnosti je vniknutí do cizího počítače nebo sítě bez svolení trestný čin.</p>';
  }

  Akademie.register({
    id: 'rsa',
    icon: '🔢',
    briefing: {
      obrance: function (n) { return { from: '🚨 Poplach', text: 'ŠKOLNÍ SERVER JE ZAŠIFROVANÝ! Specter spustil ransomware a chce výkupné. Známky a osobní údaje žáků jsou pod zámkem. ' + n + ', jsi naše poslední naděje. Zjisti, jak funguje šifra RSA, a pak ji prolom.' }; },
      utocnik: function (n) { return { from: 'Tvůj terminál', text: '&gt; nalezen školní server<br>&gt; ochrana: RSA<br>' + n + ', heslo k serveru chrání šifra RSA. Každý zámek má slabinu. Zjisti, jak RSA funguje, a najdi ji.' }; }
    },
    debrief: { obrance: 'Škola zachráněna', utocnik: 'Jsi uvnitř' },
    title: 'RSA: zámek z prvočísel',
    summary: function () {
      return utok() ? 'Násobit je snadné, rozkládat těžké. Postav si RSA a prolom heslo ke školnímu serveru.'
        : 'Násobit je snadné, rozkládat těžké. Postav si RSA a prolom zprávu útočníka, který napadl školu.';
    },
    outro: function () { return 'RSA šlo prolomit jen proto, že číslo ' + P().N + ' je malé. Skutečné klíče mají přes 600 číslic a běžné počítače je rozložit nedokážou. Jenže co kdyby existoval úplně jiný druh počítače? A co když na slabinu přijde umělá inteligence?'; },
    steps: [
      {
        kind: 'task',
        title: 'Snadno tam, těžko zpátky',
        points: 10,
        hints: function () { var f = P().fac; return ['Zkus dělit ' + f[0] * f[1] + ' postupně prvočísly 2, 3, 5, 7, 11, 13, 17…', 'Jedno z hledaných čísel je ' + f[0] + '.']; },
        solution: function () { var p = P(); return p.mul[0] + ' × ' + p.mul[1] + ' = ' + p.mul[0] * p.mul[1] + '; ' + p.fac[0] * p.fac[1] + ' = ' + p.fac[0] + ' × ' + p.fac[1]; },
        render: function (b, api) {
          var p = P(), A = p.mul[0], B = p.mul[1], PROD = A * B, F = p.fac[0] * p.fac[1];
          var t0 = Date.now(), tMul = 0;
          b.innerHTML =
            '<p>Připomenutí: <b>prvočíslo</b> je číslo větší než 1, které je dělitelné jen jedničkou a samo sebou (2, 3, 5, 7, 11, 13…).</p>' +
            '<p><b>A)</b> Vynásob dvě prvočísla: <b class="mono">' + A + ' × ' + B + '</b>. Klidně použij kalkulačku.</p><div class="pa"></div><div class="pb"></div><div class="pc"></div>';
          u.answer(b.querySelector('.pa'), {
            label: A + ' × ' + B + ' =',
            numeric: true,
            check: function (v) { return u.int(v) === PROD || 'Přepočítej to.'; },
            success: 'Správně, ' + PROD + '.',
            onOk: function (v, restored) {
              tMul = Math.round((Date.now() - t0) / 1000);
              var t1 = Date.now();
              var pb = b.querySelector('.pb');
              pb.innerHTML = '<p><b>B)</b> Teď obráceně. Číslo <b class="mono">' + F + '</b> vzniklo vynásobením dvou prvočísel. Která to jsou?</p>';
              var tm = u.memo();
              u.pair(pb, {
                ph1: 'první', ph2: 'druhé',
                check: function (a, c) {
                  if (a * c !== F) return a + ' × ' + c + ' = ' + (a * c) + ', to není ' + F + '.';
                  if (!u.isPrime(a) || !u.isPrime(c)) return 'Součin sedí, ale obě čísla musí být prvočísla.';
                  return true;
                },
                success: F + ' = ' + p.fac[0] + ' × ' + p.fac[1] + '.',
                onOk: function (a, c, restored2) {
                  var times = tm.get();
                  if (!restored2 || !times) { times = [tMul, Math.round((Date.now() - t1) / 1000)]; tm.set(times); }
                  var tA = Math.max(0, Math.round(+times[0]) || 0), tB = Math.max(0, Math.round(+times[1]) || 0);
                  b.querySelector('.pc').innerHTML = '<div class="callout">⏱️ Násobení ti trvalo asi <b>' + tA + ' s</b>, rozklad asi <b>' + tB + ' s</b>. ' +
                    (tB > tA ? 'Čím větší čísla, tím víc ten rozdíl roste.' : 'U takhle malých čísel jde rozklad ještě rychle. Čím větší čísla, tím je ale rozklad těžší.') + ' Vynásobit dvě čísla o 300 číslicích zvládne počítač okamžitě. Rozložit výsledek zpátky nedokážou ani ty nejsilnější počítače na světě. Na tom stojí <b>RSA</b>.</div>';
                  api.complete();
                }
              });
            }
          });
        }
      },
      {
        kind: 'task',
        title: 'Počítání na hodinách',
        points: 10,
        hints: function () {
          var p = P();
          return ['Vyděl číslo a podívej se, kolik zbude. ' + p.ma + ' : ' + p.mm + ' = ' + Math.floor(p.ma / p.mm) + ', zbytek …',
            p.mb + ' = ' + Math.floor(p.mb / p.mn) + ' · ' + p.mn + ' + ' + (p.mb % p.mn)];
        },
        solution: function () { var p = P(); return p.ma + ' mod ' + p.mm + ' = ' + p.ma % p.mm + '; ' + p.mb + ' mod ' + p.mn + ' = ' + p.mb % p.mn; },
        render: function (b, api) {
          var p = P();
          b.innerHTML =
            '<p>Když je 10 hodin a přičteš 5 hodin, nebude 15 hodin, ale 3 hodiny (na ciferníku). Na hodinách se počítá dokola. ' +
            'Matematici tomu říkají <b>počítání modulo</b> a píšou <span class="mono">15 mod 12 = 3</span>. Je to prostě <b>zbytek po dělení</b>.</p>' +
            '<p>Zkus si to: změň číslo nebo velikost ciferníku.</p><div class="dl"></div><div class="q1"></div><div class="q2"></div>';
          dial(b.querySelector('.dl'));
          u.answer(b.querySelector('.q1'), {
            label: 'Kolik je ' + p.ma + ' mod ' + p.mm + '?',
            numeric: true,
            check: function (v) { return u.int(v) === p.ma % p.mm || 'Kolik zbude, když ' + p.ma + ' vydělíš číslem ' + p.mm + '?'; },
            success: 'Ano, ' + p.ma + ' = ' + Math.floor(p.ma / p.mm) + ' · ' + p.mm + ' + ' + p.ma % p.mm + '.',
            onOk: function () {
              u.answer(b.querySelector('.q2'), {
                label: 'Kolik je ' + p.mb + ' mod ' + p.mn + '?',
                numeric: true,
                check: function (v) { return u.int(v) === p.mb % p.mn || 'Zkus to znovu. Kolikrát se ' + p.mn + ' vejde do ' + p.mb + '?'; },
                success: 'Ano, ' + p.mb + ' = ' + Math.floor(p.mb / p.mn) + ' · ' + p.mn + ' + ' + p.mb % p.mn + '.',
                onOk: api.complete
              });
            }
          });
        }
      },
      {
        kind: 'task',
        title: 'Jak funguje RSA',
        points: 10,
        hints: function () {
          var p = P();
          return [p.m + '³ znamená ' + p.m + ' · ' + p.m + ' · ' + p.m + '. Nejdřív ' + p.m + ' · ' + p.m + ' = ' + p.m * p.m + ', pak ' + p.m * p.m + ' · ' + p.m + '.',
            p.m3 + ' : 55 = ' + Math.floor(p.m3 / 55) + ' a zbude ' + p.c + '.',
            'Do kalkulačky napiš ' + p.c + ' do prvního políčka, 27 do malého políčka nahoře a 55 za slovo „mod“.'];
        },
        solution: function () { var p = P(); return p.m + '³ = ' + p.m3 + '; ' + p.m3 + ' mod 55 = ' + p.c + '; ' + p.c + '²⁷ mod 55 = ' + p.m; },
        render: function (b, api) {
          var p = P(), M = p.m, M3 = p.m3, C = p.c;
          var tag = function (pub) { return pub ? '<span class="tag pub">📢 veřejné</span>' : '<span class="tag priv">🤫 tajné</span>'; };
          b.innerHTML =
            '<p>Teď uvidíš, jak se z prvočísel vyrobí <b>zámek</b> (veřejný klíč) a <b>klíček</b> (soukromý klíč). ' +
            'Proč to funguje, se učí až na vysoké škole. Ty potřebuješ jen umět <b>dosadit čísla</b>.</p>' +

            '<h3>🏭 Část 1: Bára vyrábí klíče</h3>' +
            '<ol class="rsa-make">' +
            '<li><div><b>Vybere dvě prvočísla</b> ' + tag(false) + '</div><div class="mono">p = 5, q = 11</div></li>' +
            '<li><div><b>Vynásobí je</b> ' + tag(true) + '</div><div class="mono">n = 5 · 11 = 55</div></li>' +
            '<li><div><b>Spočítá pomocné číslo φ</b> (čti „fí“) ' + tag(false) + '</div><div>Od obou prvočísel odečte 1 a vynásobí: <span class="mono">(5 − 1) · (11 − 1) = 4 · 10 = 40</span></div></li>' +
            '<li><div><b>Vybere číslo e</b> ' + tag(true) + '</div><div class="mono">e = 3</div></li>' +
            '<li><div><b>Najde číslo d</b> ' + tag(false) + '</div><div>Hledá takové d, aby <span class="mono">e · d</span> po dělení číslem φ dalo zbytek 1: ' +
            '<span class="mono">3 · 27 = 81 = 2 · 40 + 1</span>, takže <span class="mono">d = 27</span>.</div></li></ol>' +
            '<div class="keys"><div class="key pub">🔓 Zámek (veřejný klíč)<br><b class="mono">n = 55, e = 3</b><br><span class="small">dostane ho kdokoli</span></div>' +
            '<div class="key priv">🔑 Klíček (soukromý klíč)<br><b class="mono">d = 27</b><br><span class="small">má jen Bára</span></div></div>' +

            '<h3>⚙️ Část 2: Jak se šifruje a rozšifrovává</h3>' +
            '<p>Zpráva je číslo (třeba 2). Šifrování i rozšifrování dělají totéž: <b>umocní číslo</b> a vezmou <b>zbytek po dělení n</b>. Liší se jen tím, na kolikátou se umocňuje:</p>' +
            '<div class="machine">' +
            '<div class="m-num">2<span>zpráva</span></div>' +
            '<div class="m-box pub">🔓 na <b>3.</b> (e)<br>zbytek po dělení <b>55</b><span class="mono">2³ = 2 · 2 · 2 = 8<br>8 : 55 → zbytek 8</span></div>' +
            '<div class="m-num">8<span>šifra</span></div>' +
            '<div class="m-box priv">🔑 na <b>27.</b> (d)<br>zbytek po dělení <b>55</b><span class="mono">8<sup>27</sup> mod 55 = 2</span></div>' +
            '<div class="m-num">2<span>zpráva zpátky</span></div></div>' +
            '<p>Zápis <span class="mono">mod 55</span> znamená „zbytek po dělení 55“ (znáš ho z ciferníku). Číslo 8²⁷ má 25 číslic, to ručně nespočítá nikdo. Proto máš <b>kalkulačku zbytků</b>:</p>' +
            '<div class="cc"></div>' +

            '<h3>✏️ Část 3: Teď ty</h3>' +
            '<p>Pošli Báře zprávu <b>' + M + '</b>. Zašifruj ji jejím zámkem (e = 3, n = 55) ve dvou krocích:</p>' +
            '<div class="qa"></div><div class="qb"></div><div class="qc"></div>';
          u.modCalc(b.querySelector('.cc'), 8, 27, 55);
          u.answer(b.querySelector('.qa'), {
            label: '<b>Krok 1:</b> umocni ' + M + ' na třetí, tedy ' + M + '³ = ' + M + ' · ' + M + ' · ' + M + ' =',
            numeric: true,
            check: function (v) { return u.int(v) === M3 || 'Spočítej ' + M + ' · ' + M + ' · ' + M + '.'; },
            success: 'Správně, ' + M + '³ = ' + M3 + '.',
            onOk: function () {
              u.answer(b.querySelector('.qb'), {
                label: '<b>Krok 2:</b> kolik zbude, když ' + M3 + ' vydělíš 55? Tedy ' + M3 + ' mod 55 =',
                numeric: true,
                check: function (v) { return u.int(v) === C || 'Kolikrát se 55 vejde do ' + M3 + ' a kolik zbude?'; },
                success: 'Správně! Zašifrovaná zpráva je <b>' + C + '</b>. Kdo nemá klíček, nepozná, že to bylo číslo ' + M + '.',
                onOk: function () {
                  u.answer(b.querySelector('.qc'), {
                    label: '<b>Krok 3:</b> teď jsi Bára. Rozšifruj ' + C + ' klíčkem d = 27, tedy spočítej <span class="mono">' + C + '<sup>27</sup> mod 55</span>. ' +
                      'Do kalkulačky výše napiš <b>' + C + '</b>, nahoru <b>27</b> a za „mod“ <b>55</b>. Vyjde:',
                    numeric: true,
                    check: function (v) { return u.int(v) === u.modpow(C, 27, 55) || 'Zkontroluj, že máš v kalkulačce ' + C + ', 27 a 55.'; },
                    success: 'Vyšlo zase <b>' + M + '</b>! Zámek zprávu zašifroval a jen klíček ji umí rozšifrovat. Přesně takhle funguje RSA.',
                    onOk: api.complete
                  });
                }
              });
            }
          });
        }
      },
      {
        kind: 'break',
        title: 'Útok na školní server',
        points: 25,
        timer: {
          obrance: { sec: 600, label: 'Specter zveřejní data žáků za', expired: 'Specter zdvojnásobil výkupné! Data ale pořád můžeš zachránit, nevzdávej to.', won: 'Specter nestihl data zveřejnit.' },
          utocnik: { sec: 600, label: 'Správce za chvíli změní hesla. Zbývá', expired: 'Správce začal měnit hesla! K serveru se ale ještě dostaneš, pospěš si.', won: 'Byl(a) jsi rychlejší než správce.' }
        },
        hints: function () {
          var p = P();
          return ['Zkus dělit ' + p.N + ' malými prvočísly: 2, 3, 5, 7…',
            'p = ' + p.p + ', q = ' + p.q + ', takže φ = ' + (p.p - 1) + ' · ' + (p.q - 1) + '.',
            'Hledej d, pro které ' + p.E + ' · d mod ' + p.PHI + ' = 1. Zkus d mezi ' + Math.max(2, p.D - 6) + ' a ' + (p.D + 5) + '.',
            'd = ' + p.D + '. První číslo rozšifruješ jako ' + p.CIPHER[0] + '<sup>' + p.D + '</sup> mod ' + p.N + '.'];
        },
        solution: function () { var p = P(); return 'n = ' + p.p + ' × ' + p.q + ', φ = ' + p.PHI + ', d = ' + p.D + ', heslo ' + p.WORD; },
        render: function (b, api) {
          var p = P(), N = p.N, E = p.E, PHI = p.PHI, D = p.D, WORD = p.WORD, CIPHER = p.CIPHER;
          b.innerHTML =
            (utok() ? storyUtok : storyObrana)(N, E) +
            '<div class="keys"><div class="key pub">🔓 ' + (utok() ? 'Veřejný klíč správce sítě' : 'Specterův veřejný klíč') + '<br><b class="mono">n = ' + N + ', e = ' + E + '</b></div>' +
            '<div class="key msg">✉️ Zachycená zpráva<br><b class="mono">' + CIPHER.join(' · ') + '</b></div></div>' +
            '<p>Každé číslo je jedno písmeno (A = 1, B = 2, … Z = 26). Abys zprávu přečetl(a), potřebuješ <b>soukromý klíč d</b>. Postupuj jako Bára, jen pozpátku:</p>' +
            '<div class="stage s1"><h3>1. Rozlož n na prvočísla</h3>' +
            '<div class="helper"><label class="field inline">Zkus vydělit ' + N + ' číslem <input class="dv" inputmode="numeric" placeholder="2"></label><span class="dv-out"></span></div></div>' +
            '<div class="stage s2 hidden"><h3>2. Spočítej φ = (p − 1) · (q − 1)</h3></div>' +
            '<div class="stage s3 hidden"><h3>3. Najdi soukromý klíč d</h3><p>Hledáme d, pro které platí <span class="mono">' + E + ' · d mod ' + PHI + ' = 1</span>.</p>' +
            '<p class="small">Tip: nemusíš zkoušet jedno d po druhém. Součin ' + E + ' · d musí být o 1 větší než některý násobek čísla ' + PHI + ', tedy ' +
            (PHI + 1) + ', ' + (2 * PHI + 1) + ', ' + (3 * PHI + 1) + ', ' + (4 * PHI + 1) + '… Najdi první z těch čísel, které jde beze zbytku vydělit číslem ' + E + '. Výsledek dělení je d.</p>' +
            '<div class="helper"><label class="field inline">Zkusím d = <input class="dd" inputmode="numeric"></label><span class="dd-out"></span></div></div>' +
            '<div class="stage s4 hidden"><h3>4. Rozšifruj zprávu</h3><p>Každé číslo c rozšifruj jako <span class="mono">c<sup>d</sup> mod ' + N + '</span> a výsledek převeď na písmeno.</p>' +
            '<div class="cc"></div>' + letterTable() + '</div>';
          var s1 = b.querySelector('.s1');
          var dv = b.querySelector('.dv');
          dv.addEventListener('input', function () {
            var d = u.int(dv.value), out = b.querySelector('.dv-out');
            if (d === null || d < 2) { out.textContent = ''; return; }
            var q = Math.floor(N / d), r = N % d;
            out.innerHTML = r === 0 ? N + ' : ' + d + ' = <b>' + q + '</b> beze zbytku ✅' : N + ' : ' + d + ' = ' + q + ', zbytek ' + r + ' ✗';
          });
          u.pair(s1, {
            ph1: 'p', ph2: 'q',
            check: function (p1, p2) {
              if (p1 * p2 !== N) return p1 + ' × ' + p2 + ' = ' + (p1 * p2) + ', to není ' + N + '.';
              return (p1 > 1 && p2 > 1) || 'Součin sedí, ale hledáme dvě prvočísla. Jednička prvočíslo není.';
            },
            success: 'n = ' + p.p + ' × ' + p.q + '. Tajná prvočísla jsou venku!',
            onOk: function (p1, p2, restored) {
            dv.value = Math.min(p1, p2); dv.dispatchEvent(new Event('input'));
            var s2 = b.querySelector('.s2'); s2.classList.remove('hidden');
            u.answer(s2, {
              label: 'φ =',
              numeric: true,
              check: function (v) { return u.int(v) === PHI || 'Odečti od každého prvočísla jedničku a vynásob.'; },
              success: 'φ = ' + (p.p - 1) + ' · ' + (p.q - 1) + ' = ' + PHI + '.',
              onOk: function () {
                var s3 = b.querySelector('.s3'); s3.classList.remove('hidden');
                var dd = s3.querySelector('.dd');
                dd.addEventListener('input', function () {
                  var d = u.int(dd.value), out = s3.querySelector('.dd-out');
                  if (d === null || d < 1) { out.textContent = ''; return; }
                  var r = (E * d) % PHI;
                  out.innerHTML = E + ' · ' + d + ' = ' + (E * d) + ', mod ' + PHI + ' = <b>' + r + '</b> ' + (r === 1 ? '✅' : '✗');
                });
                u.answer(s3, {
                  label: 'Soukromý klíč d =',
                  numeric: true,
                  check: function (v) { var d = u.int(v); return (d !== null && d > 0 && (E * d) % PHI === 1) || 'Pro tohle d nevyjde ' + E + ' · d mod ' + PHI + ' = 1.'; },
                  success: 'Máme soukromý klíč! d = ' + D + '.',
                  onOk: function (v) {
                    if (u.int(v) !== D) u.add(s3, '<p class="small">I tvoje d = ' + u.int(v) + ' funguje. Dál budeme počítat s nejmenším možným d = ' + D + '.</p>');
                    dd.value = v; dd.dispatchEvent(new Event('input'));
                    var s4 = b.querySelector('.s4'); s4.classList.remove('hidden');
                    u.modCalc(s4.querySelector('.cc'), CIPHER[0], D, N);
                    u.answer(s4, {
                      label: utok() ? 'Heslo správce ke školnímu serveru:' : 'Specterovo heslo k serveru:',
                      check: function (v) { return u.lettersOnly(v) === WORD || 'Tohle heslo server nepustí. Zkontroluj všechna čísla.'; },
                      success: utok()
                        ? '🔓 Heslo je <b>' + WORD + '</b>. Jsi uvnitř školního serveru! Správce sítě udělal chybu: zvolil příliš malý klíč. Šifra je prolomená.'
                        : '🔓 Heslo je <b>' + WORD + '</b>. Policie se dostala na Specterův server a škola dostane svá data zpátky bez výkupného. Šifra je prolomená.',
                      onOk: api.complete
                    });
                    if (!restored) s4.scrollIntoView({ behavior: u.calm() ? 'auto' : 'smooth', block: 'start' });
                  }
                });
              }
            });
            }
          });
        }
      },
      {
        kind: 'learn',
        title: 'Skutečné klíče',
        render: function (b, api) {
          var digits = '';
          for (var i = 0; i < 617; i++) digits += i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10);
          b.innerHTML =
            '<p>' + (utok() ? 'Zprávu správce sítě' : 'Specterovu zprávu') + ' šlo prolomit jen proto, že použil malé číslo ' + P().N + '. Se skutečně velkým klíčem by to tak snadno nešlo. Skutečné RSA (RSA-2048) používá n s <b>617 číslicemi</b>. Takhle nějak vypadá (číslice jsou tu náhodné, jen pro ukázku velikosti):</p>' +
            '<div class="mono bignum">' + digits + '</div>' +
            '<p>Rozložit takové číslo na prvočísla by běžným počítačům trvalo nepředstavitelně dlouho.</p>' +
            '<div class="callout">📱 Vedle RSA se používá i <b>kryptografie na eliptických křivkách</b> (ECC). Stojí na jiné těžké úloze a stačí jí mnohem menší klíče ' +
            '(256 bitů místo 3072). Najdeš ji v telefonech, na webu, v aplikacích na chatování i v bitcoinu.</div>' +
            '<p>RSA i eliptické křivky mají společné to, že jsou bezpečné jen tak dlouho, dokud nikdo nenajde rychlejší způsob, jak tu těžkou úlohu vyřešit. A přesně o tom je další kapitola.</p>';
          api.complete();
        }
      }
    ]
  });
})(Akademie.u);
