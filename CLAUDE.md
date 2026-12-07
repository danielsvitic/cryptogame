# Projekt: postkvantová kryptografie a AI

Podklady z předchozího rozhovoru na claude.ai (stav k 6. 12. 2026) jsou v `CONTEXT.md`. Přečti si ho před prací na projektu.

- Jazyk: čeština.
- Kontext: škola (výuka a školní IT).
- Nepotvrzené informace (kap. 5.7 v CONTEXT.md) vždy označuj jako nepotvrzené.
- Fakta po 6. 12. 2026 v podkladech nejsou, ověřuj je zvlášť.

## Hra „Šifrovací akademie“

- Cílovka: žáci 8. a 9. třídy ZŠ, informatika. Text pište jednoduše a genderově neutrálně, kde to jde.
- Čistý HTML/CSS/JS bez knihoven a bez sestavování. Skripty jsou klasické `<script>` (ne ES moduly), aby hra fungovala i otevřená přes `file://`.
- Kapitola = `Akademie.register({...})` v `js/kapitoly/N-nazev.js`. Komponenty (answer, pair, quiz, sort, order, slides, modCalc, alphabet) jsou v `Akademie.u` v `js/app.js`.
- Odpovědi se pamatují: každá komponenta si v kroku vezme `u.memo()` (pořadové číslo podle pořadí vytvoření) a při návratu na krok se obnoví. Vlastní interaktivní prvky musí `u.memo()` použít taky.
- Přenos postupu (`#prenos`, odkaz `#postup-KÓD`): krátký kód 8 znaků v Crockford base32 (`shortCode`/`readShort` v `js/app.js`). Nese semínko (17 bitů), stranu, počet splněných kapitol, počet splněných bodovaných kroků v další kapitole, ztracené body a nápovědy v rozdělaném kroku, plus 6bitový kontrolní součet. Spoléhá na to, že se hra hraje popořadě a kapitola má nejvýš 7 bodovaných kroků. Odpovědi ani jméno nepřenáší. Starší dlouhé kódy (JSON, deflate-raw, base64url) se pořád načítají přes `sanitize`. QR kódy kreslí vlastní `js/qr.js`; po změně ho ověřte čtečkou (např. zxing-cpp).
- Každý hráč má vlastní zadání: `state.seed` (přenáší se v kódu postupu), `u.rng('název')` dává pro hráče stálou náhodu. Kapitoly 1, 3 a 5 mají funkci `P()`, která z ní vyrobí zadání. Kroky mají `hints` jako funkci a `solution()`, které se ukáže v režimu `?ucitel`.
- Dvě strany (`state.role`: `obrance` / `utocnik`, výběr na `#role`, přenáší se v kódu postupu jako `o`). Úkoly a body jsou stejné, liší se jen texty: `title`, `summary`, `outro` a název kroku mohou být funkce, v kapitole se ptejte `u.role()`. Pořadí komponent (`u.memo()`) musí být pro obě strany stejné.
- Jméno žáka: `state.name` (křestní jméno, ptá se na něj úvodní obrazovka `#role`, nepřenáší se v kódu postupu; příjmení se doplňuje až na diplomu a neukládá se), oslovení přes `u.name()` (křestní jméno v 5. pádě, už ošetřené pro HTML).
- Animace: místo přímého dotazu na `prefers-reduced-motion` používejte `u.calm()` (zahrnuje i vypnutí odkazem v patičce mapy).
- Příběh kapitoly: `briefing: {obrance: fn(jmeno), utocnik: fn(jmeno)}` vrací `{from, text}` (zpráva nad prvním krokem), `debrief: {obrance, utocnik}` je nadpis po splnění. Krok může mít `timer: {obrance: {sec, label, expired, won}, utocnik: {...}}` – odpočet bez ztráty bodů.
- Každá kapitola: nejdřív se učí (learn), pak prolamuje (task/break/quiz).
- Po změně souborů zvyšte číslo verze: `?v=` u všech odkazů v `index.html` a `VERSION` v `js/app.js` (jinak prohlížeče mohou načítat staré soubory z mezipaměti).
- Po změně hru projděte v Playwrightu na počítači i na mobilu a hlídejte chyby v konzoli. Řešení úkolů jsou v `docs/pro-ucitele.md`, při změně je aktualizujte.
