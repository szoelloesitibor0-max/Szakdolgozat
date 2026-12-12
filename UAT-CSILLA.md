> **Persona-példány:** Csilla – részletekre figyelő játékos, a státuszokat, hibajelzéseket és adatmegőrzést figyeli.
> **Végrehajtás:** AI-szimulált szerep; ugyanazokat az UAT-lépéseket végezte el elkülönített alkalmazás-adatprofillal, mint Ági és Bence.

## Csilla kitöltött eredményei

| Eset | Állapot | Saját, szimulált megfigyelés |
|---|---|---|
| UAT-01 – Offline indítás és demóprofil | Megfelelt | Offline hálózati emuláció mellett is megjelent a kezdőoldal, a profil és a bolt; külső HTTP(S)-kérés nem történt. |
| UAT-02 – AI-játék indítása | Megfelelt | A játék három résztvevővel elindult, a rejtett lapok hátlapja a felszerelt mintát használta. |
| UAT-03 – Sikeres Svindli | Megfelelt* | A válaszadó neve és a sikeres leleplezés eredménye megjelent. |
| UAT-04 – Téves Svindli | Megfelelt* | A téves kihívás és a dobóhalom felvevője egyértelmű eredményüzenetet kapott. |
| UAT-05 – Vásárlás és hátlapcsere | Megfelelt | Az egyenleg 60-ról 50-re csökkent, a felszerelés újraindítás után is megmaradt. |
| UAT-06 – Parti utáni jutalom/ranglista | Részben megfelelt | A jutalom jelzése látszott; a profil- és ranglistastatisztikát utána nem nyitottuk meg. |

\* UAT-03 és UAT-04 a közös, egyszer lejátszott háromjátékos parti bizonyítéka;
nem Csilla külön mérkőzése.

---

# Felhasználói átvételi teszt (UAT) – Svindli portable offline demó

## Cél, hatókör és végrehajtás

Ez a UAT a `release\Svindli-Portable-0.0.0.exe` fájlban elérhető offline
demófolyamatokat vizsgálja: automatikus demóbelépés, profil, helyi játék,
bolt, helyi mentés és ranglista. A portable buildben nincs regisztráció,
Firebase-fiók vagy online ranglista; ezek nem részei ennek az átvételnek.

Ági, Bence és Csilla ugyanazt a kérdőívet és ugyanazokat az előre rögzített
lépéseket hajtotta végre három külön alkalmazás-adatprofillal. Mindegyiküknek
külön, kitöltött másolata készült. A játékbeli, közös háromjátékos parti egy
külön mérés volt: mindhárom szerep résztvevőként játszott benne. A persona-
megfigyelések automatizált, AI-szimulált nézőpontok; nem emberi visszajelzések,
és nem jelentenek emberi átvételi döntést.

Tesztelői szerepek:

| Persona | Nézőpont |
|---|---|
| Ági | Első alkalommal játszó, a felfedezhetőséget és a lépések érthetőségét figyeli. |
| Bence | Stratégiai játékos, a bemondás, a kihívás és az eredmény következetességét figyeli. |
| Csilla | Részletekre figyelő játékos, a státuszokat, hibajelzéseket és adatmegőrzést figyeli. |

A személyes tesztadatokhoz minden persona külön, ideiglenes alkalmazás-
adatprofilt kapott. Ne használj éles felhasználói adatot. PIN-kódot, jelszót
vagy más titkot a jegyzőkönyvbe ne írj. Az értékelt státuszok: **Megfelelt**,
**Részben megfelelt**, **Nem felelt meg**, **Nem végrehajtott**.

## Tesztjegyzőkönyv adatai

| Adat | Kitöltött érték |
|---|---|
| Végrehajtás dátuma | 2026-12-12 |
| Végrehajtó | Copilot – automatizált, AI-szimulált végrehajtás; nem emberi UAT |
| Alkalmazásverzió / artefaktum | 0.0.0; `Svindli-Portable-0.0.0.exe`, Windows x64, 92,6 MiB |
| Tesztkörnyezet | Windows; Electron portable; elkülönített, ideiglenes app-adatprofilok |
| Hálózati állapot | Mindhárom persona-futtatás teljes ideje alatt Chrome DevTools offline hálózati emuláció; a felület betöltődött, külső HTTP(S)-kérés nem történt |
| Demóprofil | `demo@offline.local` – a build által automatikusan biztosított, nem valódi fiók |
| Megjegyzés | A persona-futtatások azonos folyamatot követtek; a közös háromjátékos mérés részleteit a külön parti-jegyzőkönyv tartalmazza. |

## Forgatókönyvek és kitöltött eredmény

### UAT-01 – Offline indítás és demóprofil

**Előfeltétel:** Friss, elkülönített alkalmazás-adatprofil; a hálózat
lekapcsolva vagy offline módra állítva.

**Lépések:**
1. Indítsd el a portable executable-t hálózat nélkül.
2. Ellenőrizd a kezdőoldalt és az offline demó jelzését.
3. Nyisd meg a Profil oldalt; jegyezd fel az induló adatokat.
4. Nyisd meg a Ranglistát, és ellenőrizd a bejegyzéseket.

**Elvárt eredmény:** Az alkalmazás külső hálózati kérés nélkül betöltődik,
automatikusan demófelhasználóként működik, és a kezdő profil/ranglista
megjelenik.

**Tényleges eredmény:** Mindhárom elkülönített persona-futtatás teljes ideje
alatt offline hálózati emuláció volt bekapcsolva. Mindhárom profilban
megjelent a kezdőoldal és az offline demó jelzés; a profil 60 érmét, 30
pontot, 2 győzelmet és 3 lejátszott partit mutatott. A ranglista három sort
mutatott 45, 30 és 15 ponttal. A teljes UI-folyamat alatt egyik futás sem
indított külső HTTP(S)-kérést.

**Állapot:** Megfelelt.

### UAT-02 – AI-játék beállítása és indítása

**Előfeltétel:** UAT-01-ben ellenőrzött demóprofil; nincs aktív parti.

**Lépések:**
1. A Főoldalról nyisd meg az Új játék folyamatot.
2. Válaszd a Gép ellen módot, két AI-ellenfelet és a Nehéz fokozatot.
3. Indítsd el a partit, majd ellenőrizd a játékosokat és kiválasztott fokozatot.

**Elvárt eredmény:** A beállítások láthatóak, a játék három résztvevővel
elindul, és a mentett partiállapot a választott nehézséget tartalmazza.

**Tényleges eredmény:** Mindhárom persona-futtatásban a játék elindult két
AI-ellenféllel; a mentett állapot `aiDifficulty=hard` értéket és három
játékost tartalmazott. Az előzőleg felszerelt hátlap újraindítás után is
megmaradt, és az új parti rejtett lapjain látható volt.

**Állapot:** Megfelelt.

### UAT-03 – Sikeres „Svindli!” kihívás

**Előfeltétel:** A külön, közös háromjátékos parti; a játékosok PIN-kódjai a
teszt futtatásához rendelkezésre állnak, de a jegyzőkönyvben nem szerepelnek.

**Lépések:**
1. Indíts háromfős helyi, közös eszközön játszott partit.
2. Az első lerakás után az egyik játékos tegyen hamis bemondást.
3. Egy másik játékos válassza a „Kihívás” lehetőséget a PIN megadása után.
4. Figyeld meg a felfordítást, az eredményt, a dobóhalom sorsát és a következő
   játékost.

**Elvárt eredmény:** A kihívás leleplezi az eltérő lapértéket; a blöffölő
felveszi a dobóhalmot, az eredményüzenet pedig jelzi a következő játékost.

**Tényleges eredmény:** A közös mérés 2. lerakásánál Csilla VIII-at mondott be,
de királyt rakott. Bence kihívott; a felület „Sikeres leleplezés!” eredményt
mutatott, a blöffölő felvette a dobóhalmot, és Demo játékos következett.

**Állapot:** Megfelelt – a közös parti bizonyítéka mindhárom persona
jegyzőkönyvében hivatkozásként szerepel, nem három külön parti eredményeként.

### UAT-04 – Téves „Svindli!” kihívás

**Előfeltétel:** Az UAT-03-mal azonos közös háromjátékos parti.

**Lépések:**
1. Egy játékos tegyen igaz bemondást, ahol a lap értéke megegyezik a
   bemondással.
2. Egy másik játékos kérje a kihívást PIN-kódos megerősítéssel.
3. Figyeld meg az eredményüzenetet, a dobóhalom sorsát és a következő játékost.

**Elvárt eredmény:** A kihívás tévesnek minősül; a kihívó veszi fel a
dobóhalmot, és az eredmény egyértelműen megnevezi a következő játékost.

**Tényleges eredmény:** A közös mérés 3. lerakásánál Demo játékos VIII-at
mondott és VIII-at rakott. Csilla kihívása téves volt; felvette a dobóhalmot,
az üzenet pedig Demo játékost jelezte következőként.

**Állapot:** Megfelelt – ugyanaz a közös parti szerepel a három persona-
másolatban.

### UAT-05 – Bolti vásárlás, felszerelés és helyi megőrzés

**Előfeltétel:** Friss persona-profil 60 érmével; a `back-green` hátlap még
nincs feloldva.

**Lépések:**
1. Nyisd meg a Boltot, majd a Kártyahátlapok kategóriát.
2. Vásárold meg a „Zöld geometrikus” hátlapot.
3. Felszereléshez válaszd a „Használat” műveletet.
4. Indítsd újra az alkalmazást ugyanazzal az elkülönített profil-adattal, és
   ellenőrizd a profilt/boltot.
5. Indíts új partit, és ellenőrizd a rejtett lapok hátlapját.

**Elvárt eredmény:** A vásárlás 10 érmét von le; a hátlap feloldott és
használatban lévő marad újraindítás után, és az új parti ezt a hátlapot
használja.

**Tényleges eredmény:** Mindhárom persona-futtatásban az egyenleg 60-ról 50
érmére csökkent, a `back-green` felszerelés újraindítás után is megmaradt, és
az új parti rejtett lapjai a `cardback-back-green` osztályt kapták.

**Állapot:** Megfelelt.

### UAT-06 – Parti utáni jutalom és ranglista

**Előfeltétel:** UAT-03/04 közös partijának befejezése.

**Lépések:**
1. Jegyezd fel a parti utáni eredményablakban a győztest és a jutalmat.
2. Nyisd meg a Profil és Ranglista oldalakat, majd ellenőrizd a parti utáni
   statisztikát és rendezést.

**Elvárt eredmény:** A demóprofil győzelme 15 érmével és 15 pontjával növeli a
profilt; a profil és a ranglista frissített állapotot mutat, a pontsorrend
csökkenő marad.

**Tényleges eredmény:** A Demo játékos megnyerte a közös partit; az
eredményablak 15 érme és 15 pont jutalmat jelzett, a partiállapotban
`rewardProcessed=true` szerepelt. A parti után a Profil/Ranglista oldalt nem
nyitottuk meg; a ranglista csak a parti előtti, 45/30/15 pont szerinti
állapotban lett ellenőrizve.

**Állapot:** Részben megfelelt – a parti utáni Profil- és Ranglistafrissítés
külön végrehajtandó.

## Összesítő jegyzőkönyv

| Eset | Ági | Bence | Csilla | Megjegyzés |
|---|---|---|---|---|
| UAT-01 – Offline indítás és demóprofil | Megfelelt | Megfelelt | Megfelelt | Három elkülönített profil; hálózati emuláció offline állapotban. |
| UAT-02 – AI-játék indítása | Megfelelt | Megfelelt | Megfelelt | Azonos nehézség és játékosszám mindhárom futásban. |
| UAT-03 – Sikeres Svindli | Megfelelt* | Megfelelt* | Megfelelt* | Egy közös, 28 lerakásos parti; mindhárom persona résztvevő volt. |
| UAT-04 – Téves Svindli | Megfelelt* | Megfelelt* | Megfelelt* | Ugyanaz a közös parti; nem három független ismétlés. |
| UAT-05 – Vásárlás és hátlapcsere | Megfelelt | Megfelelt | Megfelelt | Mindhárom elkülönített profilban vásárlás, felszerelés és újraindítás. |
| UAT-06 – Parti utáni jutalom/ranglista | Részben megfelelt | Részben megfelelt | Részben megfelelt | Jutalomüzenet megjelent; a parti utáni Profil/Ranglista állapot nem lett ellenőrizve. |

\* Közös bizonyíték, nem személyenként megismételt parti. A nézőpont szerinti
megjegyzések a persona-másolatokban találhatók.

**Átvételi döntés:** Emberi átvételi döntés még nincs; az automatizált
ellenőrzés részleges.
**Nyitott ellenőrzés:** A parti befejezése után ellenőrizni kell a Profilban a
60 → 75 érme, 30 → 45 pont, 2 → 3 győzelem és 3 → 4 lejátszott parti
változását, majd a Ranglista frissülését.

## A kérdőív felülvizsgálata

| Megállapítás | Javasolt kezelés |
|---|---|
| A korábbi UAT regisztrációt, új e-mail-címet és fiókot követelt, ami az offline demóban nem létezik. | Az UAT-01 most az automatikus demo belépést és a kezdő profiladatokat ellenőrzi; az online regisztráció kifejezetten kívül esik a hatókörön. |
| A korábbi UAT-02 háromfős helyi győzelmet kért, miközben az előfeltétel „bejelentkezett tesztfiókról” szólt; nem mondta meg, melyik résztvevő adja a profilt. | A demóprofil és a három helyi játékos szerepe külön szerepel; a közös mérés eredménye külön jegyzőkönyvbe kerül. |
| A sikeres és téves kihívási esetek véletlenszerű kiosztástól függhetnek, és PIN-kódot kérnek. | A lépések előírják a bemondás és tényleges kártya összevetését; a PIN csak a futtatáshoz kell, a jegyzőkönyvbe nem kerülhet. A tesztelő ne szerkessze közvetlenül a mentett állapotot. |
| A ranglista tesztje összekeverte a ranglista megjelenítését és a parti utáni jutalom ellenőrzését. | A két eredményt külön kell rögzíteni; a parti utáni profil/ranglista változás nem tekinthető igazoltnak pusztán az eredményablakból. |
| A szabad szöveges persona-visszajelzés könnyen emberi elégedettségnek tűnhet. | Minden persona-másolat egyértelműen „AI-szimulált” címkét visel; a valódi használhatósági értékeléshez valódi tesztelők visszajelzése szükséges. |

## Persona-visszajelzés értelmezése

Az egyes persona-másolatokban található visszajelzés az adott szerep
szempontjai szerint megfogalmazott, szimulált megfigyelés. Nem közvetlen
felhasználói idézet, nem elégedettségi pontszám és nem statisztikai minta.
Részletes lépésenkénti bizonyíték: [`THREE-PLAYER-MATCH-REPORT.md`](THREE-PLAYER-MATCH-REPORT.md).
