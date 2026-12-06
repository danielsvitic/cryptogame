(function (u) {
  'use strict';

  // Zadání pro konkrétního hráče (podle jeho semínka)
  var WORDS = ['SKOLA', 'HESLO', 'ZPRAVA', 'TAJNY', 'SIFRA', 'SERVER', 'KLAVESNICE', 'POCITAC', 'TABULE', 'UCEBNA'];
  var MESSAGES = ['SRAZ V PARKU', 'SEJDEME SE V JIDELNE', 'HESLO JE MODRA', 'ZITRA V OSM U BRANY', 'KLIC JE POD ROHOZKOU', 'CEKEJ U TELOCVICNY', 'BALIK JE NA POSTE'];
  var SECRETS = ['ZITRA VE DVE U ROZBITE LAVICKY', 'SCHUZKA JE PRESUNUTA NA PATEK', 'DATA JSOU UKRYTA NA SERVERU', 'NIKOMU NERIKEJ O TE ZPRAVE', 'SEJDEME SE ZA SKOLNI JIDELNOU', 'HESLO K WIFI JE NA NASTENCE'];
  var cache = {};
  function P() {
    var sd = u.seed();
    if (cache.seed === sd) return cache.p;
    var r = u.rng('caesar');
    var p = { word: r.pick(WORDS), k1: r.int(2, 7), msg: r.pick(MESSAGES), secret: r.pick(SECRETS), k3: r.int(7, 21) };
    do { p.k2 = r.int(2, 8); } while (p.k2 === p.k1);
    p.wordC = u.caesar(p.word, p.k1);
    p.msgC = u.caesar(p.msg, p.k2);
    p.secretC = u.caesar(p.secret, p.k3);
    cache = { seed: sd, p: p };
    return p;
  }

  Akademie.register({
    id: 'caesar',
    icon: '🏛️',
    briefing: {
      obrance: function (n) { return { from: 'Ředitelka školy', text: n + ', potřebujeme tvoji pomoc! V noci se někdo dostal do školní sítě a nechává tam zašifrované vzkazy. Podepisuje se jako <b>Specter</b> a vysmívá se nám: píše schválně tou nejstarší šifrou, jakou zná. Abys ho mohl(a) zastavit, musíš umět číst šifry. Začni právě u ní.' }; },
      utocnik: function (n) { return { from: 'Tvůj terminál', text: '&gt; cíl: síť základní školy<br>&gt; zabezpečení: neznámé<br>' + n + ', učitelé si posílají vzkazy zašifrované starou Caesarovou šifrou. Nauč se ji a jejich zprávy ti prozradí, kudy dovnitř.' }; }
    },
    debrief: { obrance: 'Vzkaz rozluštěn', utocnik: 'Vzkazy prolomeny' },
    title: 'Caesarova šifra',
    summary: 'Šifra starší než 2 000 let. Nauč se ji používat a pak ji prolom.',
    outro: 'Caesarova šifra má jen 25 možných klíčů. Prolomí ji každý, kdo má trochu trpělivosti, a počítač to zvládne za zlomek sekundy. Dnešní šifry proto potřebují obrovské množství možných klíčů.',
    steps: [
      {
        kind: 'learn',
        title: 'Jak funguje posun písmen',
        render: function (b, api) {
          b.innerHTML =
            '<p>Římský vojevůdce <b>Julius Caesar</b> posílal svým generálům tajné rozkazy. Každé písmeno nahradil písmenem, které je v abecedě o několik míst dál. ' +
            'Číslu, o kolik se písmena posouvají, říkáme <b>klíč</b>.</p>' +
            '<p>Vyzkoušej si to: napiš text a jezdcem měň klíč. Háčky a čárky vynecháváme, šifrujeme jen písmena A–Z.</p>' +
            '<label class="field">Tvůj text <input class="t" value="AHOJ" maxlength="60" autocomplete="off"></label>' +
            '<label class="field">Klíč: <b class="kv">3</b><input type="range" class="k" min="1" max="25" value="3"></label>' +
            '<div class="ab"></div>' +
            '<div class="io"><div><span class="io-label">Původní zpráva</span><div class="mono plain"></div></div>' +
            '<div><span class="io-label">Zašifrovaná zpráva</span><div class="mono cipher"></div></div></div>';
          var t = b.querySelector('.t'), k = b.querySelector('.k');
          var ab = u.alphabet(b.querySelector('.ab'), 3, 'AHOJ');
          function upd() {
            var key = +k.value;
            b.querySelector('.kv').textContent = key;
            ab.draw(key, t.value);
            b.querySelector('.plain').textContent = u.norm(t.value) || '…';
            b.querySelector('.cipher').textContent = u.caesar(t.value, key) || '…';
          }
          t.addEventListener('input', upd); k.addEventListener('input', upd); upd();
          api.complete();
        }
      },
      {
        kind: 'task',
        title: 'Zašifruj slovo',
        points: 10,
        hints: function () { var p = P(); return ['Najdi písmeno ' + p.word[0] + ' v horním řádku a podívej se, co je pod ním.', 'První písmeno zašifrovaného slova je ' + p.wordC[0] + '.']; },
        solution: function () { return P().wordC; },
        render: function (b, api) {
          var p = P();
          b.innerHTML = '<p>Zašifruj slovo <b class="mono">' + p.word + '</b> klíčem <b>' + p.k1 + '</b>. Pomůže ti tabulka: písmeno nahoře nahradíš písmenem pod ním.</p>';
          u.alphabet(b, p.k1);
          u.answer(b, {
            label: 'Zašifrované slovo:',
            placeholder: 'např. ABCDE',
            check: function (v) { return u.lettersOnly(v) === p.wordC || 'Ještě to nesedí. Zkontroluj písmeno po písmenu.'; },
            success: 'Správně, ' + p.word + ' se zašifruje jako ' + p.wordC + '.',
            onOk: api.complete
          });
        }
      },
      {
        kind: 'task',
        title: 'Rozšifruj zprávu',
        points: 10,
        hints: function () { return ['Při rozšifrování jdeš opačně: najdi písmeno v dolním řádku a přečti písmeno nad ním.', 'Zpráva začíná slovem ' + P().msg.split(' ')[0] + '.']; },
        solution: function () { return P().msg; },
        render: function (b, api) {
          var p = P();
          b.innerHTML = '<p>Kamarád ti poslal zprávu zašifrovanou klíčem <b>' + p.k2 + '</b>:</p><div class="mono big-code">' + p.msgC + '</div>' +
            '<p>Rozšifruj ji. Tentokrát čteš tabulku zespodu nahoru.</p>';
          u.alphabet(b, p.k2);
          u.answer(b, {
            label: 'Rozšifrovaná zpráva:',
            check: function (v) { return u.lettersOnly(v) === u.lettersOnly(p.msg) || 'Takhle zpráva nezní. Hledej písmena v dolním řádku.'; },
            success: 'Správně: ' + p.msg + '.',
            onOk: api.complete
          });
        }
      },
      {
        kind: 'break',
        title: 'Neznámý klíč',
        points: 15,
        timer: {
          obrance: { sec: 120, label: 'Specter brzy zjistí, že o vzkazu víme. Zbývá', expired: 'Specter si všiml, že vzkaz čteme! Nevadí, pořád ho můžeš rozluštit.', won: 'Vzkaz je rozluštěný dřív, než Specter stihl zmizet.' },
          utocnik: { sec: 120, label: 'Správce sítě za chvíli zkontroluje provoz. Zbývá', expired: 'Správce kontroluje síť! Zatím tě nenašel, rozlušti vzkaz co nejdřív.', won: 'Vzkaz je tvůj a nikdo si ničeho nevšiml.' }
        },
        hints: function () { var k = P().k3; return ['Posouvej jezdcem, dokud zpráva nebude dávat smysl.', 'Klíč je mezi ' + (k - 2) + ' a ' + (k + 3) + '.']; },
        solution: function () { return 'klíč ' + P().k3 + ' (' + P().secret + ')'; },
        render: function (b, api) {
          var p = P(), CIPHER = p.secretC, SECRET = p.secret, SECRET_KEY = p.k3;
          b.innerHTML =
            (u.role() === 'utocnik' ? '<div class="story"><span class="ico-dark">🕶️</span> Zachytil(a) jsi vzkaz, který si poslali dva zaměstnanci školy. Klíč ale <b>neznáš</b>:</div>'
              : '<div class="story">🚨 Ve školní síti se objevil vzkaz od Spectera. Klíč ale <b>neznáme</b>:</div>') +
            '<div class="mono big-code">' + CIPHER + '</div>' +
            '<p>Vyzkoušej různé klíče. Až uvidíš čitelnou zprávu, zadej klíč.</p>' +
            '<label class="field">Zkouším klíč: <b class="kv">1</b><input type="range" class="k" min="1" max="25" value="1"></label>' +
            '<div class="io"><div><span class="io-label">Výsledek po rozšifrování</span><div class="mono try"></div></div></div>';
          var k = b.querySelector('.k');
          function upd() { b.querySelector('.kv').textContent = k.value; b.querySelector('.try').textContent = u.caesar(CIPHER, -k.value); }
          k.addEventListener('input', upd); upd();
          u.answer(b, {
            label: 'Klíč je:',
            numeric: true,
            check: function (v) { return u.int(v) === SECRET_KEY || 'S tímhle klíčem zpráva nedává smysl.'; },
            success: 'Prolomeno! Zpráva zní: „' + SECRET + '“. Zkoušení všech klíčů se říká <b>útok hrubou silou</b>.',
            onOk: function () { k.value = SECRET_KEY; upd(); api.complete(); }
          });
        }
      },
      {
        kind: 'learn',
        title: 'Proč Caesar nestačí',
        render: function (b, api) {
          b.innerHTML =
            '<p>Počítač nemusí jezdcem posouvat. Vyzkouší všech 25 klíčů najednou:</p>' +
            '<button type="button" class="btn brute">⚡ Vyzkoušet všechny klíče</button><div class="brute-out"></div>' +
            '<h3>Kolik klíčů má šifra?</h3>' +
            '<table class="tbl"><tr><th>Šifra</th><th>Počet klíčů</th><th>Počítač prolomí za</th></tr>' +
            '<tr><td>Caesarova</td><td>25</td><td>zlomek sekundy</td></tr>' +
            '<tr><td>AES-128 (dnešní šifra)</td><td class="mono nums">340 282 366 920 938 463 463 374 607 431 768 211 456</td><td>déle, než existuje vesmír</td></tr></table>' +
            '<p>Dnešní šifra AES je proti hrubé síle bezpečná. Má ale jeden háček: <b>odesílatel i příjemce musí znát stejný klíč</b>. ' +
            'Jak se na něm domluvit s někým na druhém konci světa, když vás může někdo odposlouchávat? To vyřešíme v další kapitole.</p>';
          var p = P(), CIPHER = p.secretC, SECRET_KEY = p.k3;
          var bm = u.memo();
          b.querySelector('.brute').addEventListener('click', function () {
            bm.set(1);
            var out = '';
            for (var k = 1; k <= 25; k++) {
              var p = u.caesar(CIPHER, -k);
              out += '<div class="brute-row' + (k === SECRET_KEY ? ' hit' : '') + '"><span>' + k + '</span><span class="mono">' + p + '</span></div>';
            }
            b.querySelector('.brute-out').innerHTML = out;
            this.disabled = true;
          });
          if (bm.get()) b.querySelector('.brute').click();
          api.complete();
        }
      }
    ]
  });
})(Akademie.u);
