(function (u) {
  'use strict';

  // Tajná čísla x = 4, y = 7.
  // Bez šumu: x + y = 11, 2x + y = 15 → jediné řešení.
  // Se šumem (±1): x + y ≈ 12, 2x + y ≈ 14 → 4 kandidáti.
  var CLEAN = [[1, 1, 11], [2, 1, 15]];
  var NOISY = [[1, 1, 12], [2, 1, 14]];

  function eqText(e, approx) {
    var a = e[0] === 1 ? '' : e[0] + '·', b = e[1] === 1 ? '' : e[1] + '·';
    return a + 'x + ' + b + 'y ' + (approx ? '≈' : '=') + ' ' + e[2];
  }

  // Mřížka 10 × 10. onPick(x, y, buttonEl)
  function grid(container, onPick) {
    var h = '<div class="grid-wrap"><div class="grid-y">y</div><div class="grid">';
    for (var y = 9; y >= 0; y--) {
      h += '<span class="g-ax">' + y + '</span>';
      for (var x = 0; x <= 9; x++) h += '<button type="button" class="g-cell" data-x="' + x + '" data-y="' + y + '" aria-label="x = ' + x + ', y = ' + y + '"></button>';
    }
    h += '<span></span>';
    for (var i = 0; i <= 9; i++) h += '<span class="g-ax">' + i + '</span>';
    h += '</div><div class="grid-x">x</div></div>';
    var w = u.add(container, h), m = u.memo(), picks = [];
    function pick(x, y, restored) {
      var c = w.querySelector('.g-cell[data-x="' + x + '"][data-y="' + y + '"]');
      if (!c || c.disabled) return;
      if (!restored) { picks.push([x, y]); m.set(picks); }
      onPick(x, y, c);
    }
    w.addEventListener('click', function (e) {
      var c = e.target.closest('.g-cell');
      if (c) pick(+c.dataset.x, +c.dataset.y, false);
    });
    var saved = m.get();
    if (Array.isArray(saved)) { picks = saved.slice(); saved.forEach(function (p) { pick(p[0], p[1], true); }); }
    return w;
  }

  Akademie.register({
    id: 'mrizky',
    icon: '🧮',
    title: 'Šifra budoucnosti: rovnice se šumem',
    summary: 'Na čem stojí postkvantová šifra ML-KEM a proč s ní nehne ani kvantový počítač.',
    outro: 'Postkvantová kryptografie schovává tajemství do rovnic se šumem. S jednou neznámou je to hračka, se stovkami neznámých je to podle všeho, co dnes víme, neřešitelné i pro kvantový počítač. Teď už víš dost na to, abys pomohl(a) zabezpečit školu.',
    steps: [
      {
        kind: 'task',
        title: 'Najdi tajná čísla',
        points: 10,
        hints: ['Z první rovnice: když x = 4, pak y = 7. Platí to i pro druhou rovnici?'],
        render: function (b, api) {
          b.innerHTML =
            '<p>Postkvantová šifra <b>ML-KEM</b> neschovává tajemství do prvočísel, ale do <b>soustavy rovnic</b>. Začneme jednoduše.</p>' +
            '<p>Tajná čísla <b>x</b> a <b>y</b> jsou od 0 do 9. Víš, že platí:</p>' +
            '<div class="eqs">' + CLEAN.map(function (e) { return '<div class="mono eq">' + eqText(e) + '</div>'; }).join('') + '</div>' +
            '<p>Ťukni na políčko (x, y), které splňuje <b>obě</b> rovnice.</p><div class="gr"></div><div class="feedback" aria-live="polite"></div>';
          var fb = b.querySelector('.feedback'), solved = false;
          grid(b.querySelector('.gr'), function (x, y, c) {
            if (solved) return;
            var res = CLEAN.map(function (e) { var v = e[0] * x + e[1] * y; return { v: v, ok: v === e[2], e: e }; });
            var msg = res.map(function (r) { return '<span class="mono">' + (r.e[0] === 1 ? '' : r.e[0] + '·') + x + ' + ' + y + ' = ' + r.v + '</span> ' + (r.ok ? '✅' : '✗ (má být ' + r.e[2] + ')'); }).join('<br>');
            if (res.every(function (r) { return r.ok; })) {
              solved = true; c.classList.add('hit');
              u.setFb(fb, true, msg + '<br>Našel/našla jsi je: <b>x = 4, y = 7</b>. Bez šumu má soustava jediné řešení a dá se snadno spočítat.');
              api.complete();
            } else {
              c.classList.add('miss');
              u.setFb(fb, false, 'x = ' + x + ', y = ' + y + ':<br>' + msg);
            }
          });
        }
      },
      {
        kind: 'break',
        title: 'Teď se šumem',
        points: 15,
        hints: ['Políčka, která vyhovují, leží blízko sebe. Zkus okolí x = 3, y = 8.', 'Hledej políčka se součtem x + y od 11 do 13.'],
        render: function (b, api) {
          var cands = [];
          for (var x = 0; x <= 9; x++) for (var y = 0; y <= 9; y++) {
            if (NOISY.every(function (e) { return Math.abs(e[0] * x + e[1] * y - e[2]) <= 1; })) cands.push(x + ',' + y);
          }
          b.innerHTML =
            '<p>Teď ke každé rovnici přidáme malý <b>šum</b>: výsledek je schválně o 1 větší, o 1 menší, nebo stejný. Kterou možnost šifra použila, nevíš. Takhle vypadá úloha, kterou vidí <b>útočník</b>:</p>' +
            '<div class="eqs">' + NOISY.map(function (e) { return '<div class="mono eq">' + eqText(e, true) + '</div>'; }).join('') + '</div>' +
            '<p class="small">≈ znamená „přibližně“: skutečný výsledek se může lišit nejvýš o 1.</p>' +
            '<p>Najdi <b>všechna</b> políčka, která připadají v úvahu. Nalezeno: <b class="cnt">0</b> z <b>?</b></p><div class="gr"></div><div class="feedback" aria-live="polite"></div>';
          var fb = b.querySelector('.feedback'), found = 0;
          grid(b.querySelector('.gr'), function (x, y, c) {
            var res = NOISY.map(function (e) { var v = e[0] * x + e[1] * y; return { v: v, d: Math.abs(v - e[2]), e: e }; });
            var msg = res.map(function (r) { return '<span class="mono">' + (r.e[0] === 1 ? '' : r.e[0] + '·') + x + ' + ' + y + ' = ' + r.v + '</span> ' + (r.d <= 1 ? '✅ (≈ ' + r.e[2] + ')' : '✗ (je to o ' + r.d + ' mimo)'); }).join('<br>');
            c.disabled = true;
            if (cands.indexOf(x + ',' + y) >= 0) {
              c.classList.add('hit'); found++;
              b.querySelector('.cnt').textContent = found;
              if (found === cands.length) {
                b.querySelector('.cnt').parentNode.innerHTML = 'Nalezeno: <b>' + found + '</b> z <b>' + cands.length + '</b> 🎉';
                u.setFb(fb, true, 'Máš všechna! V úvahu připadají <b>' + cands.length + '</b> dvojice, ale správná je jen jedna (x = 4, y = 7). <b>Útočník neví, která to je.</b>');
                api.complete();
              } else {
                u.setFb(fb, true, msg + '<br>Tohle políčko připadá v úvahu. Hledej dál, ještě nejsou všechna.');
              }
            } else {
              c.classList.add('miss');
              u.setFb(fb, false, msg);
            }
          });
        }
      },
      {
        kind: 'quiz',
        title: 'Proč šum pomáhá',
        points: 10,
        render: function (b, api) {
          u.quiz(b, [
            {
              q: 'Kolik řešení měla soustava <b>bez šumu</b>?',
              options: [
                { t: 'Jedno', ok: true, why: 'Ano, bez šumu se tajná čísla dají jednoznačně spočítat.' },
                { t: 'Čtyři', why: 'Čtyři kandidáti byli až se šumem.' },
                { t: 'Žádné', why: 'Jedno řešení tam bylo: x = 4, y = 7.' }
              ]
            },
            {
              q: 'Co šum udělá útočníkovi?',
              options: [
                { t: 'Najednou je víc možných řešení a útočník neví, které je správné.', ok: true, why: 'Přesně tak.' },
                { t: 'Nic, rovnice vyřeší stejně snadno.', why: 'Se šumem už nejde rovnice jednoduše vyřešit, musí se zkoušet.' },
                { t: 'Útočník zjistí tajná čísla rychleji.', why: 'Naopak, šum mu práci ztěžuje.' }
              ]
            },
            {
              q: 'Skutečná šifra ML-KEM nemá 2 neznámé, ale <b>stovky</b> (například 768). Co to znamená?',
              options: [
                { t: 'Možností je tolik, že je nikdo nestihne vyzkoušet. Podle toho, co dnes víme, ani kvantový počítač.', ok: true, why: 'Ano. Na tom stojí bezpečnost postkvantové kryptografie.' },
                { t: 'Šifra je pomalejší, a proto horší.', why: 'ML-KEM je naopak velmi rychlá. Jen má větší klíče.' },
                { t: 'Stačí silnější počítač a je to vyřešené.', why: 'Počet možností roste tak rychle, že nepomůže ani mnohem silnější počítač.' }
              ]
            }
          ], api.complete);
        }
      },
      {
        kind: 'learn',
        title: 'ML-KEM v tvém telefonu',
        render: function (b, api) {
          b.innerHTML =
            '<p>Úloze „rovnice se šumem“ se odborně říká <b>Learning With Errors</b> a matematici ji popisují pomocí <b>mřížek</b>. Stojí na ní dvě hlavní postkvantové šifry:</p>' +
            '<table class="tbl"><tr><th>Název</th><th>K čemu</th></tr>' +
            '<tr><td><b>ML-KEM</b> (dřív Kyber)</td><td>domluva na tajném klíči</td></tr>' +
            '<tr><td><b>ML-DSA</b> (dřív Dilithium)</td><td>digitální podpis</td></tr></table>' +
            '<p>Americký úřad NIST je schválil jako standard v srpnu 2024. A už je používáš:</p>' +
            '<ul class="ticks"><li>🌐 Asi 70 % připojení z prohlížečů do sítě Cloudflare (přes ni vede velká část webů) už používá ML-KEM.</li>' +
            '<li>📱 iPhony, iPady a Macy (verze 26) ho používají automaticky. iMessage je postkvantový od roku 2024.</li>' +
            '<li>💻 Program OpenSSH, kterým se správci připojují k serverům, ho používá jako výchozí od roku 2025.</li></ul>' +
            '<div class="callout">🤝 <b>Pojistka:</b> ML-KEM se zatím používá <b>hybridně</b>, tedy společně se starou šifrou (eliptickou křivkou). Útočník by musel prolomit obě. ' +
            'Proč? Nové šifry jsou mladé. Jedna kandidátka na postkvantovou šifru (SIKE) byla v roce 2022 prolomená na obyčejném notebooku.</div>' +
            '<div class="callout warn">⏳ <b>Co ještě chybí:</b> domluva na klíči už je z velké části postkvantová, ale <b>podpisy a certifikáty</b> webů se teprve mění. Postkvantové podpisy jsou totiž mnohem větší (asi 2 400 bajtů místo 64).</div>' +
            '<p>🔍 <b>Zkus doma:</b> na počítači otevři v prohlížeči Chrome nějaký web, stiskni F12 a otevři záložku <i>Security</i> (Zabezpečení). Pokud tam uvidíš <span class="mono">X25519MLKEM768</span>, tvoje spojení je postkvantové.</p>';
          api.complete();
        }
      }
    ]
  });
})(Akademie.u);
