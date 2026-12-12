> **Persona-példány:** Bence – stratégiai játékos, a bemondás, a kihívás és az eredmény következetességét figyeli.
> **Végrehajtás:** AI-szimulált szerep; ugyanazt a UI-ellenőrző munkafolyamatot futtatta, mint Ági és Csilla, saját elkülönített alkalmazás-adatprofillal.
> **Eredmény:** V-01, V-02, V-03, V-05, V-07 és V-08 megfelelt; V-04, V-06 és V-09 részben megfelelt. A részletes bizonyíték és korlátok az alábbi közös jegyzőkönyvben szerepelnek.

## Bence persona-megfigyelése

A kiválasztott AI-fokozat a partiállapotba került; a kihívási eredmény
megkülönböztette a sikeres leleplezést és a téves kihívást, valamint jelezte,
ki veszi fel a dobóhalmot. Ez a tesztben látott felületi állapotból származó
szimulált megfigyelés, nem emberi elégedettségi visszajelzés. A közös
háromjátékos mérésben Bence helyi játékosként vett részt.

---

# UI-validációs ellenőrzőlista – Svindli portable offline demó

## Cél és végrehajtás

Ez a fejlesztői UI-validáció a `release\Svindli-Portable-0.0.0.exe` fájlon
ellenőrzi a portable offline demó fő, felhasználó által elérhető funkcióit.
Nem a Firebase-alapú telepítőt, és nem emberi használhatósági elfogadást mér.

A végrehajtás az alkalmazás felületét vezérlő automatizált, AI-szimulált
tesztelői szerepekkel történt. Ági, Bence és Csilla ugyanazt az alapfolyamatot
futtatta három elkülönített alkalmazás-adatprofillal; egy külön közös helyi
háromjátékos parti mindhárom szerepet résztvevőként vonta be. Az AI-szimuláció
nem helyettesíti a valódi felhasználói UAT-ot.

Státuszok: **Megfelelt**, **Részben megfelelt**, **Nem felelt meg**,
**Nem végrehajtott**. Részleges eredménynél a fennmaradó ellenőrzést külön
fel kell tüntetni; végre nem hajtott eset nem tekinthető hibamentesnek.

## Ellenőrzőlista és kitöltött eredmény

| # | Ellenőrzési pont | Ellenőrzés módja / elvárt eredmény | Státusz | Bizonyíték / megjegyzés |
|---|---|---|---|---|
| V-01 | AI-nehézség kiválasztása | A Lobbyban elérhető az AI-nehézség, a választás látszik, és az új parti állapotában tárolódik. | Megfelelt | Mindhárom elkülönített persona-futtatásban a nehéz fokozatot és két AI-ellenfelet választottuk. A mentett állapot `aiDifficulty=hard` értéket és három játékost tartalmazott. |
| V-02 | Bolt – vásárlás | A felületen végzett vásárlás frissíti az egyenleget és a feloldott tárgyak listáját; a hiba jól látható. | Megfelelt | Mindhárom futásban a 10 érmés `back-green` hátlap vásárlása 60-ról 50 érmére csökkentette az egyenleget; a bolt a megvásárolt tárgyhoz „Használat” műveletet mutatott. Sikertelen vásárlás szándékosan nem lett előidézve. |
| V-03 | Bolt – felszerelés | A feloldott tárgy felszerelhető, a választás új játékban is érvényesül. | Megfelelt | Mindhárom profilban a hátlap felszerelése sikerüzenetet adott és újraindítás után is megmaradt. Külön játékindítási ellenőrzésen a rejtett lapok `cardback-back-green` osztályt kaptak. |
| V-04 | Profil-jutalmak | A befejezett helyi parti eredménye és jutalma megjelenik, majd a Profilban és a Ranglistán is frissül. | Részben megfelelt | A közös háromjátékos parti végén a felület „15 érme és 15 pont” jutalmat jelzett; a mentett partiállapotban `rewardProcessed=true` szerepelt. A parti utáni Profil- és Ranglistaoldal változását nem ellenőriztük külön. |
| V-05 | Ranglista | A ranglista megjeleníti a helyi adatokat, pontszám szerint csökkenő sorrendben. | Megfelelt | Mindhárom persona-futtatásban három előre feltöltött sor jelent meg, 45, 30 és 15 pont sorrendben. A parti utáni saját pontszám- és helyezésfrissítés a V-04 nyitott ellenőrzése. |
| V-06 | Szolgáltatás–UI összekötés és hibák | Profil-, bolt- és játékeredmény-műveletek elérhetők a felületről; a fontos hibák nem tűnnek el csendben. | Részben megfelelt | A profil, vásárlás, felszerelés, új játék, kihívás és jutalom sikeres felületi folyamata végrehajtva. Az elégtelen egyenleg, sérült helyi adat és hibás PIN teljes hibafolyamata nem lett végigtesztelve. |
| V-07 | Sablon- és fejlesztői szövegek | A felhasználói felületen ne jelenjen meg próbaszöveg, TODO/FIXME vagy elavult MVP-figyelmeztetés. | Megfelelt | A forráskód-keresés nem talált `TODO`, `FIXME`, `alert()`, `confirm()` vagy `prompt()` előfordulást. A „placeholder” keresés csak a bejelentkezési/regisztrációs űrlap szándékos mező-helyőrzőit találta; ezek az offline buildben nem érhetők el. |
| V-08 | Natív böngészőablakok | A tájékoztatás és megerősítés az alkalmazás saját felületén történik. | Megfelelt | A `src/app` kódban nem találtunk natív `alert()`, `confirm()` vagy `prompt()` hívást. A kihívás, PIN és parti-elvetés saját párbeszédablakot használ. |
| V-09 | Hibajelzések és akadálymentes jelölések | A fontos hibák láthatóak és `role="alert"` / `role="status"` jelölést kapnak. | Részben megfelelt | A releváns sablonokban ellenőriztük a `role="alert"` / `role="status"` jelöléseket. Szándékosan hibás PIN-es próbát és a felületen megjelenő konkrét hibaszöveget nem hajtottunk végre. |

## Validációs jegyzőkönyv

| Validáció dátuma | Ellenőrző | Alkalmazásverzió / artefaktum | Összesítés |
|---|---|---|---|
| 2026-12-12 | Copilot – automatizált, szimulált végrehajtás | 0.0.0; `Svindli-Portable-0.0.0.exe` (Windows x64, 92,6 MiB) | 6 megfelelt / 3 részben megfelelt / 0 nem felelt meg / 0 nem végrehajtott |

**Tesztkörnyezet:** Windows; a portable Electron-alkalmazás; három elkülönített
alkalmazás-adatprofil. A persona-futtatások az automatikus demóprofilt, a
profiladatokat, a ranglistát, a bolti vásárlást/felszerelést és a nehéz
nehézségű, két AI-ellenféllel indított játékot ellenőrizték.
Mindhárom teljes futás alatt Chrome DevTools offline hálózati emuláció volt
bekapcsolva; külső HTTP(S)-kérést nem figyeltünk meg.

**Közös parti bizonyítéka:** három helyi játékos – Demo játékos (Ági
nézőpontja), Bence és Csilla – 28 lerakást végzett. A szimuláció egy sikeres
blöffleleplezést és egy téves kihívást is megfigyelt; a végeredmény Demo játékos
győzelme volt, a képernyő 15 érme és 15 pont jutalmat jelzett. Részletes
lépésnapló: [`THREE-PLAYER-MATCH-REPORT.md`](THREE-PLAYER-MATCH-REPORT.md).

**Nem megfelelő pontok / hibajegyek:** nincs igazolt termékhiba. A részlegesen
ellenőrzött jutalom- és hibafolyamatokat emberi tesztelővel vagy további
célzott felületi próbával kell lezárni.

## A kérdőív felülvizsgálata

| Megállapítás | Javasolt kezelés |
|---|---|
| A korábbi ellenőrzőlista online/Firebase környezetet feltételezett, miközben a portable build automatikusan demófelhasználót ad és helyi adatot használ. | A kérdőív most a portable offline hatókört és az automatikus belépést nevezi meg; regisztrációt nem kér. |
| A „fontos hibák” és az üres/hibaállapotok ellenőrzése nem adott reprodukálható előfeltételt. | Külön, elkülönített alkalmazás-adatprofillal kell előidézni az elégtelen egyenleg, hibás PIN és sérült helyi adat állapotát; ne módosítsuk a rendes tesztprofilokat. |
| A kódkeresés és a tényleges UI-próba ugyanabban a státuszmezőben keveredett. | Minden eredménynél külön jelöljük a kódvizsgálatot és a végrehajtott felületi lépést; a részleges ellenőrzés ne legyen „Megfelelt”. |
| Az automatizált szerepjáték nem tud valódi érthetőségi vagy elégedettségi visszajelzést szolgáltatni. | Az alábbi persona-másolatok csak szimulált megfigyeléseket tartalmaznak. Emberi UAT és elfogadási döntés továbbra is szükséges. |
