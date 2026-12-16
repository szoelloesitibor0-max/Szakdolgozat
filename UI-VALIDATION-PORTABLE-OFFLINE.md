# UI-validációs ellenőrzőlista – Svindli

## Cél és végrehajtás

Ez az ellenőrzőlista a fejlesztői validációt dokumentálja. Azt vizsgálja, hogy
a szolgáltatásokban elkészült funkciók ténylegesen elérhetők-e a felületről,
a visszajelzések megfelelnek-e a működésnek, és nem maradtak-e fejlesztésközi
maradványok. Kódvizsgálattal és az alkalmazás felületének kipróbálásával
tölthető ki, nem helyettesíti a felhasználói átvételi teszt (UAT)
végigjátszási forgatókönyveit.

A státuszokat csak az ellenőrzés tényleges elvégzése után töltsd ki:
**Megfelelt**, **Nem felelt meg** vagy **Nem végrehajtott**. A felhasználói
folyamatokat elkülönített tesztkörnyezetben ellenőrizd.

## Ellenőrzőlista

| # | Ellenőrzési pont | Ellenőrzés módja / elvárt eredmény | Státusz | Bizonyíték / megjegyzés |
|---|---|---|---|---|
| V-01 | AI-nehézség kiválasztása | A Lobbyban elérhető a könnyű, közepes és nehéz fokozat, a választás látható, az új parti állapotában tárolódik, és az AI döntései megkapják a kiválasztott fokozatot. | Megfelelt | A hordozható alkalmazás Lobbyjában mindhárom fokozat megjelent. A Nehéz kiválasztása után az új játék mentett állapotában `aiDifficulty: "hard"` szerepelt; a forráskód-ellenőrzés megerősítette, hogy az AI-szolgáltatás ezt az értéket használja. |
| V-02 | Bolt – vásárlás | A felhasználó a felületről kezdeményezhet vásárlást, siker esetén frissül az egyenleg és a feloldott tárgyak listája, hiba esetén érthető üzenet jelenik meg. | Megfelelt | Három elkülönített tesztfiók megvásárolta a 10 érmés zöld geometrikus hátlapot; mindegyiknél az egyenleg 15-ről 5-re csökkent és a tárgy feloldódott. Vásárlási hibaágat nem váltottunk ki; a státusz a sikeres vásárlási folyamatra vonatkozik. |
| V-03 | Bolt – felszerelés | A feloldott tárgy felszerelhető, a kiválasztott háttér vagy kártyahátlap megjelenik az új játékban. | Megfelelt | Mindhárom fióknál felszereltük a zöld hátlapot; egy új parti 21 rejtett lapján a `cardback-back-green` osztály jelent meg. |
| V-04 | Profil-jutalmak | A befejezett helyi parti helyi győzelmi jutalma és eredménye megjelenik a Profilban. Győzelem esetén 15 érme és 15 pont jár, a változás frissítés vagy újbóli belépés után is megmarad. | Megfelelt | A három külön UAT-fiók helyi győzelmi eredményénél 15 érme és 15 pont került jóváírásra; a Profilban az eredmények és statisztikák frissültek, újratöltés után is megmaradtak. |
| V-05 | Ranglista | A ranglista a mentett ranglistaadatokat jeleníti meg, ellenőrizd a betöltési, üres és hibaállapotot is. A lista rendezése feleljen meg a pontszám szerinti csökkenő sorrendnek. | Nem végrehajtott | A feltöltött ranglista betöltődött és mindhárom UAT-fiók a 4. helyen, 15 ponttal jelent meg. Az üres állapotot, a betöltési hibát és a teljes lista sorrendjét célzottan nem teszteltük; ezekről nem vonható le megfelelőségi következtetés. |
| V-06 | Szolgáltatás–UI összekötés | A releváns szolgáltatásmetódusokhoz tartozik elérhető felületi művelet vagy megjelenített adat. Az eredménymentési és vásárlási hibák nem tűnnek el csendben. | Nem végrehajtott | A sikeres vásárlás, felszerelés és eredménymentés felületi útja működött. Szándékosan előidézett mentési vagy vásárlási hibát nem futtattunk; a hibák nem csendes kezelését ezért nem igazoltuk teljesen. |
| V-07 | Sablon- és fejlesztői szövegek | Keresd át a felhasználónak látható felületeket próbaszövegek, TODO/FIXME jelölések, hibás helyőrzők és már nem aktuális MVP-figyelmeztetések után; ilyen ne jelenjen meg a kész felületen. | Megfelelt | A `src/app` kódkeresése nem talált `TODO`, `FIXME`, `alert(`, `confirm(` vagy `prompt(` találatot; a tesztelt felületen nem jelent meg fejlesztői helyőrző. |
| V-08 | Natív böngészőablakok | Kódkereséssel és a fő felhasználói folyamatok kipróbálásával ellenőrizd, hogy nincs `alert()`, `confirm()` vagy `prompt()`, a tájékoztatás és megerősítés az alkalmazás saját felületén történik. | Megfelelt | A kódkeresés nem talált natív ablakfüggvényt. A hibás PIN üzenete az alkalmazás saját felületén jelent meg. |
| V-09 | Hibajelzések ellenőrzése | A fontos hibák látható, érthető módon jelennek meg; ellenőrizd a `role="alert"` / `role="status"` jelölést. | Megfelelt | A hibás PIN-hez látható `role="alert"` üzenet jelent meg. A forrásban a fontos hiba- és státuszüzeneteknél elérhető `alert` / `status` szerepek találhatók; a jutalom visszajelzése státuszüzenetként jelent meg. |

## Forráskód-ellenőrzés

A projekt gyökeréből futtatható keresés:

```powershell
rg -n "TODO|FIXME|alert\(|confirm\(|prompt\(" src/app
```

A találatokat kézzel kell értékelni: egy hibaüzenetben szereplő „később” szó
például nem feltétlenül sablonmaradvány. A `alert`, `confirm` vagy `prompt`
szövegére nincs találat az elvárt eredmény; a próbaszövegeknél pedig minden,
felhasználó által látható találatot kontextusban kell ellenőrizni.

## Validációs jegyzőkönyv

| Validáció dátuma | Ellenőrző neve | Commit / verzió | Összesítés (megfelelt / nem felelt meg / nem végrehajtott) |
|---|---|---|---|
| 2026-12-16 | Szimulált fejlesztői ellenőrzés (Copilot; nem emberi átadás) | 0.0.0 / `a9ac02c5a3d301a5f6b8e119915314cf0197658a` | 7 megfelelt / 0 nem felelt meg / 2 nem végrehajtott |

**Nem megfelelő pontok / hibajegyek:**

V-05: ranglista üres és hibaállapota, illetve a teljes sorrend nem lett célzottan tesztelve. V-06: szándékosan előidézett vásárlási és eredménymentési hibák nem lettek tesztelve.