# Šifrovací akademie: podklady pro učitele

Výuková hra do informatiky pro 8. a 9. třídu ZŠ. Běží v prohlížeči na počítači i na mobilu a nic se neinstaluje.

## Spuštění

- Otevři `index.html` v prohlížeči (stačí dvojklik, internet není potřeba), nebo hru nahraj na libovolný web (např. GitHub Pages).
- **Režim pro učitele:** přidej k adrese `?ucitel` (např. `index.html?ucitel`). Všechny kapitoly budou odemčené, takže můžeš ukazovat libovolnou část.
- Postup a body se ukládají v prohlížeči žáka (localStorage, ne cookies). Každé zařízení a každý prohlížeč má svůj postup. Na sdíleném počítači je možné postup smazat tlačítkem „Smazat můj postup“ dole na mapě.
- **Pokračování na jiném zařízení:** na mapě je tlačítko „📲 Pokračovat na jiném zařízení“. Hra ukáže QR kód a textový kód postupu. QR kód stačí naskenovat telefonem, hra se otevře a nabídne načtení postupu. Kód jde také zkopírovat a vložit na jiném zařízení. Kód obsahuje body, splněné kapitoly a odpovědi, ne jméno žáka. Body v kódu hra ověří (nejde si jimi přidat víc, než daný úkol dává).
- QR kód funguje, jen když je hra zveřejněná na webu (např. GitHub Pages). U hry otevřené ze souboru hra místo QR kódu ukáže upozornění a zbude textový kód.

## Délka a struktura

Celkem zhruba 2 vyučovací hodiny. Kapitoly 1–3 se dají stihnout v první hodině, kapitoly 4–6 ve druhé.

| Kapitola | Učí se | Prolamuje / řeší | Čas |
|---|---|---|---|
| 1. Caesarova šifra | posun písmen, klíč | rozšifrování s neznámým klíčem (hrubá síla) | 10–15 min |
| 2. Zámek pro každého | veřejný a soukromý klíč (analogie visacího zámku) | pořadí kroků, kvíz | 10 min |
| 3. RSA | prvočísla, modulo, výroba klíčů RSA | „útok na školní server“: rozklad n, výpočet d, rozšifrování | 25 min |
| 4. Kvantová hrozba a AI | kvantový počítač, „ulož teď, rozšifruj později“, události 2026 | „Pravda, nebo fáma?“, co přežije | 15 min |
| 5. Rovnice se šumem | princip postkvantové šifry ML-KEM | hledání řešení se šumem | 15 min |
| 6. Mise: zabezpeč školu | kde škola používá šifry, priority, plán přechodu | třídění dat, plán, závěrečný test | 15 min |

Každý úkol dává body (celkem 215). Nápověda stojí 3 body (úkol ale dá vždy aspoň polovinu bodů). Na konci si žák vytiskne nebo uloží diplom do PDF.

## Řešení úkolů

**Kapitola 1**
- Zašifruj SKOLA klíčem 3 → `VNROD`
- Rozšifruj `WVED Z TEVOY` (klíč 4) → `SRAZ V PARKU`
- Neznámý klíč → `11`, zpráva „ZITRA VE DVE U ROZBITE LAVICKY“

**Kapitola 2**
- Pořadí: zámek Adamovi → Adam zamkne → pošle → Bára odemkne
- Kvíz: veřejný klíč; ne, je potřeba soukromý klíč; zámeček u HTTPS

**Kapitola 3**
- 13 × 17 = `221`; 323 = `17 × 19`
- 23 mod 6 = `5`; 100 mod 7 = `2`
- RSA (n = 55, e = 3, d = 27): 4³ = `64`, 64 mod 55 = `9` (zašifrovaná zpráva), 9²⁷ mod 55 = `4` (rozšifrování na kalkulačce)
- Specterova zpráva: n = 91 = `7 × 13`, φ = `72`, d = `29`, zpráva `76 · 51 · 63 · 44` → 20, 25, 7, 18 → **`TYGR`**

**Kapitola 4**
- Pravda: výzva NSA k urychlení; firmy tají podrobnosti kvůli útočníkům
- Nepravda / nepotvrzeno: „AI prolomila RSA“; slabiny se týkají ML-KEM; zveřejněný seznam šifer; „AI prolomila Kyber“ (2023)
- Ohrožené: RSA, eliptické křivky, Caesar. Odolné: AES-256, ML-KEM, SHA-256

**Kapitola 5**
- Bez šumu: x + y = 11, 2x + y = 15 → `x = 4, y = 7`
- Se šumem (x + y ≈ 12, 2x + y ≈ 14): `(2, 9), (3, 8), (3, 9), (4, 7)`

**Kapitola 6**
- Tajné roky: zdravotní údaje, známky, údaje zaměstnanců. Tajné krátce / vůbec: jídelníček, výsledky přijímaček před zveřejněním, rozvrh
- Plán: inventura → posouzení rizik → priority → výměna
- Test: 2030; aktualizace; ověřit u oficiálních zdrojů; hybrid jako pojistka

## Věcná správnost

Obsah kapitol 4–6 vychází ze shrnutí v [`CONTEXT.md`](../CONTEXT.md) (stav k **6. 12. 2026**). Pro žáky je zjednodušený.

- **Potvrzeno:** výzva NSA (2. 12. 2026) k urychlení přechodu, hodnocení NSA/CISA/ONCD „není bezprostřední a plošná hrozba“, stanovisko BSI, společné prohlášení OpenAI a Anthropicu (slabiny v matematice části dnešní kryptografie, netýkají se standardů NIST PQC), mřížkové práce Anthropicu z 30. 11. 2026 (skutečné ML-KEM neohrožují).
- **Nepotvrzeno a ve hře tak označeno:** že jde o eliptické křivky (P-256, X25519, Ed25519). Fámy o „prolomení RSA“ jsou ve hře uvedené jako nepotvrzené.
- **Neznámé:** které algoritmy přesně a jak moc jsou zasažené.
- Pokud se po 6. 12. 2026 objeví nové informace, uprav časovou osu a kvíz v `js/kapitoly/4-kvantum-ai.js`.

## Náměty do diskuse

- Proč firmy nezveřejnily, jak slabiny našly? Je to správně? (Shafi Goldwasserová namítá, že brzdění výzkumu nezabrání protivníkům v podobných objevech.)
- Která data o tobě musí zůstat tajná ještě za 20 let?
- Kde ve škole nebo doma vidíš zámeček 🔒? Zkuste v prohlížeči (F12 → Security) najít `X25519MLKEM768`.
