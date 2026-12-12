# Közös helyi háromjátékos parti – tesztjegyzőkönyv

## Mérési adatok

| Adat | Eredmény |
|---|---|
| Dátum | 2026-12-12 |
| Alkalmazás | `Svindli-Portable-0.0.0.exe`, 0.0.0, Windows x64 |
| Tesztadat | Külön, ideiglenes alkalmazás-adatprofil |
| Résztvevők | Demo játékos (Ági szimulált nézőpontja), Bence és Csilla |
| Mód | Helyi, közös eszközön játszott háromjátékos parti |
| Végrehajtás | Automatizált UI-vezérlés; kártyákat és kihívásokat a felületen választottunk, mentett játékállapotot nem módosítottunk |
| PIN | A szükséges PIN-eket a futtatás során adtuk meg; értékeik nem kerültek rögzítésre |

## Előre rögzített eseményformátum

Minden lerakásnál rögzítettük a játékost, a bemondást, a ténylegesen lerakott
lap értékét, valamint a kihívási választ és az eredményt. A „blöff” azt jelenti,
hogy a tényleges lapérték eltért a bemondástól. A lap színe is szerepel, de
nem befolyásolja a kihívás helyességét. Az első lapot nem lehet kihívni.

## Lépésnapló

| # | Játékos | Bemondás | Tényleges lap | Kihívási válasz / eredmény |
|---:|---|---|---|---|
| 1 | Bence | VII | VIII, zöld — blöff | Nem kihívható: első lerakás. |
| 2 | Csilla | VIII | király, tök — blöff | Bence kihívott; sikeres leleplezés, Csilla felvette a dobóhalmot; Demo játékos következett. |
| 3 | Demo játékos | VIII | VIII, piros — igaz | Csilla kihívott; téves kihívás, Csilla felvette a dobóhalmot; Demo játékos következett. |
| 4 | Demo játékos | IX | IX, makk — igaz | Csilla és Bence továbbment. |
| 5 | Bence | X | X, makk — igaz | Demo játékos és Csilla továbbment. |
| 6 | Csilla | alsó | alsó, zöld — igaz | Bence és Demo játékos továbbment. |
| 7 | Demo játékos | felső | felső, zöld — igaz | Csilla és Bence továbbment. |
| 8 | Bence | király | király, piros — igaz | Demo játékos és Csilla továbbment. |
| 9 | Csilla | ász | ász, tök — igaz | Bence és Demo játékos továbbment. |
| 10 | Demo játékos | VII | VII, makk — igaz | Csilla és Bence továbbment. |
| 11 | Bence | VIII | ász, makk — blöff | Demo játékos és Csilla továbbment. |
| 12 | Csilla | IX | IX, zöld — igaz | Bence és Demo játékos továbbment. |
| 13 | Demo játékos | X | X, tök — igaz | Csilla és Bence továbbment. |
| 14 | Bence | alsó | alsó, piros — igaz | Demo játékos és Csilla továbbment. |
| 15 | Csilla | felső | VIII, tök — blöff | Bence és Demo játékos továbbment. |
| 16 | Demo játékos | király | király, makk — igaz | Csilla és Bence továbbment. |
| 17 | Bence | ász | ász, piros — igaz | Demo játékos és Csilla továbbment. |
| 18 | Csilla | VII | VII, piros — igaz | Bence és Demo játékos továbbment. |
| 19 | Demo játékos | VIII | IX, piros — blöff | Csilla és Bence továbbment. |
| 20 | Bence | IX | X, zöld — blöff | Demo játékos és Csilla továbbment. |
| 21 | Csilla | X | X, piros — igaz | Bence és Demo játékos továbbment. |
| 22 | Demo játékos | alsó | felső, tök — blöff | Csilla és Bence továbbment. |
| 23 | Bence | felső | felső, piros — igaz | Demo játékos és Csilla továbbment. |
| 24 | Csilla | király | király, tök — igaz | Bence és Demo játékos továbbment. |
| 25 | Demo játékos | ász | ász, zöld — igaz | Csilla és Bence továbbment. |
| 26 | Bence | VII | VII, tök — igaz | Demo játékos és Csilla továbbment. |
| 27 | Csilla | VIII | VIII, makk — igaz | Bence és Demo játékos továbbment. |
| 28 | Demo játékos | IX | felső, makk — blöff | Csilla és Bence továbbment; a parti véget ért. |

## Eredmény és megfigyelt viselkedés

- A játék 28 lerakás és 4 megkezdett kör után ért véget; Demo játékos nyert.
- A partiállapot 7 sikeresen átment blöfföt és 1 sikeres „Svindli!” kihívást
  jelzett.
- A 2. lerakás sikeres kihívási eredménye megnevezte a dobóhalmot felvevő
  blöffölőt és a következő játékost.
- A 3. lerakás téves kihívási eredménye megnevezte a kihívót, aki felvette a
  dobóhalmot, és a következő játékost.
- Az első lerakás kihívási lehetőség nélkül maradt, összhangban a szabállyal.
- A győzelmi ablak 15 érme és 15 pont helyi jutalmat jelzett; a
  `rewardProcessed` mentett mező értéke igaz volt. A parti utáni Profil- és
  Ranglistaoldalt ebben a mérésben nem nyitottuk meg.

## Persona-visszajelzések – szimulált nézőpontok

| Persona / ülés | Megfigyelés |
|---|---|
| Ági / Demo játékos | A PIN-kérés a soron következő játékos nevét mutatta; a kihívás eredményablaka a következő játékost is megnevezte. Ez a felületi visszajelzés megfigyelése, nem emberi használhatósági értékelés. |
| Bence | A kihívás kimenetele egyértelműen megkülönböztette a sikeres leleplezést és a téves kihívást; a dobóhalomért felelős játékost az üzenet megnevezte. |
| Csilla | A kihíváshoz PIN és külön döntés tartozott; a pontos lap a felfordításkor lett látható. A parti közben nincs teljes lépéstörténet, ezért a külső jegyzőkönyv hasznos volt. |

Ezek a megjegyzések a tesztben látott UI-állapotokból megfogalmazott,
AI-szimulált szerepnézőpontok. Valódi tesztelői visszajelzést és elfogadási
döntést nem helyettesítenek.
