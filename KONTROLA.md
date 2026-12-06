# Kontrola hry „Šifrovací akademie“

Stav: 6. 12. 2026, větev `kontrola-fable`. Kontrolovaná verze 4, po opravách verze **5**.

Závažnost: **V** = vysoká (žák se zasekne nebo hra dělá něco jiného, než slibuje), **S** = střední, **N** = nízká.

## 1. Co a jak jsem ověřil

| Oblast | Jak | Výsledek |
|---|---|---|
| Generátory zadání (kap. 1, 3, 5) | Skript v Node načte `app.js` a kapitoly s daným semínkem. 20 000 semínek před opravami, 5 000 po nich. Kontroluje: zadání je úplné, řešitelné a jednoznačné, řešení a nápovědy mu odpovídají, žádné `undefined`/`NaN`. | 0 chyb. RSA: 20 různých klíčů (n, e, d), d od 3 do 77, 7 hesel. Kap. 5: vždy 3–6 kandidátů, správná dvojice je mezi nimi, bez šumu právě jedno řešení. |
| Průchod celou hrou | Playwright (Chromium), **obě strany** × počítač 1280×900, iPhone 13 a šířka 320 px (6 průchodů). Každý průchod: špatné a prázdné odpovědi, nápověda, Enter, návraty na kroky, obnovení stránky, přeskakování přes adresu, všech 6 kapitol až po diplom. | Po opravách 0 problémů, 0 chyb a varování v konzoli. Body sedí (212 = 215 − 3 za nápovědu). |
| Pamatování odpovědí | Návrat na kroky a obnovení stránky ve všech typech komponent (odpověď, dvojice, kvíz včetně špatných pokusů, řazení, třídění, mřížka, jezdec, hrubá síla). | Funguje. |
| Přenos postupu | Kód z `#prenos` otevřený v novém kontextu prohlížeče („jiné zařízení“) přes odkaz i ručně vložený (s mezerami a zalomením), neúplný a nesmyslný kód. QR kód vyfocený ze stránky a přečtený čtečkou **zxing-cpp** (6 kódů, 592–611 znaků). | Body, strana, semínko i odpovědi se přenesou. QR se přečte a odpovídá odkazu. |
| Podvržený kód postupu | Ručně sestavený kód: body nad maximum, záporné body, neexistující kapitoly, HTML v odpovědích. | Body se oříznou, cizí klíče zahodí. Před opravou šlo přes kód vložit HTML do stránky (viz 2.1). |
| Odpočty | Řízené hodiny Playwrightu: stav pod 30 s, vypršení, dokončení po limitu. | Funguje, body se neztrácejí. |
| Učitelský režim | `?ucitel`: odemčené kapitoly, rámeček „Řešení“ porovnaný s generátorem. | Sedí. |
| `file://` | Otevření `index.html` ze souboru, průchod, přenos. | Funguje, místo QR se ukáže upozornění. |
| Diplom | Obrazovka, tisková podoba (`print`) a PDF A4. | Jedna strana, čitelné. Jméno s HTML znaky se vypíše jako text. |
| Smazání postupu, změna strany | Dvojí potvrzení, nové semínko, body po změně strany. | Funguje. |
| Klávesnice a přístupnost | Ovládání tabulátorem a Enterem, viditelnost fokusu, `prefers-reduced-motion`. | Po opravách v pořádku. |
| Typografie | Skript projde všechny kroky obou stran (včetně prezentací a časové osy) a hledá obyčejné mezery za jednopísmennými předložkami, před `%` a `⭐`, v datech, rovné uvozovky, `...` a spojovník místo pomlčky. | Po opravách 0 nálezů. |
| Kontrast | Výpočet podle WCAG pro hlavní kombinace barev. | Text 15,6 : 1, tlumený text 8 : 1, chyby 6,7 : 1. Dvě místa pod 4,5 : 1 opravena. |
| Věcná správnost | Všechna tvrzení v kapitolách 2–6 porovnána s `CONTEXT.md`. | Viz 2.3 a 3. Nic po 6. 12. 2026 jsem nedoplňoval. |
| Snímky obrazovky | Prohlédl jsem snímky všech kroků na mobilu (obě strany), na 320 px a vybrané na počítači. | Viz 2.4. |

## 2. Co jsem opravil

### 2.1 Funkčnost

| Záv. | Místo | Chyba | Oprava |
|---|---|---|---|
| **V** | `js/app.js` (načtení postupu) | Po naskenování QR kódu na novém zařízení se hra **nezeptala na jméno**: ukázala mapu s oslovením „agente“ a prázdným jménem na diplomu. Dokumentace přitom říká, že se zeptá. | Po načtení se volá běžné směrování (`route()`), takže se objeví úvodní obrazovka s předvybranou stranou. |
| **V** | `js/app.js:563` (nápovědy) | Nápověda **po obnovení stránky zmizela a body se za ni nestrhly**. Kdo to zjistil, měl nápovědy zdarma. | Zobrazené nápovědy se ukládají k odpovědím kroku (klíč `h`), po návratu se znovu ukážou a započítají. Přenášejí se i v kódu postupu. |
| **S** | `js/app.js:687` + `js/kapitoly/3-rsa.js` (kap. 3, krok 1) | Přes upravený kód postupu šlo **vložit HTML do stránky** (uložené časy se vypisovaly bez ošetření) nebo natrvalo rozbít krok (chyba při obnovení odpovědí). Stačilo by poslat spolužákovi odkaz. | `sanitize` propustí jen čísla, krátké texty bez znaků HTML a mělké seznamy. Časy se převádějí na čísla. Když obnovení uložených odpovědí selže, krok je zahodí a vykreslí se znovu. |
| **S** | `js/app.js:817` | Obrazovka „kapitola splněna“ šla otevřít přes adresu (`#hotovo-caesar`) i bez splnění. | Zobrazí se jen u splněné kapitoly. |
| **S** | kap. 3, krok 4, část 1 | Odpověď `1 × 119` vrátila nesmysl „1 × 119 není 119“. | Hlášení „Součin sedí, ale hledáme dvě prvočísla. Jednička prvočíslo není.“ |
| **S** | kap. 3, krok 4, část 3 (`3-rsa.js:269`) | Soukromý klíč d se hledal jen zkoušením čísel po jednom. U některých zadání je d = 55, 59 nebo 77, což je na desítky pokusů. | Přidán tip: součin e · d musí být o 1 větší než násobek φ (vypíšou se první čtyři možnosti). Je to stejný postup, jaký žák viděl u Báry. Doplněno i do `docs/pro-ucitele.md`. |
| **N** | kap. 3, krok 4, část 3 | Žák zadal platné d + φ (např. 131), hra odpověděla „d = 35“ bez vysvětlení. | Doplněna věta, že jeho d funguje a dál se počítá s nejmenším. |
| **N** | kap. 3, krok 1 | Text „čím větší čísla, tím víc ten rozdíl roste“ se ukázal, i když žák rozložil číslo rychleji, než násobil. | Text se podle časů liší. |
| **N** | `js/app.js` (odpočet) | Po vypršení času a dokončení hra napsala např. „Specter nestihl data zveřejnit“, i když předtím tvrdila opak. | Po limitu: „Hotovo! Čas sice vypršel, ale úkol máš splněný.“ |
| **N** | `js/app.js` (výběr strany, smazání postupu) | Barva „padajícího kódu“ podle strany se změnila až po dalším kroku. Po smazání postupu se příchozí zprávy už nevypisovaly postupně. | Obě místa volají `route()`, paměť zobrazených zpráv se maže. |
| **N** | `js/app.js` (příchozí zpráva) | Při vypisování probleskovaly kusy znaků `&gt;`. | Znakové entity se vkládají celé. |

### 2.2 Texty a typografie

| Záv. | Místo | Chyba | Oprava |
|---|---|---|---|
| **S** | celá hra (`js/app.js:91`) | Chyběly nezlomitelné mezery: jednopísmenné předložky a spojky na konci řádku, `70 %`, `215 bodů`, `−3 ⭐`, data (`2. 12. 2026`), `§ 230`, `2 400`. | Jedna funkce `typo()` je doplňuje do všeho, co se na stránce objeví (včetně hlášení a nápověd). Texty ve zdroji zůstaly čitelné. |
| **S** | kap. 5, krok 2 | „V úvahu připadají **5 dvojice**“ (špatný tvar u 5 a 6). | „připadají 3/4 dvojice“, „připadá 5/6 dvojic“. |
| **N** | kap. 2 (shrnutí, krok 1) | „s kým **jsi se** nikdy nesetkal(a)“ | „s kým **ses**“ |
| **N** | kap. 3, krok 2 | „Kolik **zbyde**“ vedle „zbude“ jinde. | Sjednoceno na „zbude“. |
| **N** | kap. 5 | „Našel/našla jsi je“ a „abys našel(a)“ (tvar „našela“ neexistuje). | „Máš je:“ a „abys mohl(a) hledat“. |
| **N** | kap. 6, krok 2 | Tlačítko „Tajné krátce / vůbec“ bylo nejasné. | „Krátce, nebo vůbec ne“ (upraveno i v `docs/pro-ucitele.md`). |
| **N** | odpočet | Mezera před tečkou: „za 0:00 .“ | Opraveno, nově „Tvůj čas: 0:00.“ (bez „Zvládl(a)“). |
| **N** | kap. 3 | Mocnina ²⁷ se v neproporcionálním písmu rozpadala („8² ⁷“). | Horní index přes `<sup>`. |

### 2.3 Věcná správnost (podle `CONTEXT.md`)

| Záv. | Místo | Problém | Oprava |
|---|---|---|---|
| **S** | kap. 4, závěr (`4-kvantum-ai.js:31`) | „RSA a eliptickým křivkám hrozí … nově i objevy umělé inteligence“ podávalo jako fakt něco, co potvrzené není. | „Objevy AI se týkají části dnešních šifer, ale kterých přesně, se zatím neví.“ |
| **N** | kap. 4 (shrnutí), kap. 6, krok 5 | „V prosinci 2026 objevila AI…“. Kdy k objevům došlo, firmy nezveřejnily, oznámeno to bylo na přelomu listopadu a prosince. | „na konci roku 2026“, „vyšlo najevo, že AI objevila“. |
| **N** | kap. 6, test, otázka 1 | „Zbytek systémů má být hotový do roku 2035.“ EU říká „co nejvíce ostatních systémů“. | Upraveno. |
| **N** | kap. 6, krok 5 | „Firmy ji teď používají k tomu, aby slabiny našly a opravily…“ v podkladech není (a slabinu v matematice opravit nejde). | „Firmy … je nahlásily vládě USA a podpořily rychlý přechod na nové šifry.“ |
| **N** | kap. 6, krok 5 | „K 6. 12. 2026 jsme reakci NÚKIB nenašli“ (rešerše je ze 3. 12.). | „při přípravě hry (stav k 6. 12. 2026) nenašli“. |

Ostatní údaje sedí: příklad RSA (n = 55, e = 3, d = 27), 617 číslic u RSA-2048, 256 vs. 3072 bitů, počet klíčů AES-128, časová osa, 70 % provozu Cloudflare, SIKE 2022, velikost podpisů, termíny EU, kroky BSI, § 230. Spekulace o eliptických křivkách je na obou místech označená jako nepotvrzená.

### 2.4 Design a přístupnost

| Záv. | Místo | Problém | Oprava |
|---|---|---|---|
| **V** | kap. 1 na mobilu (`.alphabet`) | Tabulka abecedy se na telefon nevešla: bylo vidět jen A–O a nic nenaznačovalo, že jde posunout. Žák šifrující „SIFRA“ písmeno S neviděl. | Na úzkém displeji se vejde všech 26 písmen (i na 320 px). |
| **S** | celá hra | Fokus z klávesnice u tlačítek a karet závisel na prohlížeči. | Jednotný zelený rámeček `:focus-visible`. |
| **S** | řazení kroků (kap. 2, 6) | Po výběru karty klávesnicí se fokus ztratil a muselo se tabulátorem od začátku. | Fokus přejde na další kartu. |
| **N** | hlavní tlačítko | Bílý text na světlejším konci přechodu měl kontrast 4,3 : 1. | Tmavší odstín, 5,3 : 1. |
| **N** | zástupný text v políčkách | Kontrast asi 4,1 : 1. | Barva tlumeného textu. |
| **N** | „stroj“ RSA na mobilu | Prázdné místo v rámečcích. | Opraveno. |
| **N** | hláška dole (toast) na 320 px | Víceřádková hláška měla tvar kapky. | Menší zaoblení, zarovnání na střed. |
| **N** | textová tlačítka (nápověda, smazat postup, zpět na mapu) | Výška pod 44 px. | Min. výška 44 px. |
| **N** | kap. 3, posun na část 4 | Plynulé rolování nerespektovalo omezení animací. | Respektuje. |

Číslo verze zvýšeno na 5 (`index.html`, `VERSION`). Po opravách jsem znovu pustil všech 6 průchodů a doplňkové testy.

## 3. Co jsem neopravil: k rozhodnutí autora

| Záv. | Místo | Nález | Doporučení |
|---|---|---|---|
| **S** | oslovení v celé hře (`u.name()`) | Jméno se vkládá v 1. pádě: „Hezky, Žofie.“ vyjde, ale „Jan, potřebujeme tvoji pomoc!“ nebo „Jsi uvnitř, Petr!“ zní nepřirozeně. | Buď přidat jednoduché skloňování do 5. pádu (pravidla pro běžná česká jména, jinak nechat 1. pád), nebo věty přepsat tak, aby jméno stálo zvlášť („Jan: potřebujeme…“). |
| **S** | úvodní obrazovka | Hra vyžaduje „jméno a příjmení“. Zůstává sice jen v prohlížeči, ale na sdílených školních počítačích tam zůstane do smazání postupu. | Stačilo by křestní jméno, příjmení doplnit až na diplomu. Nebo na konci nabídnout smazání. |
| **S** | ikona 🕶️ (strana útočníka, ukazatel souboje) | Tmavé brýle na tmavém pozadí skoro nejsou vidět. | Jiný znak (např. 💀, 🥷, ⚡) nebo světlý podklad pod ikonou. |
| **S** | kap. 5, mřížka na 320 px | Políčka mají asi 20 px, na iPhonu 13 asi 27 px (doporučené minimum je 24 px, pohodlné 44 px). | Na běžných telefonech stačí. Pro velmi malé displeje by pomohla mřížka přes celou šířku. |
| **N** | příběh kap. 1 (obránce) | Hacker, který nasazuje ransomware, píše vzkazy Caesarovou šifrou. Žák si může říct, proč. | Jedna věta navíc: Specter se vysmívá a schválně nechává „dětskou“ šifru. |
| **N** | kap. 3, hesla (`3-rsa.js:8`) | Slova s písmenem A (VLAK, ZAMEK, KOTVA, SOVA, DRAK) se nikdy nevyberou, protože A = 1 se v RSA zašifruje na 1. Hesel je tak jen 7. | Seznam pročistit, nebo doplnit slova bez A. „ORLI“ je navíc jako heslo divné. |
| **N** | kap. 4, osa, červenec 2026 | HAWK je podpisové schéma, hra mu říká „šifra“ (stejně jako ML-DSA). | Pro žáky přijatelné zjednodušení. Případně „experimentální postkvantový podpis“. |
| **N** | kap. 4, kvíz, otázka 6 | Důvod utajení („aby je nezneužili útočníci“) je rozumný výklad, ale v podkladech výslovně není. Je tam jen, že firmy omezily přístup a metody nezveřejňují. | Nechat, nebo zmírnit na „Firmy podrobnosti nezveřejnily.“ |
| **N** | kap. 4, kvíz pravda/fáma | Po špatné volbě se ukáže „❌ Pravda. NSA to oznámila…“. Křížek vedle slova „Pravda“ může zmást. | U špatné volby začít „Je to naopak:“. |
| **N** | kap. 5, krok 4 | „F12 → Security“: novější Chrome může záložku jmenovat jinak. Nemohl jsem ověřit. | Před hodinou vyzkoušet na školním počítači. |
| **N** | diplom, kap. 6 | „absolvoval/a“, „ty sám/sama“; jinde „(a)“. | Sjednotit, nebo přepsat neutrálně („má za sebou výcvik“, „přímo ty“). |
| **N** | kap. 6, test | § 230: žáci do 15 let nejsou trestně odpovědní, čin je ale protiprávní i tak. | Pro učitele poznámka do `docs/pro-ucitele.md`, do hry bych to nedával. |
| **N** | nadpis na úvodu, pozadí | Blikající podtržítko a „padající kód“ běží trvale. Při omezení animací v systému se vypnou, tlačítko ve hře ale chybí (WCAG 2.2.2). | Malý přepínač „vypnout animace“ v patičce. |
| **N** | zamčené kapitoly | Text má kvůli 50% průhlednosti kontrast asi 2,5 : 1. U neaktivních prvků to norma dovoluje. | Případně průhlednost 0,65. |
| **N** | tisk diplomu | Po kliknutí na tisk se vždy ukáže hláška „Když se tisk neotevře…“, i když se otevřel. | Hlášku vypustit, nebo ji dát jako stálou poznámku pod tlačítko. |
| **N** | kap. 1, „2000 let“ | Čtyřmístné číslo bez mezery je správně, jen jinde je „2 400“. | Ponechat. |

## 4. Co ověřit nešlo

- Skutečné telefony a Safari: testoval jsem Chromium s parametry iPhonu 13. Kód používá `BigInt` a `CompressionStream` (Safari 16.4+); na starších zařízeních se kód postupu vytvoří nekomprimovaný, což je ošetřené, ale nevyzkoušené.
- Skutečný tisk na papír (jen PDF z prohlížeče).
- Čtečka obrazovky: zkontroloval jsem `aria` atributy a pořadí fokusu, s hlasovým výstupem jsem hru neprocházel.
- Zveřejněná verze 4 na GitHub Pages: testoval jsem místní kopii stejného kódu.
