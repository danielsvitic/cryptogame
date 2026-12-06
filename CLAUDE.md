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
- Přenos postupu (`#prenos`, odkaz `#postup-KÓD`): JSON s body, kapitolami a odpověďmi (bez jména), komprimovaný (deflate-raw) a v base64url. Při načtení se ověřuje (`sanitize`). QR kódy kreslí vlastní `js/qr.js`; po změně ho ověřte čtečkou (např. zxing-cpp).
- Každý hráč má vlastní zadání: `state.seed` (přenáší se v kódu postupu), `u.rng('název')` dává pro hráče stálou náhodu. Kapitoly 1, 3 a 5 mají funkci `P()`, která z ní vyrobí zadání. Kroky mají `hints` jako funkci a `solution()`, které se ukáže v režimu `?ucitel`.
- Každá kapitola: nejdřív se učí (learn), pak prolamuje (task/break/quiz).
- Po změně hru projděte v Playwrightu na počítači i na mobilu a hlídejte chyby v konzoli. Řešení úkolů jsou v `docs/pro-ucitele.md`, při změně je aktualizujte.
