# 🔐 Šifrovací akademie

Výuková webová hra o šifrách pro 8. a 9. třídu ZŠ (předmět informatika). Žák se v každé kapitole nejdřív naučí, jak šifra funguje, a pak ji zkusí prolomit. Příběh hry vychází z aktuálních událostí z přelomu listopadu a prosince 2026: AI objevila slabiny v dnešní kryptografii a úřady vyzývají k přechodu na postkvantovou kryptografii.

Na začátku si žák vybere stranu: **🛡️ obránce** (zachraň školu před útočníkem Specterem), nebo **🕶️ útočník** (prolom zabezpečení školy). Šifry a úkoly jsou stejné, liší se příběh.

## Kapitoly

1. **Caesarova šifra**: posun písmen, útok hrubou silou
2. **Zámek pro každého**: veřejný a soukromý klíč
3. **RSA: zámek z prvočísel**: prvočísla, modulo, prolomení hesla ke školnímu serveru (obránci: zpráva útočníka, útočníci: zpráva správce sítě)
4. **Kvantová hrozba a AI**: Shorův algoritmus, „ulož teď, rozšifruj později“, události prosince 2026, pravda vs. fáma
5. **Šifra budoucnosti: rovnice se šumem**: princip ML-KEM
6. **Mise: zabezpeč školu / najdi slabá místa školy**: kde škola šifruje, priority, plán přechodu → diplom

## Spuštění

Otevři `index.html` v prohlížeči. Nic se neinstaluje ani nesestavuje a funguje to i bez internetu. Postup se ukládá v prohlížeči a přes QR kód nebo kód postupu se dá přenést na jiné zařízení. Pro učitele je režim `index.html?ucitel`, ve kterém jsou všechny kapitoly odemčené.

Řešení úkolů a návod pro hodinu jsou v [`docs/pro-ucitele.md`](docs/pro-ucitele.md).

## Struktura

```
index.html              vstupní stránka
css/style.css           vzhled (počítač i mobil, tisk diplomu)
js/qr.js                generátor QR kódů (bez knihoven)
js/app.js               jádro: navigace, body, ukládání, komponenty (kvíz, třídění, kalkulačka…)
js/kapitoly/*.js        jednotlivé kapitoly
docs/pro-ucitele.md     průběh hodiny, řešení, věcná správnost
CONTEXT.md              podklady (stav k 6. 12. 2026)
```
