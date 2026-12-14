# Šifrovací akademie: podklady pro učitele

Výuková hra do informatiky pro 8. a 9. třídu ZŠ. Běží v prohlížeči na počítači i na mobilu a nic se neinstaluje.

## Spuštění

- Otevři `index.html` v prohlížeči (stačí dvojklik, internet není potřeba), nebo hru nahraj na libovolný web (např. GitHub Pages).
- **Režim pro učitele:** přidej k adrese `?ucitel` (např. `index.html?ucitel`). Všechny kapitoly budou odemčené, takže můžeš ukazovat libovolnou část.
- Postup a body se ukládají v prohlížeči žáka (localStorage, ne cookies). Každé zařízení a každý prohlížeč má svůj postup. Na sdíleném počítači je možné postup smazat ikonou 🗑️ v horní liště (hra se zeptá, jestli opravdu).
- **Horní lišta:** na každé obrazovce jsou ikony 📲 (pokračovat na jiném zařízení), ✨ (vypnout a zapnout animace) a 🗑️ (smazat postup) a vedle nich body.
- **Pokračování na jiném zařízení:** po kliknutí na 📲 hra ukáže QR kód a kód postupu. QR kód stačí naskenovat telefonem, hra se otevře a nabídne načtení postupu. Kód je dlouhý, proto se nepřepisuje, ale kopíruje (např. e-mailem nebo do Teams). Na druhém zařízení žák klikne na 📲 (na úvodní obrazovce je i odkaz „Zadej kód postupu“) a kód vloží. Kód přenese body, splněné kapitoly, odpovědi, stranu a zadání, ne jméno žáka: na novém zařízení se hra na jméno zeptá a tlačítkem „▶ Pokračovat, kde jsem skončil(a)“ vrátí žáka k prvnímu nesplněnému úkolu. Body v kódu hra ověří (nejde si jimi přidat víc, než daný úkol dává).
- QR kód funguje, jen když je hra zveřejněná na webu (např. GitHub Pages). U hry otevřené ze souboru hra místo QR kódu ukáže upozornění a zbude textový kód.

## Jméno a příběh

- Na úvodní obrazovce žák napíše křestní jméno a vybere stranu. Hra ho pak oslovuje (běžná česká jména skloňuje do 5. pádu, ostatní nechává beze změny) a jméno předvyplní na diplom. Příjmení žák doplní až na diplomu a nikam se neukládá. Křestní jméno zůstává jen v prohlížeči žáka a do kódu postupu se nepřenáší, takže na jiném zařízení se hra na jméno zeptá znovu.
- Animace (padající kód v pozadí, vypisování zpráv) jdou vypnout ikonou ✨ v horní liště. Vypnou se i samy, když je v systému zapnuté omezení pohybu.
- Každá kapitola začíná **příchozí zprávou**, která se vypisuje jako v terminálu. Obránci dostávají zprávy od ředitelky a výsměšné vzkazy od Spectera. Útočníci dostávají zachycené e-maily a varování, že je správce sítě začíná hledat. Kliknutím se zpráva vypíše celá hned.
- Nahoře je **ukazatel souboje** („Škola v bezpečí“, nebo „Průnik do školy“). Za každou splněnou kapitolu přibude 1/6.
- Tři úkoly na prolomení mají **odpočet**: Caesar (2 min), útok na školní server (10 min) a rovnice se šumem (3 min). Když čas vyprší, příběh přitvrdí, ale body se neztrácejí a úkol jde dokončit. Kdo to stihne, uvidí svůj čas.

## Dvě strany: obránci a útočníci

Na začátku si žák vybere stranu. Část třídy tak může hrát za obránce a část za útočníky (můžete to i rozdělit sami, třeba podle lavic).

- **🛡️ Obránce:** útočník s přezdívkou Specter napadl školní server ransomwarem. Žák prolomí Specterovu šifru, škola dostane data zpátky a v poslední kapitole připraví školu na přechod na nové šifry.
- **🕶️ Útočník:** žák se snaží prolomit zabezpečení školy. Prolomí heslo správce sítě ke školnímu serveru (správce zvolil příliš malý klíč RSA) a v poslední kapitole hledá, kde je škola nejzranitelnější a jak se bude bránit.

Šifry, úkoly, body i řešení jsou pro obě strany stejné, liší se jen příběh (úvod, kapitola 3, konec kapitoly 5, kapitola 6 a diplom). Obě strany v závěrečném testu dostanou otázku, že vniknout do cizího systému bez svolení je trestný čin (§ 230 trestního zákoníku). U útočníků to připomíná i poznámka v kapitole 3. Stranu jde kdykoli změnit odkazem „Změnit“ na mapě, body zůstanou. Strana se přenáší i v kódu postupu.

Námět: po hře dejte dohromady útočníka a obránce a ať si řeknou, kde by útočník zaútočil a jak by ho obránce zastavil.

## Délka a struktura

Celkem zhruba 2 vyučovací hodiny. Kapitoly 1–3 se dají stihnout v první hodině, kapitoly 4–6 ve druhé.

| Kapitola | Učí se | Prolamuje / řeší | Čas |
|---|---|---|---|
| 1. Caesarova šifra | posun písmen, klíč | rozšifrování s neznámým klíčem (hrubá síla) | 10–15 min |
| 2. Zámek pro každého | veřejný a soukromý klíč (analogie visacího zámku) | pořadí kroků, kvíz | 10 min |
| 3. RSA | prvočísla, modulo, výroba klíčů RSA | „útok na školní server“: rozklad n, výpočet d, rozšifrování | 25 min |
| 4. Kvantová hrozba a AI | kvantový počítač, „ulož teď, rozšifruj později“, události 2026 | „Pravda, nebo fáma?“, co přežije | 15 min |
| 5. Rovnice se šumem | princip postkvantové šifry ML-KEM | hledání řešení se šumem | 15 min |
| 6. Mise: zabezpeč školu (útočníci: najdi slabá místa školy) | kde škola používá šifry, priority, plán přechodu | třídění dat, plán, závěrečný test | 15 min |

Každý úkol dává body (celkem 215). Nápověda stojí 3 body (úkol ale dá vždy aspoň polovinu bodů). Zobrazené nápovědy si hra pamatuje, takže obnovení stránky body za nápovědu nevrátí. Na konci si žák vytiskne nebo uloží diplom do PDF.

## Každý žák má jiné zadání

Aby žáci nemohli opisovat, dostane každý vlastní zprávy, čísla a klíče. Zadání se vygeneruje při prvním spuštění hry a zůstává stejné, když se žák vrací ke krokům nebo přenese postup na jiné zařízení. Po smazání postupu (🗑️) dostane žák nové zadání.

Liší se:
- **Kapitola 1:** slovo a klíč k zašifrování, zpráva a klíč k rozšifrování, zpráva s neznámým klíčem.
- **Kapitola 3:** čísla na násobení a rozklad, příklady modulo, číslo, které žák šifruje RSA (klíče n = 55, e = 3, d = 27 zůstávají), Specterovy klíče (n, e, d) i heslo.
- **Kapitola 5:** tajná čísla x, y a rovnice.

Kapitoly 2, 4 a 6 mají pro všechny stejný obsah, liší se jen pořadí odpovědí v kvízech.

**Řešení konkrétního žáka:** otevři hru na jeho zařízení s `?ucitel` na konci adresy. U každého úkolu se pak zobrazí zelený rámeček **„Řešení“**, platný pro zadání toho žáka. Žák bez `?ucitel` řešení nevidí.

## Řešení úkolů

**Kapitola 1:** podle zadání žáka (viz režim pro učitele). Princip: posun každého písmene o klíč, při rozšifrování opačně. Neznámý klíč se najde zkoušením (útok hrubou silou).

**Kapitola 2**
- Pořadí: zámek Adamovi → Adam zamkne → pošle → Bára odemkne
- Kvíz: veřejný klíč; ne, je potřeba soukromý klíč; zámeček u HTTPS

**Kapitola 3:** podle zadání žáka (viz režim pro učitele). Ukázkový průchod pro jedno možné zadání:
- 13 × 17 = `221`; 323 = `17 × 19`
- 23 mod 6 = `5`; 100 mod 7 = `2`
- RSA (n = 55, e = 3, d = 27): 4³ = `64`, 64 mod 55 = `9` (zašifrovaná zpráva), 9²⁷ mod 55 = `4` (rozšifrování na kalkulačce)
- Specterova zpráva (u útočníků zpráva správce sítě): n = 91 = `7 × 13`, φ = `72`, d = `29` (rychlá cesta: 5 · d musí být o 1 větší než násobek 72, tedy 73, 145, 217…; 145 : 5 = 29), zpráva `76 · 51 · 63 · 44` → 20, 25, 7, 18 → **`TYGR`**

**Kapitola 4**
- Pravda: výzva NSA k urychlení; firmy nezveřejnily, jak slabiny našly, ani další podrobnosti
- Nepravda / nepotvrzeno: „AI prolomila RSA“; slabiny se týkají ML-KEM; zveřejněný seznam šifer; „AI prolomila Kyber“ (2023)
- Ohrožené: RSA, eliptické křivky, Caesar. Odolné: AES-256, ML-KEM, SHA-256

**Kapitola 5:** podle zadání žáka (viz režim pro učitele). Ukázka: bez šumu x + y = 11, 2x + y = 15 → `x = 4, y = 7`; se šumem (x + y ≈ 12, 2x + y ≈ 14) připadají v úvahu `(2, 9), (3, 8), (3, 9), (4, 7)`. Hra vždy volí rovnice tak, aby se šumem vyšly 3 až 6 možnosti.

**Kapitola 6**
- Tajné roky (útočníci: cenné i za roky): zdravotní údaje, známky, údaje zaměstnanců. Krátce, nebo vůbec ne (útočníci: brzy bezcenné): jídelníček, výsledky přijímaček před zveřejněním, rozvrh
- Plán: inventura → posouzení rizik → priority → výměna
- Test: 2030; aktualizace; ověřit u oficiálních zdrojů; hybrid jako pojistka; přihlásit se do cizího účtu bez svolení je trestný čin

## Věcná správnost

Obsah kapitol 4–6 vychází ze shrnutí v [`CONTEXT.md`](../CONTEXT.md) (stav k **6. 12. 2026**). Pro žáky je zjednodušený.

- **Potvrzeno:** výzva NSA (2. 12. 2026) k urychlení přechodu, hodnocení NSA/CISA/ONCD „není bezprostřední a plošná hrozba“, stanovisko BSI, společné prohlášení OpenAI a Anthropicu (slabiny v matematice části dnešní kryptografie, netýkají se standardů NIST PQC), mřížkové práce Anthropicu z 30. 11. 2026 (skutečné ML-KEM neohrožují).
- **Nepotvrzeno a ve hře tak označeno:** že jde o eliptické křivky (P-256, X25519, Ed25519). Fámy o „prolomení RSA“ jsou ve hře uvedené jako nepotvrzené.
- **Neznámé:** které algoritmy přesně a jak moc jsou zasažené.
- Pokud se po 6. 12. 2026 objeví nové informace, uprav časovou osu a kvíz v `js/kapitoly/4-kvantum-ai.js`.

## Náměty do diskuse

- Proč firmy nezveřejnily, jak slabiny našly? Je to správně? (Shafi Goldwasserová namítá, že brzdění výzkumu nezabrání protivníkům v podobných objevech.)
- Která data o tobě musí zůstat tajná ještě za 20 let?
- Kde ve škole nebo doma vidíš zámeček 🔒? Zkuste v prohlížeči (F12 → Security, v novějším Chromu Privacy and security) najít `X25519MLKEM768`. Název záložky se mezi verzemi mění, vyzkoušejte si to před hodinou na školním počítači.

## Poznámka k § 230

Hra říká, že přihlásit se do cizího účtu bez svolení je trestný čin (§ 230 trestního zákoníku). Žáci mladší 15 let trestně odpovědní nejsou, čin je ale protiprávní i u nich (řeší ho škola, rodiče, případně OSPOD a soud pro mládež). Pokud se na to žáci zeptají, stojí za to říct obojí.

## Vánoční mise „Tajný Ježíšek v ohrožení“ (bonus)

Samostatná úniková hra pro týmy na jednu vyučovací hodinu (40 minut). Nepotřebuje splněnou akademii, jméno ani stranu z akademie a nemění body ani diplom. V prosinci a do 6. ledna se na úvodní stránce ukáže odkaz 🎄 (v režimu `?ucitel` vždy). Přímá adresa: `…/index.html#vanoce`.

**Jak ji pustit ve třídě**

1. Na svém počítači (ideálně na projektoru) otevřete `…/index.html#vanoce-prehled`. Dostanete **kód hry** (6 znaků) a QR kód.
2. Týmů může být kolik chcete, každý na svém zařízení. Tým otevře `#vanoce` (nebo načte QR, který kód rovnou vyplní), zadá kód, vymyšlený název týmu (bez jmen žáků) a vybere stranu: obránci, nebo útočníci. Úkoly jsou pro obě strany stejné, liší se jen příběh.
3. V přehledu vidíte u každého týmu otevřené zámky, čas (včetně minut navíc za nápovědy), počet nápověd a kdy tým naposledy poslal hlášení. Pořadí: hotové týmy podle času, pak podle počtu zámků.
4. Na další hodinu stiskněte „Nový kód“. Týmy se starým kódem se pak v přehledu neukazují.

**Jak funguje přehled.** Hra nemá vlastní server. Hlášení týmů jdou přes veřejnou bezplatnou službu **ntfy.sh**. Každé hlášení obsahuje název týmu, stranu, číslo zámku, čas a počet nápověd. Kdo zná kód hry, může hlášení číst, a v teorii i podvrhnout. Proto do názvu týmu nepatří jména žáků.

Omezení zatím nemám ověřená:
- Školní síť nebo filtr může ntfy.sh blokovat. Vyzkoušejte to předem: otevřete přehled a na jiném zařízení začněte hru s kódem.
- Služba omezuje počet požadavků z jedné IP adresy. Přesný denní limit pro anonymní použití jsem nenašel. Hra posílá jen málo zpráv: při startu, po zámku, při nápovědě a na konci, tedy asi 7–10 na tým.

Když hlášení neprojde, hra funguje dál a odeslání sama zkouší znovu. V horní liště týmu se pak místo kódu ukáže „📡 ⚠️ neodesláno“.

**Zámky a řešení.** Každý tým má vlastní zadání. Řešení konkrétního týmu uvidíte, když na jeho zařízení otevřete stejnou hru s `?ucitel` v adrese (pod každým zámkem se ukáže „Řešení“).

| Zámek | Co se učí | Úkol |
|---|---|---|
| 1 Blikající stromeček | Morseovka: kódování ≠ šifrování | Hvězda blikne slovo (SNIH, DAREK, HVEZDA…), přepsat podle tabulky |
| 2 Rozházený seznam dárků | Záměna písmen, frekvenční analýza, „známý začátek“ (crib) | Text začíná TAJNY JEZISEK. Dešifrovat a napsat, co dostane jmenovaná osoba (stačí klíčové slovo, např. „ponožky“) |
| 3 Podvržený dopis | Otisk (hash): malá změna = jiný otisk | Spočítat otisky 4 dopisů a najít ten, kde nesedí. Druhá otázka: otisk umí spočítat kdokoli, proto je potřeba podpis |
| 4 Pravý rozkaz | Digitální podpis (RSA pozpátku) | Pro každý rozkaz ověřit, zda podpis^e mod n = otisk. Pravý je právě jeden. Poznámka: malý klíč by šel rozložit, proto skutečné podpisy mají velké klíče (a nově postkvantové ML-DSA) |
| 5 Trezor | Shrnutí | Roztřídit: Morseovka = kód, seznam = šifra, číslo dopisu = otisk, ověření rozkazu = podpis. Pak zadat 4 číslice ze zámků 1–4 |

Nápověda přidá minutu k času týmu. Nápovědy po vyřešení zámku jsou zdarma. U zámků 3–5 (výběr odpovědi, třídění a kód trezoru) přidá každá špatná odpověď 30 sekund, aby se nevyplatilo zkoušet možnosti naslepo. Tým na to upozorní červený rámeček u zámku. V přehledu je počet špatných odpovědí ve sloupci ❌. Na konci si tým může vytisknout vánoční certifikát s názvem týmu a časem.
