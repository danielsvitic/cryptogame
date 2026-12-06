(function (u) {
  'use strict';

  var TRUE = 'Pravda', FALSE = 'Nepravda / nepotvrzeno';
  function tf(q, isTrue, why) {
    // u špatné volby nezačínáme slovem „Pravda“ / „Nepravda“, vedle křížku by to mátlo
    var other = 'Je to naopak. ' + why.replace(/^(Pravda|Nepravda|Fáma)\.\s*/, '');
    return { q: q, keepOrder: true, options: [{ t: '✔️ ' + TRUE, ok: isTrue, why: isTrue ? why : other }, { t: '✖️ ' + FALSE, ok: !isTrue, why: isTrue ? other : why }] };
  }

  var EVENTS = [
    ['1994', 'Shorův algoritmus', 'Matematik <b>Peter Shor</b> ukázal, že by dostatečně velký kvantový počítač rychle rozložil velká čísla. Tím by prolomil RSA i eliptické křivky.'],
    ['2023', 'Titulek „AI prolomila Kyber“', 'Titulky psaly, že <b>„AI prolomila Kyber“</b>. Ve skutečnosti šlo o útok na konkrétní zařízení a měření jeho chování, ne o prolomení samotné šifry.'],
    ['srpen 2024', 'První postkvantové standardy', 'Americký úřad <b>NIST</b> schválil první <b>postkvantové standardy</b>: ML-KEM (dřív Kyber) na výměnu klíčů a ML-DSA a SLH-DSA na podpisy.'],
    ['červenec 2026', 'AI najde útok na experimentální podpis', 'AI <b>Claude</b> od firmy Anthropic našla nový útok na experimentální postkvantový podpis HAWK a na zjednodušenou verzi AES. Plné AES ani běžně používané systémy zasažené nejsou.'],
    ['30. 11. 2026', 'AI napíše 500 stran matematiky o mřížkách', 'Anthropic zveřejnil <b>4 matematické práce</b> (přes 500 stran), které objevila AI: nový kvantový útok na matematiku mřížek, na které stojí ML-KEM. Funguje ale jen pro nesmyslně obrovské parametry. 21 kryptografů a britský úřad NCSC potvrdili, že skutečné ML-KEM neohrožuje.'],
    ['2. 12. 2026', 'NSA: okamžitě urychlit přechod', 'Americká <b>NSA</b> oznámila, že AI firmy objevily slabiny v části dnes používané kryptografie, a vyzvala k <b>okamžitému urychlení</b> přechodu na postkvantovou kryptografii. NSA spolu s agenturou CISA a Bílým domem ale dodala, že nejde o <b>bezprostřední a plošnou hrozbu</b>.'],
    ['2.–3. 12. 2026', 'Osm velkých firem se přidává', '<b>Osm technologických firem</b> (Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, Oracle) přechod veřejně podpořilo.'],
    ['3. 12. 2026', 'Německo a další země reagují', 'Německý úřad <b>BSI</b> vyzval k rychlému přechodu: ohrožení v dohledné době podle něj nelze spolehlivě vyloučit. Ozvaly se i úřady v Austrálii a EU. Cena bitcoinu spadla na dvouleté minimum (svou roli hrály i jiné důvody).'],
    ['kolem 5. 12. 2026', 'Společné prohlášení OpenAI a Anthropicu', '<b>OpenAI a Anthropic</b> společně oznámily, že jejich AI modely nezávisle na sobě našly slabiny <b>přímo v matematice</b> části kryptografie, která chrání internet. Nové postkvantové standardy se jich netýkají. Jak slabiny našly ani další podrobnosti firmy nezveřejnily.']
  ];

  Akademie.register({
    id: 'kvantum',
    icon: '⚛️',
    briefing: {
      obrance: function (n) { return { from: 'Ředitelka školy', text: n + ', díky tobě máme data zpátky! Jenže v novinách píšou, že umělá inteligence našla slabiny v šifrách a že se blíží kvantové počítače. Co když se Specter vrátí s něčím silnějším? Zjisti, co je pravda a co fáma.' }; },
      utocnik: function (n) { return { from: 'Tvůj terminál', text: '&gt; přístup na server: ✓<br>' + n + ', jsi uvnitř. A svět se právě mění: AI našla slabiny v šifrách a kvantové počítače se blíží. Pro útočníka zajímavé zprávy. Zjisti, co je pravda a co fáma.' }; }
    },
    debrief: { obrance: 'Fámy odhaleny', utocnik: 'Situace zmapována' },
    title: 'Kvantová hrozba a AI',
    summary: 'Co umí kvantový počítač, co na konci roku 2026 objevila umělá inteligence a co je jen fáma.',
    outro: 'RSA a eliptickým křivkám hrozí kvantové počítače. Nově se přidaly objevy umělé inteligence: týkají se části dnešních šifer, ale kterých přesně, se zatím neví. Úřady proto chtějí rychle přejít na postkvantovou kryptografii. V další kapitole zjistíš, na čem stojí.',
    steps: [
      {
        kind: 'learn',
        title: 'Kvantový počítač',
        render: function (b, api) {
          b.innerHTML = '<div class="sl"></div>';
          u.slides(b.querySelector('.sl'), [
            '<div class="scene">💻 ➜ ⚛️</div><p><b>Kvantový počítač</b> není jen rychlejší počítač. Počítá úplně jinak: místo bitů (0 nebo 1) používá <b>qubity</b>, které mohou být v kombinaci obou stavů zároveň. ' +
              'Na většinu úloh rychlejší není, na některé speciální úlohy ale ano.</p>',
            '<div class="scene">323 ➜ 17 × 19 ⚡</div><p>Jednou z nich je <b>rozklad čísla na prvočísla</b>. Postup, který k tomu vymyslel Peter Shor (<b>Shorův algoritmus</b>), by na dostatečně velkém kvantovém počítači prolomil RSA i eliptické křivky.</p>',
            '<div class="scene">🧪 ≠ 🏭</div><p>Dnešní kvantové počítače jsou na to zatím <b>příliš malé</b>. Proč se tedy kryptografové bojí už teď?</p>',
            '<div class="scene">2026: 🕵️💾📦🔒</div><p>Útočník si dnes nahraje tvoji zašifrovanou komunikaci. Přečíst ji zatím neumí, ale schová si ji.</p>',
            '<div class="scene">20??: ⚛️ ➜ 📦🔓</div><p>Za pár let, až bude mít kvantový počítač, ji rozšifruje. Tomu se říká <b>„ulož teď, rozšifruj později“</b> (anglicky <i>harvest now, decrypt later</i>). ' +
              'Proto se musí přejít na nové šifry dřív, než kvantový počítač vznikne. Hlavně u tajemství, která mají vydržet roky: zdravotní záznamy, osobní údaje, státní tajemství.</p>'
          ], api.complete);
        }
      },
      {
        kind: 'news',
        title: 'Prosinec 2026: poplach',
        render: function (b, api) {
          var h = '<p>Kvantové počítače nejsou jediná hrozba. Na konci roku 2026 se objevila nová: <b>umělá inteligence</b> se naučila objevovat slabiny v matematice šifer. Ťukni na událost a přečti si víc:</p><div class="timeline">';
          EVENTS.forEach(function (e, i) {
            h += '<details class="tl-item"' + (i === EVENTS.length - 1 ? ' open' : '') + '><summary><span class="tl-date">' + e[0] + '</span> ' + e[1] + '</summary><p>' + e[2] + '</p></details>';
          });
          h += '</div><div class="callout warn">❓ <b>Co zatím nevíme:</b> které šifry přesně jsou zasažené a jak moc. Úřady ani firmy to neřekly. ' +
            'Na internetu se spekuluje, že jde o některé <b>eliptické křivky</b>, ale <b>oficiálně to potvrzené není</b>.</div>' +
            '<p class="source">Stav k 6. 12. 2026. Zdroje: NSA, CISA, NCSC (Velká Británie), BSI (Německo), Anthropic, OpenAI.</p>';
          b.innerHTML = h;
          api.complete();
        }
      },
      {
        kind: 'quiz',
        title: 'Pravda, nebo fáma?',
        points: 15,
        render: function (b, api) {
          b.innerHTML = '<p>Kolem šifer a AI se teď šíří spousta zpráv. Rozhodni, co je pravda podle oficiálních zdrojů a co ne. Pomoct ti může časová osa z předchozího kroku.</p>';
          u.quiz(b, [
            tf('„AI prolomila RSA a všechny bankovní účty jsou v ohrožení.“', false, 'Fáma. Tahle zpráva kolovala na internetu, ale nikdo ji nepotvrdil. Úřady říkají, že nejde o bezprostřední plošnou hrozbu.'),
            tf('„NSA vyzvala k okamžitému urychlení přechodu na postkvantovou kryptografii.“', true, 'Pravda. NSA to oznámila 2. 12. 2026.'),
            tf('„Podle OpenAI a Anthropicu mají stejné slabiny i nové postkvantové standardy, například ML-KEM.“', false, 'Nepravda. Podle společného prohlášení se slabiny nových standardů NIST netýkají.'),
            tf('„Úřady zveřejnily přesný seznam zasažených šifer.“', false, 'Nepravda. Které šifry jsou zasažené, se veřejně neví.'),
            tf('„V roce 2023 AI prolomila šifru Kyber.“', false, 'Nepravda. Šlo o útok na konkrétní zařízení, ne na samotnou šifru. Titulky to přehnaly.'),
            tf('„Firmy nezveřejnily, jak slabiny našly, ani další podrobnosti.“', true, 'Pravda. Metody firmy nezveřejnily, omezily přístup ke zjištěním a o tom, co a kdy zveřejnit, se radily s vládou USA.')
          ], api.complete);
        }
      },
      {
        kind: 'task',
        title: 'Co přežije?',
        points: 15,
        render: function (b, api) {
          b.innerHTML = '<p>Rozhodni o každé šifře, jestli je <b>ohrožená</b> (kvantovým počítačem nebo už dnes), nebo podle dnešních znalostí <b>odolná</b>.</p>';
          var bad = '⚠️ Ohrožená', good = '🛡️ Odolná';
          u.sort(b, {
            groups: [bad, good],
            items: [
              { name: '🔢 <b>RSA</b>', group: 0, why: 'Shorův algoritmus na kvantovém počítači rozloží n na prvočísla.' },
              { name: '📱 <b>Eliptické křivky (ECC)</b>', group: 0, why: 'Kvantový počítač je prolomí podobně jako RSA. (Nepotvrzené náznaky navíc mluví o tom, že slabiny objevené AI se mohou týkat právě některých křivek.)' },
              { name: '🔐 <b>AES-256</b> (symetrická šifra)', group: 1, why: 'Symetrické šifry s dlouhým klíčem kvantový počítač neprolomí. Stačí delší klíč.' },
              { name: '🧮 <b>ML-KEM</b> (postkvantová šifra)', group: 1, why: 'Nový standard z roku 2024. Podle firem i úřadů ho nové objevy neohrožují.' },
              { name: '🧾 <b>SHA-256</b> (otisk dat, hash)', group: 1, why: 'Hashovací funkce jsou vůči kvantovému počítači odolné.' },
              { name: '🏛️ <b>Caesarova šifra</b>', group: 0, why: 'Tu prolomíš i bez kvantového počítače. To už umíš z 1. kapitoly. 😉', wrong: 'Opravdu? Vzpomeň si na 1. kapitolu.' }
            ],
            onDone: api.complete
          });
        }
      }
    ]
  });
})(Akademie.u);
