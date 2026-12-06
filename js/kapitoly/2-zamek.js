(function (u) {
  'use strict';

  Akademie.register({
    id: 'zamek',
    icon: '🔑',
    briefing: {
      obrance: function (n) { return { from: 'Specter', text: 'Hezky, ' + n + '. Caesara rozluští každé dítě. Moje zprávy jsou zamčené zámkem, ke kterému nemáš klíč. A nikdy mít nebudeš. <span class="ico-dark">🕶️</span>' }; },
      utocnik: function (n) { return { from: 'Zachycený e-mail správce sítě', text: '„Od pondělí šifrujeme veřejným klíčem. Caesar je minulost.“<br>' + n + ', tohle bude těžší. Musíš pochopit, jak funguje veřejný a soukromý klíč.' }; }
    },
    debrief: { obrance: 'Specterův zámek prokouknut', utocnik: 'Zámek pochopen' },
    title: 'Zámek pro každého',
    summary: 'Jak poslat tajnou zprávu někomu, s kým ses nikdy nesetkal(a)? Veřejný a soukromý klíč.',
    outro: 'Veřejný klíč smí znát celý svět, soukromý klíč má jen majitel. Tohle chrání každé tvoje připojení k webu se zámečkem 🔒. V další kapitole uvidíš, jak se takový zámek postaví z matematiky.',
    steps: [
      {
        kind: 'learn',
        title: 'Problém se společným klíčem',
        render: function (b, api) {
          b.innerHTML =
            '<p>Když chceš kamarádovi poslat zprávu v Caesarově šifře, musíte se předem domluvit na klíči. Na internetu ale posíláš data stovkám serverů, ' +
            'se kterými ses nikdy nesetkal(a). Kdybys klíč poslal(a) po internetu, útočník by ho mohl zachytit.</p>' +
            '<p>Řešení vymysleli matematici v 70. letech 20. století. Představ si ho jako <b>visací zámek</b>:</p><div class="sl"></div>';
          u.slides(b.querySelector('.sl'), [
            '<div class="scene">🏠 🔑</div><p><b>Bára</b> si koupí hodně stejných visacích zámků. <b>Klíček</b> si schová doma a nikomu ho nedá.</p>',
            '<div class="scene">🔓 🔓 🔓</div><p>Otevřené zámky rozdá komukoli, klidně i cizím lidem. Zacvaknout otevřený zámek umí každý.</p>',
            '<div class="scene">✉️ ➜ 📦 🔒</div><p><b>Adam</b> vloží dopis do krabice a zacvakne na ni Bářin zámek. Teď už krabici neotevře ani on sám.</p>',
            '<div class="scene">📦🔒 ➜ 🕵️ ➜ 🏠</div><p>Cestou krabici může kdokoli vidět, ale otevřít ji umí jen <b>Bára svým klíčkem</b>.</p>',
            '<div class="scene">🔓 = veřejný klíč<br>🔑 = soukromý klíč</div><p>V kryptografii se otevřenému zámku říká <b>veřejný klíč</b> a klíčku <b>soukromý klíč</b>. Této metodě se říká <b>asymetrická kryptografie</b>.</p>'
          ], api.complete);
        }
      },
      {
        kind: 'task',
        title: 'Seřaď kroky',
        points: 10,
        hints: ['Než Adam může cokoli zamknout, potřebuje Bářin zámek.'],
        render: function (b, api) {
          b.innerHTML = '<p>Adam chce poslat Báře tajnou zprávu. V jakém pořadí se to musí stát?</p>';
          u.order(b, [
            '🔓 Bára pošle Adamovi otevřený zámek (veřejný klíč).',
            '📦 Adam vloží zprávu do krabice a zacvakne zámek.',
            '🚚 Adam pošle zamčenou krabici Báře.',
            '🔑 Bára krabici odemkne svým klíčkem (soukromý klíč).'
          ], api.complete);
        }
      },
      {
        kind: 'quiz',
        title: 'Kdo co smí vědět?',
        points: 10,
        render: function (b, api) {
          u.quiz(b, [
            {
              q: 'Který klíč může Bára klidně zveřejnit na internetu?',
              options: [
                { t: 'Veřejný klíč (otevřený zámek)', ok: true, why: 'Ano. Veřejný klíč umí jen zamykat, takže ho může znát kdokoli.' },
                { t: 'Soukromý klíč (klíček)', why: 'Kdo má soukromý klíč, přečte všechny Bářiny zprávy. Ten se nesmí dát nikomu.' },
                { t: 'Oba', why: 'Soukromý klíč by pak měl i útočník.' }
              ]
            },
            {
              q: 'Útočnice Eva má Bářin veřejný klíč i zamčenou krabici. Dokáže ji otevřít?',
              options: [
                { t: 'Ne, k otevření je potřeba soukromý klíč.', ok: true, why: 'Přesně tak. Veřejný klíč zamyká, ale neodemyká.' },
                { t: 'Ano, veřejným klíčem se dá i odemknout.', why: 'Veřejný klíč umí jen zamykat. Odemyká se soukromým.' },
                { t: 'Ano, ale jen když krabici rozbije.', why: 'U matematického zámku nic jako „rozbití“ nejde, pokud je matematika v pořádku.' }
              ]
            },
            {
              q: 'Kde se s tím setkáváš každý den?',
              options: [
                { t: 'Zámeček 🔒 u adresy webu (HTTPS)', ok: true, why: 'Ano. Prohlížeč a server se takhle domluví na tajném klíči, aniž by ho poslaly po síti.' },
                { t: 'Jen v armádě, běžní lidé to nepoužívají', why: 'Používáš to při každém otevření webu s HTTPS, v chatu i při placení kartou.' },
                { t: 'Když zamykáš kolo', why: 'Tady jde o matematický zámek pro data.' }
              ]
            }
          ], api.complete);
        }
      },
      {
        kind: 'learn',
        title: 'Zámek z matematiky',
        render: function (b, api) {
          b.innerHTML =
            '<p>Na internetu žádné visací zámky nejsou. Místo nich se používá <b>matematická úloha</b>, která jde snadno jedním směrem, ale strašně těžko zpátky.</p>' +
            '<div class="compare"><div><div class="scene">🎨 + 🎨 = 🟤</div><p>Smíchat dvě barvy je snadné.</p></div>' +
            '<div><div class="scene">🟤 ➜ 🎨 + 🎨 ?</div><p>Zjistit, z jakých barev hnědá vznikla, je těžké.</p></div></div>' +
            '<p>Nejznámější takový zámek se jmenuje <b>RSA</b>. Vedle něj se dnes používá i kryptografie na <b>eliptických křivkách</b> (ECC). Obě metody chrání web, e-maily, bankovnictví i aktualizace programů.</p>' +
            '<p>Funguje to i obráceně: když Bára něco „zamkne“ svým soukromým klíčem, každý si veřejným klíčem ověří, že to opravdu poslala ona. Tomu se říká <b>digitální podpis</b>.</p>';
          api.complete();
        }
      }
    ]
  });
})(Akademie.u);
