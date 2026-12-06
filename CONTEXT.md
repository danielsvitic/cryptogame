# Kryptografie, AI a přechod na postkvantovou kryptografii: shrnutí

*Stav k 6. 12. 2026. Shrnuje rozhovor a rešerše z 3. až 5. 12. 2026. Novější vývoj není zahrnut.*

---

## 1. Shrnutí v kostce

- **RSA a ECC (ECDSA, ECDH, EdDSA)** jsou dnešní asymetrická kryptografie. Stojí na tom, že je těžké rozložit velké číslo na prvočísla (RSA) a spočítat diskrétní logaritmus na eliptické křivce (ECC).
- **Kvantový počítač** se Shorovým algoritmem by prolomil obojí. Proto vznikla **postkvantová kryptografie (PQC)** a NIST ji v srpnu 2024 standardizoval (ML-KEM, ML-DSA, SLH-DSA).
- **Koncem listopadu a začátkem prosince 2026** se k tomu přidala nová hrozba: **AI modely** (Anthropic, OpenAI) objevily matematické slabiny v části dnes používané klasické kryptografie. NSA, CISA, NCSC, BSI, ASD a další na to reagovaly výzvou **urychlit přechod na PQC**.
- **Oficiální hodnocení:** bezprostřední plošná hrozba to není. Které konkrétní algoritmy jsou zasažené, se ale veřejně neví. Nepřímé náznaky směřují k **256bitovým eliptickým křivkám (P-256, X25519, Ed25519)**. Potvrzené to není.
- **Postkvantové standardy NIST (ML-KEM, ML-DSA)** podle společného prohlášení OpenAI a Anthropicu tyto nové slabiny nemají.

---

## 2. Základy (vysvětleno v rozhovoru)

### 2.1 Asymetrická kryptografie
- Dvojice klíčů: **veřejný** (lze rozdat) a **soukromý** (jen majitel).
- Šifrování: zašifruje se veřejným klíčem, rozšifruje soukromým.
- Podpis: podepíše se soukromým klíčem, ověří veřejným.
- Stojí na jednosměrných funkcích se „zadními vrátky“.

### 2.2 RSA
- Bezpečnost: obtížnost rozkladu součinu dvou velkých prvočísel.
- Umí šifrovat i podepisovat.
- Ukázka na malých číslech (vhodná do výuky):
  - p = 5, q = 11 → n = 55, φ = 40
  - e = 3, d = 27 (3 · 27 = 81 ≡ 1 mod 40)
  - Šifrování m = 2: c = 2³ mod 55 = **8**
  - Dešifrování: 8²⁷ mod 55 = **2** ✓

### 2.3 ECDSA a eliptické křivky
- Křivka y² = x³ + ax + b nad konečným tělesem. Podmínka hladkosti: 4a³ + 27b² ≠ 0.
- Veřejný klíč Q = d · G. Zpětně zjistit d je problém diskrétního logaritmu.
- Jen podpis, šifrovat neumí.
- Podpis (r, s) vyžaduje **jednorázové náhodné číslo k**. Když se k zopakuje, dá se dopočítat soukromý klíč (Sony PS3, 2010).
- Bitcoin používá křivku secp256k1 (a = 0, b = 7).

### 2.4 Srovnání
| | RSA | ECDSA |
|---|---|---|
| Těžký problém | faktorizace | diskrétní logaritmus na křivce |
| Umí | šifrování i podpis | jen podpis |
| Klíč pro ~128bitovou bezpečnost | 3072 bitů | 256 bitů |

### 2.5 TLS
- Protokol pro zabezpečení komunikace (HTTPS = HTTP v TLS). Aktuální verze TLS 1.3, ještě běžná 1.2. Verze 1.0/1.1 a SSL jsou zastaralé.
- Zajišťuje důvěrnost, integritu a autentizaci.
- Části TLS a algoritmy:

| Úkol | Algoritmus |
|---|---|
| Dohoda na klíči | ECDH (X25519), dnes hybridně s ML-KEM |
| Ověření identity serveru | RSA / ECDSA podpis v certifikátu |
| Šifrování dat | AES / ChaCha20 (symetricky) |
| Integrita | AES-GCM / ChaCha20-Poly1305 |

- Tip do výuky: v prohlížeči zámek → Certifikát, nebo F12 → Security.

---

## 3. Postkvantová kryptografie

### 3.1 Proč už teď
- **„Harvest now, decrypt later“:** šifrovaný provoz lze nahrát dnes a rozšifrovat později.
- Symetrické šifry (AES-256) a hashe jsou vůči kvantovému útoku odolné, stačí delší klíče.
- Měnit se musí výměna klíčů a podpisy.

### 3.2 Matematické rodiny
- **Mřížky** (Learning With Errors, „rovnice se šumem“): ML-KEM, ML-DSA, FN-DSA.
- **Hashe:** SLH-DSA, LMS, XMSS. Konzervativní, ale velké a pomalé.
- **Samoopravné kódy:** HQC.

### 3.3 Standardy NIST
| Algoritmus | Dříve | Účel | Stav |
|---|---|---|---|
| ML-KEM (FIPS 203) | Kyber | výměna klíčů | finální, 13. 8. 2024 |
| ML-DSA (FIPS 204) | Dilithium | podpis | finální, 13. 8. 2024 |
| SLH-DSA (FIPS 205) | SPHINCS+ | podpis (hashe) | finální, 13. 8. 2024 |
| FN-DSA (FIPS 206) | Falcon | menší podpisy | návrh podán 28. 8. 2025, finále čekáno konec 2026 / začátek 2027 |
| HQC | – | záložní KEM (kódy) | vybrán 2025, návrh 2026, finále plánováno 2027 |

### 3.4 Hybridní režim
- Klasický algoritmus (X25519) a PQC (ML-KEM) běží souběžně. Útočník musí prolomit oba.
- Důvod: nové algoritmy jsou mladé. Kandidát SIKE byl v roce 2022 prolomen na běžném notebooku.
- Názvy v konfiguracích: `X25519MLKEM768` (TLS), `mlkem768x25519-sha256` (SSH).

### 3.5 Nasazení (stav ke konci 2026)
**Výměna klíčů:**
- Web: ~70 % provozu z prohlížečů do sítě Cloudflare používá hybridní ML-KEM. Postkvantovou výměnu klíčů ale podporuje jen ~15 % serverů za Cloudflare (origins).
- Apple (iOS/iPadOS/macOS/visionOS 26): hybridní výměna klíčů v TLS 1.3 ve výchozím nastavení. Hodinky a iMessage (PQ3 od iOS 17.4) jsou postkvantové také.
- OpenSSH: postkvantová výměna klíčů výchozí od 9.0 (2022, `sntrup761x25519`), od 10.0 (duben 2025) výchozí `mlkem768x25519-sha256`, 10.1 varuje před nepostkvantovým spojením.
- Ubuntu 24.04: výchozí `sntrup761x25519`. RHEL 10.1: PQC výchozí v TLS a postkvantové podpisy RPM.

**Podpisy a certifikáty zaostávají** kvůli velikosti (ECDSA podpis 64 B vs. ML-DSA ~2,4 kB).
- Let's Encrypt: Merkle Tree Certificates, testovací prostředí koncem 2026, ostrý provoz 2027.

**Známý problém kompatibility:** zařízení Apple s verzí 26 se nemusí připojit ke starým serverům a síťovým prvkům, které neumí zpracovat větší ClientHello.

---

## 4. Časová osa událostí kolem AI a kryptografie

| Datum | Událost |
|---|---|
| 2023 | Titulky „AI prolomila Kyber“. Šlo o útok postranním kanálem na implementaci, ne na algoritmus. |
| 28. 7. 2026 | Anthropic (Claude Mythos Preview): nový útok na **HAWK** (experimentální postkvantový podpis) a na **AES se sníženým počtem kol**. Plné AES ani produkční systémy zasaženy nejsou. |
| konec 11. 2026 | Fámy, že AI laboratoř umí rychle faktorizovat (prolomit RSA). Scott Aaronson nejdřív naznačil, že laboratoře mají výsledky týkající se nasazené kryptografie, pak upřesnil, že rychlou faktorizaci nemyslel. |
| 29. 11. 2026 | Elon Musk zmínil, že mu o fámě řeklo několik lidí. |
| **30. 11. 2026** | Anthropic zveřejnil **4 teoretické práce o mřížkách** (hlavní má 283 stran, celkem 541 stran, důkazy v Lean 4), které objevil interní model Claude. Kvaziplynomiální **kvantový** útok na matematiku pod ML-KEM/ML-DSA, ale jen pro „galakticky“ velké parametry. **RSA ani ECC se netýkají.** |
| 30. 11. 2026 | Cryptography Incident Review Group (21 kryptografů): ani 2^1000 kvantových operací nestačí na ML-KEM-512 / ML-DSA-44. Doporučuje pokračovat v migraci a hledat algoritmy z jiných matematických rodin. |
| 1. 12. 2026 | **UK NCSC** (CTO Ollie Whitehouse): žádná hrozba pro ML-KEM/ML-DSA, doporučení se nemění. |
| **2. 12. 2026** | **NSA:** AI firmy oznámily objevy, které ovlivňují bezpečnost části používané kryptografie. Spolu s kvantovou hrozbou to podle NSA představuje „významnou hrozbu“. Národní bezpečnostní systémy mají **okamžitě urychlit** přechod (CNSA 2.0). |
| 2. 12. 2026 | **NSA + CISA + ONCD (Bílý dům)** společně: **žádná bezprostřední a plošná hrozba**, ale je nutné rychle modernizovat. Používají zkratku „SI“ (Super Intelligence). *(Některá média uvádějí datum 3. 12.)* |
| 2.–3. 12. 2026 | **Společné prohlášení 8 firem** (Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI, Oracle) na podporu přechodu na standardy NIST PQC. |
| 2.–3. 12. 2026 | **UK NCSC** (CEO Richard Horne): nejvyšší priority dokončit do **1. 1. 2031**, nasadit PQ profily TLS, zjistit plány cloudových poskytovatelů. Pro většinu uživatelů má být přechod uvážlivý. |
| 3. 12. 2026 | **BSI (Německo):** výzva k rychlému a důslednému přechodu (podrobnosti v kap. 5). |
| 3. 12. 2026 | **Matthew Prince (Cloudflare):** počítat s tím, že je zasaženo vše s RSA nebo ECC. Na otázku k RSA-2048 odpověděl, že existují „horší věci“. Útok zatím nebyl zveřejněn. Cloudflare bude plně postkvantový v roce 2027 (dříve cíl 2029). |
| 3. 12. 2026 | **ASD (Austrálie)** vydal vlastní doporučení. **EU** podle agentur sdílí obavy NSA. |
| 3. 12. 2026 | Trhy: Bitcoin na dvouletém minimu (~52 850 USD, −10 % za 24 h), Ether −7 %. Roli hrály i jiné faktory (očekávání úrokových sazeb). |
| 4. 12. 2026 | Shafi Goldwasserová (Fortune): brzdění legitimního výzkumu nezabrání protivníkům v podobných objevech. |
| ~5. 12. 2026 | **Společné prohlášení OpenAI a Anthropic** (kap. 5.6). |

---

## 5. Vyjádření institucí a firem

### 5.1 NSA (USA)
- Objevy AI firem spolu s kvantovou hrozbou představují „významnou hrozbu“.
- Národní bezpečnostní systémy: okamžitě urychlit přechod, prioritou je CNSA 2.0.
- **Inventarizační priority** (podle vloženého blogového komentáře): zaznamenat algoritmy pro výměnu klíčů, podpisy a certifikáty a zvlášť hledat algoritmy mimo CNSA 2.0/1.0. Jmenovitě: DSA, **eliptické křivky jiné než P-384 a P-521** pro ECDH/ECDSA, **EdDSA**, zastaralé skupiny DH, kryptografie založená na párováních.
- Hybridní výměnu klíčů konfigurovat podle **IETF RFC 10024**. NSA výslovně připouští `X25519MLKEM768`, přestože ho dřív nedoporučovala.
- Podle médií doporučení nestanoví žádné termíny a dál uvádí RSA-3072 a P-384.

### 5.2 NSA + CISA + ONCD (společné prohlášení)
- AI firmy oznámily objevy ovlivňující část používané kryptografie.
- Podle jejich hodnocení to **není bezprostřední a plošná hrozba**.
- Průmysl a vláda mají infrastrukturu urychleně modernizovat.

### 5.3 UK NCSC
- Výzkum Anthropicu neohrožuje ML-KEM ani ML-DSA.
- Termíny: 2028 cíle a inventář, **2031** nejvyšší priority, **2035** vše.
- Mluvčí britské vlády: přechod probíhá podle již zveřejněného harmonogramu.

### 5.4 BSI (Německo, 3. 12. 2026)
- Doporučuje rychlý a důsledný přechod na kvantově bezpečnou kryptografii.
- Důvody: vývoj AI, publikace AI firem a vyjádření amerických úřadů.
- Bezprostřední plošnou hrozbu nevidí. Pokrok AI v matematice ale ztěžuje hodnocení kryptografie.
- Prezidentka Claudia Plattner: ohrožení v dohledné době nelze spolehlivě vyloučit.
- Vysoce rizikové případy převést co nejdříve. Termíny odvozené od kvantové hrozby může být nutné výrazně zkrátit.
- Kroky: **1. inventář → 2. posouzení rizik → 3. priority a implementace.**
- Odkazy: národní provádění roadmapy EU, směrnice **TR-02102**.

### 5.5 Další
- **ASD (Austrálie):** přestat používat tradiční asymetrickou kryptografii nejpozději do konce roku 2030.
- **EU:** sdílí obavy NSA. Roadmapa: začít do konce 2026, kritická infrastruktura do 2030, zbytek do 2035. Odkazuje na ni i návrh Quantum Act.
- **NÚKIB (ČR):** v rešerši z 3. 12. jsem nenašel žádnou reakci na události tohoto týdne. Platí „Minimální požadavky na kryptografické algoritmy“ v4.1 (4. 3. 2026).
- **Cloudflare:** plně postkvantový v roce 2027.
- **Google:** dokončení migrace do roku 2029.
- **OpenAI:** podle vloženého komentáře řekla svým výzkumníkům, aby přestali dělat kryptografii.

### 5.6 Společné prohlášení OpenAI a Anthropic (~5. 12. 2026)
- Obě firmy při testování nevydaných modelů **nezávisle** našly slabiny v části kryptografie chránící internet.
- Slabiny jsou **v samotné matematice** a existovaly odjakživa.
- **Netýkají se postkvantových standardů NIST** a nejsou bezprostřední hrozbou pro veřejnost.
- **Nesouvisejí** s mřížkovými pracemi Anthropicu z 30. 11.
- Nahlášeny vládě USA, se kterou firmy konzultovaly, co a kdy zveřejnit.
- Vlastní migrace obou firem: **do 1. pololetí 2027**, kritické systémy dříve.
- Metody ani časová osa objevů se nezveřejňují. Firmy omezily přístup ke zjištěním a posilují ochranná opatření modelů.

### 5.7 Nepotvrzené informace
- **Blogový komentář (vložený text):** z výčtu NSA vyvozuje oslabení **256bitové ECC** (P-256, X25519/Curve25519, Ed25519). RSA podle něj zmíněné není. Později autor dodal, že mu „spolehlivý zdroj“ potvrdil prolomení **P-256** v kryptografickém smyslu (slabší, než se čekalo, ne nutně prakticky zneužitelné). **Veřejně nepotvrzeno.**

---

## 6. Požadavky a termíny (regulace)

| Kdo | Požadavek | Termín |
|---|---|---|
| EU (roadmapa 6/2025) | zahájit přechod | konec 2026 |
| EU | kritická infrastruktura | 2030 |
| EU | co nejvíce ostatních systémů | 2035 |
| USA (exekutivní příkaz 6/2026) | PQ výměna klíčů (federální systémy vysoké hodnoty) | 31. 12. 2030 |
| USA | PQ podpisy | 31. 12. 2031 |
| UK NCSC | cíle, inventář, plán | 2028 |
| UK NCSC | nejvyšší priority | 1. 1. 2031 |
| UK NCSC | vše | 2035 |
| ASD (Austrálie) | konec tradiční asymetrické kryptografie | konec 2030 |
| BSI (Německo) | vysoce rizikové případy | co nejdříve |
| NÚKIB (ČR) | povinné osoby podle zákona č. 264/2025 Sb. musí doporučení zohlednit; preferuje hybridy, samostatné ML-KEM/ML-DSA připouští jen na úrovni 5 | průběžně (v4.1 z 4. 3. 2026) |

---

## 7. Rozhodnutí

### 7.1 Rozhodnutí institucí a firem (už učiněná)
- NSA: národní bezpečnostní systémy okamžitě urychlí přechod na PQC (CNSA 2.0) a povolují hybrid X25519MLKEM768 podle RFC 10024.
- 8 technologických firem podpořilo vládní doporučení a slíbilo pomoc s nasazením.
- OpenAI a Anthropic přesouvají migraci vlastních systémů na 1. pololetí 2027 a nezveřejňují metody.
- Cloudflare: plně postkvantový v roce 2027.
- UK NCSC ponechává termíny beze změny (2028/2031/2035).

### 7.2 Doporučené kroky pro školu (návrh, zatím nerozhodnuto)
1. **Inventář kryptografie:** kde jsou certifikáty a klíče a jaký algoritmus používají (RSA / P-256 / P-384 / Ed25519).
2. **Aktualizace:** OpenSSH ≥ 10.0, OpenSSL ≥ 3.5 na webových serverech (podpora `X25519MLKEM768`), firmware síťových prvků.
3. **Tlak na dodavatele** síťových prvků, firewallů a tiskáren kvůli podpoře PQC a velkého ClientHello.
4. **Kryptografická agilita:** preferovat zařízení, kde jde algoritmus změnit konfigurací.
5. **WireGuard:** zvážit `PresharedKey`, který chrání tunel i při oslabení X25519.

### 7.3 Místa ve školní IT, kterých se to týká
| Oblast | Algoritmy | Poznámka |
|---|---|---|
| Web školy, administrace routerů a tiskáren | RSA / ECDSA certifikáty | možnost podvrhnout certifikát |
| SSH | host a uživatelské klíče (RSA, ECDSA, Ed25519) | výměna klíčů už je PQ, autentizace ne |
| VPN | IPsec/OpenVPN (RSA/ECC), WireGuard (Curve25519) | WireGuard: PSK jako pojistka |
| E-mail | DKIM (RSA), S/MIME | podvržení e-mailů jménem školy |
| Active Directory | LDAPS, AD CS (RSA) | Kerberos převážně symetrický |
| Wi-Fi Enterprise | 802.1X / RADIUS přes TLS | WPA2/3-Personal se neopírá o RSA |
| Aktualizace softwaru | RSA / ECDSA podpisy | nejnebezpečnější scénář |
| Mimo školu | EMV karty, eObčanka, datové schránky, Bitcoin (ECDSA) | – |

---

## 8. Otevřené otázky

### Globální
1. **Které algoritmy přesně jsou zasažené?** Úřady ani firmy to neřekly. Náznaky ukazují na 256bitovou ECC (P-256, X25519, Ed25519), ale veřejně to potvrzené není.
2. **Jak velké je oslabení?** Jde o teoretické snížení bezpečnostní rezervy, nebo o prakticky zneužitelný útok?
3. **Je zasažené RSA?** Výčet NSA RSA nezmiňuje, výrok šéfa Cloudflare naznačuje opak.
4. **Kdy budou zveřejněny podrobnosti a metody?**
5. **Jak dlouho zůstanou hybridy bezpečné?** ML-KEM nová slabina podle prohlášení netýká, klasická polovina (X25519) ale může být oslabená.
6. **Dlouhodobá důvěra ve strukturované mřížky:** Anthropic ji po svých pracích snížil. Dá se útok dál zlepšit?
7. **Kdy budou finální FN-DSA (FIPS 206) a HQC?**
8. **Jak rychle se dořeší postkvantové certifikáty a podpisy** (Merkle Tree Certificates, ML-DSA ve WebPKI)?
9. **Jak zareagují NÚKIB a Evropská komise** konkrétními kroky a termíny?
10. **Dokážou podobné objevy udělat i open-source nebo zahraniční modely**, a za jak dlouho?

### Pro školu
1. Jaké verze OpenSSH a OpenSSL běží na školních serverech?
2. Jaký typ klíčů používá DKIM školní domény a certifikát webu (RSA, nebo P-256)?
3. Které síťové prvky neumí PQC nebo velký ClientHello?
4. Používá škola AD CS, RADIUS nebo VPN s ECC certifikáty?
5. Je škola povinnou osobou podle zákona č. 264/2025 Sb., a vztahují se na ni tedy doporučení NÚKIB?

---

## 9. Zdroje

- Anthropic: Discovering cryptographic weaknesses with Claude (28. 7. 2026): https://anthropic.com/research/discovering-cryptographic-weaknesses
- Anthropic: mřížkové práce (30. 11. 2026): https://github.com/anthropics/formal-math/tree/main/lattices
- NSA: tisková zpráva (2. 12. 2026): https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/
- CISA: společné prohlášení: https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities
- BSI: tisková zpráva (3. 12. 2026): https://www.bsi.bund.de/DE/Service-Navi/Presse/Pressemitteilungen/Presse2026/261203_Umstieg_quantensichere_Kryptografie.html
- Fortune: Shafi Goldwasser (4. 12. 2026): https://fortune.com/2026/12/04/ai-quantum-computing-cryptography-goldwasser-anthropic-lattice/
- NÚKIB: Minimální požadavky na kryptografické algoritmy v4.1: https://portal.nukib.gov.cz/storage/uploads/2026/03/04/doporuceni-kryptograficka-bezpecnost-v4-1_uid_69a8216e3deb1.pdf
- Cloudflare Radar, postkvantové šifrování: https://radar.cloudflare.com/post-quantum
- Cloudflare: post-quantum visibility: https://blog.cloudflare.com/post-quantum-visibility/
- OpenSSH: Post-Quantum Cryptography: https://www.openssh.com/pq.html
- Apple: Prepare your network for quantum-secure encryption in TLS: https://support.apple.com/en-gb/122756
- Red Hat: post-quantum SSH v RHEL: https://www.redhat.com/en/blog/advancing-post-quantum-capabilities-ssh-red-hat-enterprise-linux
- Ubuntu: Post Quantum Support in 26.04 LTS: https://discourse.ubuntu.com/t/post-quantum-support-in-the-upcoming-26-04-lts/76840
- Encryption Consulting: FN-DSA (FIPS 206): https://www.encryptionconsulting.com/education-center/fn-dsa-fips-206/
- SecurityWeek: HQC jako pátý standard: https://www.securityweek.com/nist-announces-hqc-as-fifth-standardized-post-quantum-algorithm/
- The Hacker News: NSA a NCSC (3. 12. 2026): https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html
- ITPro: NCSC k výzkumu Anthropicu: https://itpro.com/cybersecurity/encryption/anthropic-research-does-not-threaten-post-quantum-cryptography-says-ncsc
- Euronews: dopady na kryptoměny a výrok Cloudflare (3. 12. 2026): https://www.euronews.com/2026/12/03/bitcoin-plunges-to-two-year-low-after-nsa-warns-ai-discoveries-threaten-cryptography
- iolite: shrnutí prací Anthropicu a CIRG: https://iolite.net/en/news/anthropic-lattice-cryptography-quantum-attack-cirg
- Techzine: nejasnosti v doporučení NSA: https://www.techzine.eu/news/security/146277/as-ai-shakes-up-encryption-its-disclosure-is-a-confusing-mess/
- ASD: Annual Cyber Threat Report 2025–26: https://www.cyber.gov.au/publication/annual-cyber-threat-report-2025-26/executive-summary
- Aikido: k fámám o RSA (27. 11. 2026): https://www.aikido.dev/blog/prepare-for-ai-cryptography-break-rsa
- Vložený blogový komentář k tiskové zprávě NSA (text dodaný uživatelem, 5. 12. 2026)
- Společné prohlášení OpenAI a Anthropic (text dodaný uživatelem, 5. 12. 2026)
