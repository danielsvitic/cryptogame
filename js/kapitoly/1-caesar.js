(function (u) {
  'use strict';
  var SECRET = 'ZITRA VE DVE U ROZBITE LAVICKY';
  var SECRET_KEY = 11;
  var CIPHER = u.caesar(SECRET, SECRET_KEY);

  Akademie.register({
    id: 'caesar',
    icon: '🏛️',
    title: 'Caesarova šifra',
    summary: 'Šifra starší než 2000 let. Nauč se ji používat a pak ji prolom.',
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
        hints: ['Najdi písmeno S v horním řádku a podívej se, co je pod ním.', 'První písmeno zašifrovaného slova je V.'],
        render: function (b, api) {
          b.innerHTML = '<p>Zašifruj slovo <b class="mono">SKOLA</b> klíčem <b>3</b>. Pomůže ti tabulka: písmeno nahoře nahradíš písmenem pod ním.</p>';
          u.alphabet(b, 3);
          u.answer(b, {
            label: 'Zašifrované slovo:',
            placeholder: 'např. ABCDE',
            check: function (v) { return u.lettersOnly(v) === u.caesar('SKOLA', 3) || 'Ještě to nesedí. Zkontroluj písmeno po písmenu.'; },
            success: 'Správně, SKOLA se zašifruje jako VNROD.',
            onOk: api.complete
          });
        }
      },
      {
        kind: 'task',
        title: 'Rozšifruj zprávu',
        points: 10,
        hints: ['Při rozšifrování jdeš opačně: najdi písmeno v dolním řádku a přečti písmeno nad ním.', 'Zpráva začíná slovem SRAZ.'],
        render: function (b, api) {
          var c = u.caesar('SRAZ V PARKU', 4);
          b.innerHTML = '<p>Spojka ti poslala zprávu zašifrovanou klíčem <b>4</b>:</p><div class="mono big-code">' + c + '</div>' +
            '<p>Rozšifruj ji. Tentokrát čteš tabulku zespodu nahoru.</p>';
          u.alphabet(b, 4);
          u.answer(b, {
            label: 'Rozšifrovaná zpráva:',
            check: function (v) { return u.lettersOnly(v) === 'SRAZVPARKU' || 'Takhle zpráva nezní. Hledej písmena v dolním řádku.'; },
            success: 'Správně: SRAZ V PARKU.',
            onOk: api.complete
          });
        }
      },
      {
        kind: 'break',
        title: 'Neznámý klíč',
        points: 15,
        hints: ['Posouvej jezdcem, dokud zpráva nebude dávat smysl.', 'Klíč je mezi 10 a 15.'],
        render: function (b, api) {
          b.innerHTML =
            '<p>Zachytil se vzkaz, ale <b>klíč neznáme</b>:</p><div class="mono big-code">' + CIPHER + '</div>' +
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
