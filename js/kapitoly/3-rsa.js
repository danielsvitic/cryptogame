(function (u) {
  'use strict';

  // Trezor Doktora Šifry: n = 7 · 13 = 91, φ = 72, e = 5, d = 29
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
    summary: 'Násobit je snadné, rozkládat těžké. Postav si RSA a vyloupni trezor Doktora Šifry.',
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
            onOk: function () {
              tMul = Math.round((Date.now() - t0) / 1000);
              var t1 = Date.now();
              var pb = b.querySelector('.pb');
              pb.innerHTML = '<p><b>B)</b> Teď obráceně. Číslo <b class="mono">323</b> vzniklo vynásobením dvou prvočísel. Která to jsou?</p>' +
                '<div class="answer-row two"><input class="p1" inputmode="numeric" placeholder="první" aria-label="první prvočíslo"><span>×</span>' +
                '<input class="p2" inputmode="numeric" placeholder="druhé" aria-label="druhé prvočíslo"><button class="btn" type="button">Zkontrolovat</button></div><div class="feedback" aria-live="polite"></div>';
              var fb = pb.querySelector('.feedback');
              pb.querySelector('button').addEventListener('click', function () {
                var a = u.int(pb.querySelector('.p1').value), c = u.int(pb.querySelector('.p2').value);
                if (a === null || c === null) return u.setFb(fb, false, 'Vyplň obě čísla.');
                if (a * c !== 323) return u.setFb(fb, false, a + ' × ' + c + ' = ' + (a * c) + ', to není 323.');
                if (!u.isPrime(a) || !u.isPrime(c)) return u.setFb(fb, false, 'Součin sedí, ale obě čísla musí být prvočísla.');
                this.disabled = true;
                var tFac = Math.round((Date.now() - t1) / 1000);
                u.setFb(fb, true, '323 = 17 × 19.');
                b.querySelector('.pc').innerHTML = '<div class="callout">⏱️ Násobení ti trvalo asi <b>' + tMul + ' s</b>, rozklad asi <b>' + tFac + ' s</b>. ' +
                  'Čím větší čísla, tím víc ten rozdíl roste. Vynásobit dvě čísla o 300 číslicích zvládne počítač okamžitě. Rozložit výsledek zpátky nedokážou ani ty nejsilnější počítače na světě. Na tom stojí <b>RSA</b>.</div>';
                api.complete();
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
        hints: ['Šifruje se vzorcem c = m^e mod n. Do kalkulačky dej 4, 3 a 55.', 'Rozšifruje se vzorcem m = c^d mod n, tedy 9^27 mod 55.'],
        render: function (b, api) {
          b.innerHTML =
            '<p>Takhle si Bára vyrobí klíče RSA (na malých číslech, aby se to dalo spočítat):</p>' +
            '<ol class="steps-list">' +
            '<li>Vybere dvě <b>tajná</b> prvočísla: <span class="mono">p = 5, q = 11</span>.</li>' +
            '<li>Vynásobí je: <span class="mono">n = 5 · 11 = 55</span>. Číslo n je <b>veřejné</b>.</li>' +
            '<li>Spočítá <span class="mono">φ = (p − 1) · (q − 1) = 4 · 10 = 40</span>. To je <b>tajné</b>.</li>' +
            '<li>Vybere veřejný exponent <span class="mono">e = 3</span>.</li>' +
            '<li>Najde tajné číslo d, pro které platí <span class="mono">e · d mod φ = 1</span>. Tady <span class="mono">d = 27</span>, protože 3 · 27 = 81 a 81 mod 40 = 1.</li></ol>' +
            '<div class="keys"><div class="key pub">🔓 Veřejný klíč<br><b class="mono">n = 55, e = 3</b></div><div class="key priv">🔑 Soukromý klíč<br><b class="mono">d = 27</b></div></div>' +
            '<div class="callout"><b>Zašifrování</b> čísla m: <span class="mono">c = m<sup>e</sup> mod n</span><br><b>Rozšifrování</b>: <span class="mono">m = c<sup>d</sup> mod n</span><br>' +
            'Příklad: 2³ mod 55 = <b>8</b> a zpátky 8²⁷ mod 55 = <b>2</b>. ✓</div>' +
            '<p>Mocniny jako 8²⁷ jsou obrovské, proto máš kalkulačku:</p><div class="cc"></div><div class="qa"></div><div class="qb"></div>';
          u.modCalc(b.querySelector('.cc'), 8, 27, 55);
          u.answer(b.querySelector('.qa'), {
            label: 'Zašifruj číslo <b>4</b> veřejným klíčem (n = 55, e = 3). Výsledek c =',
            numeric: true,
            check: function (v) { return u.int(v) === u.modpow(4, 3, 55) || 'Spočítej 4³ mod 55.'; },
            success: 'Správně: 4³ = 64 a 64 mod 55 = 9.',
            onOk: function () {
              u.answer(b.querySelector('.qb'), {
                label: 'Teď ověř, že to funguje: rozšifruj <b>9</b> soukromým klíčem (d = 27). Vyjde m =',
                numeric: true,
                check: function (v) { return u.int(v) === u.modpow(9, 27, 55) || 'Spočítej 9²⁷ mod 55.'; },
                success: 'Vyšla zase čtyřka. Soukromý klíč zprávu opravdu odemkl.',
                onOk: api.complete
              });
            }
          });
        }
      },
      {
        kind: 'break',
        title: 'Vyloupení trezoru',
        points: 25,
        hints: [
          'Zkus dělit 91 malými prvočísly: 2, 3, 5, 7…',
          'p = 7, q = 13, takže φ = 6 · 12.',
          'Hledej d, pro které 5 · d mod 72 = 1. Zkus d mezi 25 a 35.',
          'd = 29. První číslo rozšifruješ jako ' + CIPHER[0] + '²⁹ mod 91.'
        ],
        render: function (b, api) {
          b.innerHTML =
            '<div class="story">🕵️ Padouch <b>Doktor Šifra</b> poslal heslo ke svému trezoru. Zachytili jsme jeho <b>veřejný klíč</b> a zašifrovanou zprávu.</div>' +
            '<div class="keys"><div class="key pub">🔓 Veřejný klíč<br><b class="mono">n = ' + N + ', e = ' + E + '</b></div>' +
            '<div class="key msg">✉️ Zpráva<br><b class="mono">' + CIPHER.join(' · ') + '</b></div></div>' +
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
          var p1, p2;
          var row = u.add(s1, '<div><div class="answer-row two"><input class="p1" inputmode="numeric" placeholder="p" aria-label="p"><span>×</span><input class="p2" inputmode="numeric" placeholder="q" aria-label="q"><button class="btn" type="button">Zkontrolovat</button></div><div class="feedback" aria-live="polite"></div></div>');
          row.querySelector('button').addEventListener('click', function () {
            var fb = row.querySelector('.feedback');
            p1 = u.int(row.querySelector('.p1').value); p2 = u.int(row.querySelector('.p2').value);
            if (p1 === null || p2 === null) return u.setFb(fb, false, 'Vyplň obě čísla.');
            if (p1 * p2 !== N || p1 < 2 || p2 < 2) return u.setFb(fb, false, p1 + ' × ' + p2 + ' není 91.');
            this.disabled = true;
            u.setFb(fb, true, 'n = 7 × 13. Tajná prvočísla jsou venku!');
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
                  onOk: function () {
                    var s4 = b.querySelector('.s4'); s4.classList.remove('hidden');
                    u.modCalc(s4.querySelector('.cc'), CIPHER[0], 29, N);
                    u.answer(s4, {
                      label: 'Heslo k trezoru:',
                      check: function (v) { return u.lettersOnly(v) === WORD || 'Tohle heslo trezor neotevře. Zkontroluj všechna čtyři čísla.'; },
                      success: '🔓 Trezor je otevřený! Heslo je <b>' + WORD + '</b>. Šifra je prolomená.',
                      onOk: api.complete
                    });
                    s4.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                });
              }
            });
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
            '<p>Trezor šlo vyloupit, protože 91 je malé číslo. Skutečné RSA (RSA-2048) používá n s <b>617 číslicemi</b>. Takhle nějak vypadá (číslice jsou tu náhodné, jen pro ukázku velikosti):</p>' +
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
