(function (u) {
  'use strict';

  // Zpráva útočníka Spectera: n = 7 · 13 = 91, φ = 72, e = 5, d = 29
  var N = 91, E = 5, PHI = 72, WORD = 'TYGR';
  var NUMS = WORD.split('').map(function (c) { return u.ABC.indexOf(c) + 1; });
  var CIPHER = NUMS.map(function (m) { return u.modpow(m, E, N); });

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

  Akademie.register({
    id: 'rsa',
    icon: '🔢',
    title: 'RSA: zámek z prvočísel',
    summary: 'Násobit je snadné, rozkládat těžké. Postav si RSA a prolom zprávu útočníka, který napadl školu.',
    outro: 'RSA šlo prolomit jen proto, že číslo 91 je malé. Skutečné klíče mají přes 600 číslic a běžné počítače je rozložit nedokážou. Jenže co kdyby existoval úplně jiný druh počítače? A co když na slabinu přijde umělá inteligence?',
    steps: [
      {
        kind: 'task',
        title: 'Snadno tam, těžko zpátky',
        points: 10,
        hints: ['Zkus dělit 323 postupně prvočísly 2, 3, 5, 7, 11, 13, 17…', 'Jedno z hledaných čísel je 17.'],
        render: function (b, api) {
          var t0 = Date.now(), tMul = 0;
          b.innerHTML =
            '<p>Připomenutí: <b>prvočíslo</b> je číslo větší než 1, které je dělitelné jen jedničkou a samo sebou (2, 3, 5, 7, 11, 13…).</p>' +
            '<p><b>A)</b> Vynásob dvě prvočísla: <b class="mono">13 × 17</b>. Klidně použij kalkulačku.</p><div class="pa"></div><div class="pb"></div><div class="pc"></div>';
          u.answer(b.querySelector('.pa'), {
            label: '13 × 17 =',
            numeric: true,
            check: function (v) { return u.int(v) === 221 || 'Přepočítej to.'; },
            success: 'Správně, 221.',
            onOk: function (v, restored) {
              tMul = Math.round((Date.now() - t0) / 1000);
              var t1 = Date.now();
              var pb = b.querySelector('.pb');
              pb.innerHTML = '<p><b>B)</b> Teď obráceně. Číslo <b class="mono">323</b> vzniklo vynásobením dvou prvočísel. Která to jsou?</p>';
              var tm = u.memo();
              u.pair(pb, {
                ph1: 'první', ph2: 'druhé',
                check: function (a, c) {
                  if (a * c !== 323) return a + ' × ' + c + ' = ' + (a * c) + ', to není 323.';
                  if (!u.isPrime(a) || !u.isPrime(c)) return 'Součin sedí, ale obě čísla musí být prvočísla.';
                  return true;
                },
                success: '323 = 17 × 19.',
                onOk: function (a, c, restored2) {
                  var times = tm.get();
                  if (!restored2 || !times) { times = [tMul, Math.round((Date.now() - t1) / 1000)]; tm.set(times); }
                  b.querySelector('.pc').innerHTML = '<div class="callout">⏱️ Násobení ti trvalo asi <b>' + times[0] + ' s</b>, rozklad asi <b>' + times[1] + ' s</b>. ' +
                    'Čím větší čísla, tím víc ten rozdíl roste. Vynásobit dvě čísla o 300 číslicích zvládne počítač okamžitě. Rozložit výsledek zpátky nedokážou ani ty nejsilnější počítače na světě. Na tom stojí <b>RSA</b>.</div>';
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
        hints: ['Vyděl číslo a podívej se, kolik zbude. 23 : 6 = 3, zbytek …', '100 = 14 · 7 + 2'],
        render: function (b, api) {
          b.innerHTML =
            '<p>Když je 10 hodin a přičteš 5 hodin, nebude 15 hodin, ale 3 hodiny (na ciferníku). Na hodinách se počítá dokola. ' +
            'Matematici tomu říkají <b>počítání modulo</b> a píšou <span class="mono">15 mod 12 = 3</span>. Je to prostě <b>zbytek po dělení</b>.</p>' +
            '<p>Zkus si to: změň číslo nebo velikost ciferníku.</p><div class="dl"></div><div class="q1"></div><div class="q2"></div>';
          dial(b.querySelector('.dl'));
          u.answer(b.querySelector('.q1'), {
            label: 'Kolik je 23 mod 6?',
            numeric: true,
            check: function (v) { return u.int(v) === 5 || 'Kolik zbyde, když 23 vydělíš šesti?'; },
            success: 'Ano, 23 = 3 · 6 + 5.',
            onOk: function () {
              u.answer(b.querySelector('.q2'), {
                label: 'Kolik je 100 mod 7?',
                numeric: true,
                check: function (v) { return u.int(v) === 2 || 'Zkus to znovu. Kolik sedmiček se vejde do stovky?'; },
                success: 'Ano, 100 = 14 · 7 + 2.',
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
        hints: [
          '4³ znamená 4 · 4 · 4. Nejdřív 4 · 4 = 16, pak 16 · 4.',
          '64 : 55 = 1 a zbude 9.',
          'Do kalkulačky napiš 9 do prvního políčka, 27 do malého políčka nahoře a 55 za slovo „mod“.'
        ],
        render: function (b, api) {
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
            '<div class="m-box priv">🔑 na <b>27.</b> (d)<br>zbytek po dělení <b>55</b><span class="mono">8²⁷ mod 55 = 2</span></div>' +
            '<div class="m-num">2<span>zpráva zpátky</span></div></div>' +
            '<p>Zápis <span class="mono">mod 55</span> znamená „zbytek po dělení 55“ (znáš ho z ciferníku). Číslo 8²⁷ má 25 číslic, to ručně nespočítá nikdo. Proto máš <b>kalkulačku zbytků</b>:</p>' +
            '<div class="cc"></div>' +

            '<h3>✏️ Část 3: Teď ty</h3>' +
            '<p>Pošli Báře zprávu <b>4</b>. Zašifruj ji jejím zámkem (e = 3, n = 55) ve dvou krocích:</p>' +
            '<div class="qa"></div><div class="qb"></div><div class="qc"></div>';
          u.modCalc(b.querySelector('.cc'), 8, 27, 55);
          u.answer(b.querySelector('.qa'), {
            label: '<b>Krok 1:</b> umocni 4 na třetí, tedy 4³ = 4 · 4 · 4 =',
            numeric: true,
            check: function (v) { return u.int(v) === 64 || 'Spočítej 4 · 4 · 4.'; },
            success: 'Správně, 4³ = 64.',
            onOk: function () {
              u.answer(b.querySelector('.qb'), {
                label: '<b>Krok 2:</b> kolik zbude, když 64 vydělíš 55? Tedy 64 mod 55 =',
                numeric: true,
                check: function (v) { return u.int(v) === 9 || 'Kolikrát se 55 vejde do 64 a kolik zbude?'; },
                success: 'Správně! Zašifrovaná zpráva je <b>9</b>. Kdo nemá klíček, nepozná, že to byla čtyřka.',
                onOk: function () {
                  u.answer(b.querySelector('.qc'), {
                    label: '<b>Krok 3:</b> teď jsi Bára. Rozšifruj 9 klíčkem d = 27, tedy spočítej <span class="mono">9²⁷ mod 55</span>. ' +
                      'Do kalkulačky výše napiš <b>9</b>, nahoru <b>27</b> a za „mod“ <b>55</b>. Vyjde:',
                    numeric: true,
                    check: function (v) { return u.int(v) === u.modpow(9, 27, 55) || 'Zkontroluj, že máš v kalkulačce 9, 27 a 55.'; },
                    success: 'Vyšla zase <b>4</b>! Zámek zprávu zašifroval a jen klíček ji umí rozšifrovat. Přesně takhle funguje RSA.',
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
        hints: [
          'Zkus dělit 91 malými prvočísly: 2, 3, 5, 7…',
          'p = 7, q = 13, takže φ = 6 · 12.',
          'Hledej d, pro které 5 · d mod 72 = 1. Zkus d mezi 25 a 35.',
          'd = 29. První číslo rozšifruješ jako ' + CIPHER[0] + '²⁹ mod 91.'
        ],
        render: function (b, api) {
          b.innerHTML =
            '<div class="story">🚨 Někdo se v noci naboural do <b>sítě naší školy</b> a programem typu <b>ransomware</b> zašifroval školní server se známkami a osobními údaji žáků. Za jejich vrácení chce výkupné v bitcoinech. ' +
            'Policie útočníka zná jen pod přezdívkou <b>„Specter“</b>, kterou používá na hackerských fórech. ' +
            'Při vyšetřování zachytila zprávu, kterou si Specter poslal sám sobě na svůj druhý počítač: <b>heslo k serveru</b>, kde schovává klíč k datům školy. ' +
            'Zprávu zašifroval svým veřejným klíčem RSA, takže ji měl umět přečíst jen on. Když ji prolomíš, policie se na server dostane.</div>' +
            '<p class="small">Ransomware je vyděračský program: zašifruje data oběti a za jejich vrácení chce peníze.</p>' +
            '<div class="keys"><div class="key pub">🔓 Specterův veřejný klíč<br><b class="mono">n = ' + N + ', e = ' + E + '</b></div>' +
            '<div class="key msg">✉️ Zachycená zpráva<br><b class="mono">' + CIPHER.join(' · ') + '</b></div></div>' +
            '<p>Každé číslo je jedno písmeno (A = 1, B = 2, … Z = 26). Abychom zprávu přečetli, potřebujeme <b>soukromý klíč d</b>. Postupuj jako Bára, jen pozpátku:</p>' +
            '<div class="stage s1"><h3>1. Rozlož n na prvočísla</h3>' +
            '<div class="helper"><label class="field inline">Zkus vydělit 91 číslem <input class="dv" inputmode="numeric" placeholder="2"></label><span class="dv-out"></span></div></div>' +
            '<div class="stage s2 hidden"><h3>2. Spočítej φ = (p − 1) · (q − 1)</h3></div>' +
            '<div class="stage s3 hidden"><h3>3. Najdi soukromý klíč d</h3><p>Hledáme d, pro které platí <span class="mono">5 · d mod 72 = 1</span>.</p>' +
            '<div class="helper"><label class="field inline">Zkusím d = <input class="dd" inputmode="numeric"></label><span class="dd-out"></span></div></div>' +
            '<div class="stage s4 hidden"><h3>4. Rozšifruj zprávu</h3><p>Každé číslo c rozšifruj jako <span class="mono">c<sup>d</sup> mod 91</span> a výsledek převeď na písmeno.</p>' +
            '<div class="cc"></div>' + letterTable() + '</div>';
          var s1 = b.querySelector('.s1');
          var dv = b.querySelector('.dv');
          dv.addEventListener('input', function () {
            var d = u.int(dv.value), out = b.querySelector('.dv-out');
            if (d === null || d < 2) { out.textContent = ''; return; }
            var q = Math.floor(N / d), r = N % d;
            out.innerHTML = r === 0 ? '91 : ' + d + ' = <b>' + q + '</b> beze zbytku ✅' : '91 : ' + d + ' = ' + q + ', zbytek ' + r + ' ✗';
          });
          u.pair(s1, {
            ph1: 'p', ph2: 'q',
            check: function (p1, p2) { return (p1 * p2 === N && p1 > 1 && p2 > 1) || p1 + ' × ' + p2 + ' není 91.'; },
            success: 'n = 7 × 13. Tajná prvočísla jsou venku!',
            onOk: function (p1, p2, restored) {
            dv.value = Math.min(p1, p2); dv.dispatchEvent(new Event('input'));
            var s2 = b.querySelector('.s2'); s2.classList.remove('hidden');
            u.answer(s2, {
              label: 'φ =',
              numeric: true,
              check: function (v) { return u.int(v) === PHI || 'Odečti od každého prvočísla jedničku a vynásob.'; },
              success: 'φ = 6 · 12 = 72.',
              onOk: function () {
                var s3 = b.querySelector('.s3'); s3.classList.remove('hidden');
                var dd = s3.querySelector('.dd');
                dd.addEventListener('input', function () {
                  var d = u.int(dd.value), out = s3.querySelector('.dd-out');
                  if (d === null || d < 1) { out.textContent = ''; return; }
                  var r = (E * d) % PHI;
                  out.innerHTML = '5 · ' + d + ' = ' + (E * d) + ', mod 72 = <b>' + r + '</b> ' + (r === 1 ? '✅' : '✗');
                });
                u.answer(s3, {
                  label: 'Soukromý klíč d =',
                  numeric: true,
                  check: function (v) { var d = u.int(v); return (d !== null && d > 0 && (E * d) % PHI === 1) || 'Pro tohle d nevyjde 5 · d mod 72 = 1.'; },
                  success: 'Máme soukromý klíč! d = 29.',
                  onOk: function (v) {
                    dd.value = v; dd.dispatchEvent(new Event('input'));
                    var s4 = b.querySelector('.s4'); s4.classList.remove('hidden');
                    u.modCalc(s4.querySelector('.cc'), CIPHER[0], 29, N);
                    u.answer(s4, {
                      label: 'Specterovo heslo k serveru:',
                      check: function (v) { return u.lettersOnly(v) === WORD || 'Tohle heslo server nepustí. Zkontroluj všechna čtyři čísla.'; },
                      success: '🔓 Heslo je <b>' + WORD + '</b>. Policie se dostala na Specterův server a škola dostane svá data zpátky bez výkupného. Šifra je prolomená.',
                      onOk: api.complete
                    });
                    if (!restored) s4.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
            '<p>Specterovu zprávu šlo prolomit jen proto, že použil malé číslo 91. Se skutečně velkým klíčem by to tak snadno nešlo. Skutečné RSA (RSA-2048) používá n s <b>617 číslicemi</b>. Takhle nějak vypadá (číslice jsou tu náhodné, jen pro ukázku velikosti):</p>' +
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
