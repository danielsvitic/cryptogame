(function (u) {
  'use strict';

  var SYSTEMS = [
    ['🌐', 'Web školy', 'Certifikát webu (RSA nebo eliptické křivky) dokazuje, že web je opravdu školní.', 'Kdo by prolomil klíč certifikátu, mohl by vyrobit falešný web školy.'],
    ['📒', 'Elektronická žákovská', 'Přihlášení a přenos přes HTTPS.', 'Známky a osobní údaje by mohl někdo číst nebo měnit.'],
    ['📧', 'E-mail školy', 'E-maily se podepisují (tzv. DKIM, většinou RSA), aby šlo poznat, že je opravdu poslala škola.', 'Útočník by mohl rozesílat e-maily jménem školy.'],
    ['📶', 'Školní Wi-Fi', 'Přihlášení učitelů a žáků přes certifikáty a TLS.', 'Falešná Wi-Fi by mohla vylákat hesla.'],
    ['🔄', 'Aktualizace programů', 'Každá aktualizace je digitálně podepsaná (RSA nebo eliptické křivky).', 'Nejnebezpečnější scénář: podvržená „aktualizace“ by mohla ovládnout všechny počítače ve škole.'],
    ['🖥️', 'Servery a jejich správa', 'Správce se připojuje přes SSH. Domluva na klíči už je postkvantová, přihlašovací klíče zatím ne.', 'Kdo by se vydával za správce, ovládl by server.'],
    ['🏠', 'Připojení učitelů z domova (VPN)', 'Šifrovaný tunel do školní sítě (RSA, eliptické křivky).', 'Útočník by se mohl dostat do školní sítě.']
  ];

  function utok() { return u.role() === 'utocnik'; }

  Akademie.register({
    id: 'skola',
    icon: '🏫',
    briefing: {
      obrance: function (n) { return { from: 'Ředitelka školy', text: n + ', poslední mise. Chci, aby škola byla připravená dřív, než se Specter vrátí. Zmapuj, kde škola šifruje, a sestav plán.' }; },
      utocnik: function (n) { return { from: 'Tvůj terminál', text: '&gt; poslední fáze<br>' + n + ', heslo k serveru máš. Teď zmapuj celou školu: kde jsou slabá místa a co má největší cenu. Pozor, obránci už plánují, jak tě zastavit.' }; }
    },
    debrief: { obrance: 'Škola je připravená', utocnik: 'Škola zmapována' },
    title: function () { return utok() ? 'Mise: najdi slabá místa školy' : 'Mise: zabezpeč školu'; },
    summary: function () {
      return utok() ? 'Kde všude škola používá šifry, co má pro útočníka největší cenu a jak se škola bude bránit.'
        : 'Kde všude škola používá šifry, co je nejcitlivější a jak naplánovat přechod.';
    },
    outro: function () {
      return utok() ? 'Splnil(a) jsi všechny mise na straně útočníků! Víš, jak šifry fungují, jak se prolamují a kde je škola zranitelná. A taky víš, co musí obránci opravit, aby tě zastavili. Vyzvedni si diplom.'
        : 'Splnil(a) jsi všechny mise Šifrovací akademie! Víš, jak šifry fungují, jak se prolamují, proč je teď kolem nich poplach a co se s tím dá dělat. Vyzvedni si diplom.';
    },
    steps: [
      {
        kind: 'mission',
        title: 'Kde všude škola šifruje',
        render: function (b, api) {
          var h = (utok()
            ? '<div class="story"><span class="ico-dark">🕶️</span> Heslo ke školnímu serveru máš. Teď chceš zjistit, kde všude škola spoléhá na šifry, které by šly prolomit. Každé takové místo je <b>možný cíl</b>.</div>'
            : '<div class="story">📨 Data ze Specterova útoku se podařilo zachránit. Vedení školy ale teď čte zprávy o NSA a BSI a ptá se: <b>„Jsme připravení na to, co přijde? Týká se to i nás?“</b> Tvým úkolem je to zjistit.</div>') +
            '<p>Ťukni na každou část školní IT a podívej se, jakou kryptografii používá a co by hrozilo, kdyby ji někdo prolomil. Prozkoumáno: <b class="cnt">0</b> z ' + SYSTEMS.length + '</p><div class="sys-grid">';
          SYSTEMS.forEach(function (s, i) {
            h += '<button type="button" class="sys" data-i="' + i + '"><span class="sys-icon">' + s[0] + '</span><span>' + s[1] + '</span></button>';
          });
          h += '</div><div class="sys-detail" aria-live="polite"></div>';
          b.innerHTML = h;
          var seen = {}, n = 0, m = u.memo();
          b.querySelector('.sys-grid').addEventListener('click', function (e) {
            var t = e.target.closest('.sys'); if (!t) return;
            m.set(Object.keys(seen).concat(seen[t.dataset.i] ? [] : [t.dataset.i]));
            var s = SYSTEMS[+t.dataset.i];
            b.querySelectorAll('.sys').forEach(function (x) { x.classList.remove('cur'); });
            t.classList.add('cur', 'seen');
            b.querySelector('.sys-detail').innerHTML = '<h3>' + s[0] + ' ' + s[1] + '</h3><p>🔐 ' + s[2] + '</p><p>⚠️ ' + s[3] + '</p>';
            if (!seen[t.dataset.i]) {
              seen[t.dataset.i] = 1; n++;
              b.querySelector('.cnt').textContent = n;
              if (n === SYSTEMS.length) {
                u.add(b, '<div class="callout">✅ Všechno prozkoumáno. Skoro všude se škola spoléhá na <b>RSA nebo eliptické křivky</b>. ' +
                  (utok() ? 'Dokud nepřejde na postkvantovou kryptografii, jsou to pro útočníka možné cíle.</div>' : 'Všude tam bude potřeba časem přejít na postkvantovou kryptografii.</div>'));
                api.complete();
              }
            }
          });
          var saved = m.get();
          if (Array.isArray(saved)) saved.forEach(function (i) { var t = b.querySelector('.sys[data-i="' + i + '"]'); if (t) t.click(); });
        }
      },
      {
        kind: 'mission',
        title: function () { return utok() ? 'Co má cenu ukrást už dnes?' : 'Co musí zůstat tajné nejdéle?'; },
        points: 15,
        render: function (b, api) {
          b.innerHTML = utok()
            ? '<p>Vzpomeň si na <b>„ulož teď, rozšifruj později“</b>. Útočník si může zašifrovaná data stáhnout už dnes a rozšifrovat je, až to půjde. Má to ale cenu jen u dat, která budou tajná a cenná i za mnoho let. Roztřiď je:</p>'
            : '<p>Vzpomeň si na <b>„ulož teď, rozšifruj později“</b>. Nejvíc spěchá ochrana dat, která musí zůstat tajná ještě za mnoho let. Roztřiď je:</p>';
          var long = utok() ? '💰 Cenné i za roky' : '🗄️ Tajné roky', short = utok() ? '🗑️ Brzy bezcenné' : '⏱️ Krátce, nebo vůbec ne';
          u.sort(b, {
            groups: [long, short],
            items: [
              { name: '🩺 Zdravotní údaje žáků v zálohách', group: 0, why: 'Zdravotní údaje musí zůstat tajné celý život. Patří mezi nejvyšší priority.' },
              { name: '📒 Známky a hodnocení žáků', group: 0, why: 'Osobní údaje o žácích musí být chráněné dlouho.' },
              { name: '👩‍🏫 Smlouvy a osobní údaje zaměstnanců', group: 0, why: 'Osobní údaje zaměstnanců musí zůstat chráněné roky.' },
              { name: '🍲 Jídelníček na příští týden', group: 1, why: 'Jídelníček je veřejný, nic tajného na něm není.' },
              { name: '📝 Výsledky přijímaček den před zveřejněním', group: 1, why: 'Jsou tajné jen do zveřejnění. Za pár let je už nikdo „rozšifrovat“ nepotřebuje.', wrong: 'Kdy se výsledky stejně zveřejní?' },
              { name: '📅 Rozvrh hodin', group: 1, why: 'Rozvrh je veřejný.' }
            ],
            onDone: api.complete
          });
        }
      },
      {
        kind: 'mission',
        title: function () { return utok() ? 'Jak se škola bude bránit' : 'Plán přechodu'; },
        points: 10,
        hints: ['Nejdřív musíš vědět, co vůbec ve škole máš.'],
        render: function (b, api) {
          b.innerHTML = utok()
            ? '<p>Dobrý útočník zná plán obránců: dokud škola nedokončí výměnu šifer, je zranitelná. Německý úřad BSI obráncům doporučuje postup ve třech krocích, ke kterým přidáme samotnou výměnu. Seřaď je, jak jdou po sobě:</p>'
            : '<p>Německý úřad BSI doporučuje postup ve třech krocích, ke kterým přidáme samotnou výměnu. Seřaď je, jak jdou po sobě:</p>';
          u.order(b, [
            '📋 <b>Inventura:</b> sepsat, kde všude škola používá šifrování a jaké šifry to jsou.',
            '⚖️ <b>Posouzení rizik:</b> co by se stalo, kdyby někdo danou šifru prolomil?',
            '📌 <b>Priority:</b> určit, co přijde na řadu první. Nejcitlivější a nejdéle tajná data.',
            '🔧 <b>Výměna:</b> aktualizovat programy a zařízení, vyměnit klíče a certifikáty, ptát se dodavatelů na podporu postkvantových šifer.'
          ], api.complete);
        }
      },
      {
        kind: 'quiz',
        title: 'Závěrečný test',
        points: 15,
        render: function (b, api) {
          u.quiz(b, [
            {
              q: 'Do kdy chce EU převést na postkvantovou kryptografii <b>kritickou infrastrukturu</b> (energetika, nemocnice, banky…)?',
              keepOrder: true,
              options: [
                { t: 'do konce roku 2026', why: 'Do konce roku 2026 má přechod jen <b>začít</b>.' },
                { t: 'do roku 2030', ok: true, why: 'Ano. Co nejvíc ostatních systémů má být hotových do roku 2035.' },
                { t: 'do roku 2050', why: 'To by bylo příliš pozdě. EU chce kritickou infrastrukturu mít hotovou do roku 2030.' }
              ]
            },
            {
              q: 'Co můžeš udělat <b>přímo ty</b>, aby ses k novým šifrám dostal(a) co nejdřív?',
              options: [
                { t: 'Instalovat aktualizace telefonu, počítače a prohlížeče.', ok: true, why: 'Přesně tak. Nové šifry přicházejí hlavně s aktualizacemi.' },
                { t: 'Vymyslet si vlastní šifru.', why: 'Vlastní šifry bývají slabé, to ukázala už Caesarova šifra. Je lepší používat ověřené standardy.' },
                { t: 'Přestat používat internet.', why: 'To není potřeba. Stačí mít aktualizovaná zařízení.' }
              ]
            },
            {
              q: 'Kamarád ti pošle video: <i>„AI prolomila všechny šifry, banky padnou!“</i> Co uděláš?',
              options: [
                { t: 'Ověřím si to u oficiálních zdrojů (NÚKIB, NSA, BSI, NCSC) a seriózních médií.', ok: true, why: 'Správně. Oficiální zdroje zatím mluví o vážném varování, ne o tom, že by bylo všechno prolomené.' },
                { t: 'Hned to přepošlu všem známým.', why: 'Tím by se fáma jen šířila dál.' },
                { t: 'Smažu si všechny účty.', why: 'To je zbytečná panika. Nejdřív si zprávu ověř.' }
              ]
            },
            {
              q: 'Proč se postkvantové šifry zatím nasazují <b>hybridně</b> se starými?',
              options: [
                { t: 'Útočník musí prolomit obě. Kdyby se v nové šifře našla chyba, chrání nás ještě ta stará.', ok: true, why: 'Ano. Je to pojistka, protože nové šifry jsou zatím mladé.' },
                { t: 'Protože jsou nové šifry pomalé.', why: 'Důvodem je bezpečnost, ne rychlost.' },
                { t: 'Protože to nařídil Julius Caesar.', why: '😄 Ten by koukal.' }
              ]
            },
            {
              q: 'Spolužák náhodou zjistí heslo učitele do elektronické žákovské. Smí se tam přihlásit „jen se podívat“?',
              options: [
                { t: 'Ne. Přihlásit se do cizího účtu nebo systému bez svolení je trestný čin.', ok: true, why: 'Správně. Trestní zákoník (§ 230) trestá neoprávněný přístup k počítačovému systému, i když nic nezmění. Útočníkem se dá být jen ve hře.' },
                { t: 'Ano, pokud nic nezmění.', why: 'Ne. Už samotné přihlášení bez svolení je neoprávněný přístup (§ 230 trestního zákoníku).' },
                { t: 'Ano, když to nikomu neřekne.', why: 'Ne. Neoprávněný přístup je trestný čin, ať se na to přijde, nebo ne. Správně je heslo nahlásit učiteli.' }
              ]
            }
          ], api.complete);
        }
      },
      {
        kind: 'learn',
        title: 'Co si odnést',
        render: function (b, api) {
          b.innerHTML =
            '<ul class="ticks">' +
            '<li>🏛️ Šifra s málo klíči se dá prolomit zkoušením všech možností (hrubou silou).</li>' +
            '<li>🔑 Veřejný klíč zamyká, soukromý odemyká. Díky tomu se dá bezpečně komunikovat s kýmkoli.</li>' +
            '<li>🔢 RSA stojí na tom, že rozložit velké číslo na prvočísla je těžké.</li>' +
            '<li>⚛️ Kvantový počítač by RSA i eliptické křivky prolomil. Proto vznikla <b>postkvantová kryptografie</b>.</li>' +
            '<li>🤖 Na konci roku 2026 vyšlo najevo, že AI objevila slabiny v části dnešní kryptografie. Úřady proto chtějí přechod <b>urychlit</b>, i když nejde o bezprostřední hrozbu.</li>' +
            '<li>🧮 Nové šifry (ML-KEM, ML-DSA) schovávají tajemství do rovnic se šumem a nové objevy je podle dnešních znalostí neohrožují.</li>' +
            '<li>🛡️ Přechod začíná inventurou. A každý může pomoct tím, že instaluje aktualizace.</li>' +
            (utok() ? '<li><span class="ico-dark">🕶️</span> Útočník hledá nejslabší místo: malý klíč, starou šifru, neaktualizovaný systém. Kdo ví, jak útočníci přemýšlejí, umí se líp bránit.</li>' : '') +
            '<li>⚖️ Útočit se smí jen ve hře. Vniknout do cizího systému bez svolení je trestný čin.</li></ul>' +
            '<div class="callout">🇨🇿 V Česku má kybernetickou bezpečnost na starosti <b>NÚKIB</b>. Jeho reakci na tyto události jsme při přípravě hry (stav k 6. 12. 2026) nenašli. Platí jeho doporučení ke kryptografii z března 2026, které dává přednost hybridním šifrám.</div>' +
            '<p>Umělá inteligence je nástroj, který se dá použít na obou stranách. Firmy, jejichž AI slabiny našla, je nahlásily vládě USA a podpořily rychlý přechod na nové šifry.</p>';
          api.complete();
        }
      }
    ]
  });
})(Akademie.u);
