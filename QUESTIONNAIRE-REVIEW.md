# UI-VALIDATION és UAT kérdőívek – felülvizsgálat

## Összefoglaló

A két dokumentum szerepköre jól elkülönül: a `UI-VALIDATION.md` fejlesztői átadási ellenőrzőlista, a `UAT.md` pedig felhasználói szintű, végigjátszási forgatókönyv. A hordozható offline builden végzett szimulált futások megerősítették, hogy a fő sikeres utak követhetők és a várt jutalmak, profiladatok, bolt- és ranglista-visszajelzések megfigyelhetők. A kitöltött persona-jegyzőkönyvek automatizált UI-futtatások; nem emberi visszajelzések és nem jelentenek emberi átvételi döntést.

## UI-VALIDATION.md

**Ami jól működik**

- A fejlesztői kézi átadást kód- és felületellenőrzéssel együtt kezeli, és külön választja az UAT-tól.
- A státuszokhoz bizonyítékot kér, a kódkeresés pedig reprodukálható parancsot ad.
- A sikeres profil-, bolt- és kártyahátlap-folyamatok ténylegesen ellenőrizhetők voltak a hordozható alkalmazásban.

**Pontosítandó**

- A V-05 egy pontba vonja össze a betöltést, üres állapotot, hibát és rendezést. Ezek külön státuszt és külön adat-előfeltételt igényelnek. A jelen futásban csak a feltöltött ranglista volt ellenőrizve.
- A V-06 „releváns metódusai” és „hibák nem tűnnek el csendben” megfogalmazás túl tág. Sorolja fel a vizsgálandó műveleteket, a hiba kiváltásának módját és a várt látható üzenetet. E futásban a szándékosan kiváltott mentési és vásárlási hibák nem voltak ellenőrizve.
- A V-01 AI-döntéseinek ellenőrzése nem bizonyítható pusztán a nehézség UI-beli kiválasztásával. Válassza külön az állapot mentésének ellenőrzését, az AI-szolgáltatás kódvizsgálatát és a tényleges viselkedési tesztet.
- A V-07 „felhasználónak látható felületek” keresését érdemes konkrét fájl- vagy fordítási körre szűkíteni; a teljes `src/app` keresés önmagában nem bizonyítja, hogy egy szöveg megjelenik-e a felületen.
- A V-09 nevezze meg az elvárt hibaforgatókönyveket és azt, melyikhez `role="alert"` vagy `role="status"` szükséges.

## UAT.md

**Ami jól működik**

- Konkrét lépéseket, előfeltételeket és mérhető eredményeket ad; a 15 érme / 15 pont, a statisztika és a nyerési arány ellenőrizhető.
- Előírja a külön tesztfiókok használatát, és kifejezetten tiltja a jelszó vagy PIN jegyzőkönyvezését.
- A sikeres és téves kihívás külön forgatókönyvben, továbbhaladási és azonnali kihívási ággal szerepel.

**Pontosítandó**

- Az UAT-02 a kezdő játékos mellett az osztó megfigyelését is kéri, de nem határozza meg, hol látható az osztó. Adjon meg egy megfigyelhető UI-elemet vagy vegye ki az elvárást.
- Az UAT-02 győzelmet kíván, az UAT-05 pedig legalább 10 érmét. Rögzítse a sorrendi függőséget, vagy adjon meg külön fiók-előkészítési lépést arra az esetre, ha a tesztelő veszít.
- Az UAT-03 és UAT-04 lépései nagyrészt párhuzamosak. Egy közös, négy kombinációt felsoroló táblázat (igaz/hamis bemondás × tovább/azonnali kihívás) csökkentené az eltérések kockázatát.
- A kártyák véletlenszerű kiosztása miatt a kívánt igaz vagy hamis bemondás előállítása nem garantált. Írjon le egy újrapróbálási szabályt vagy biztosítson tesztfixture-t; a mentett játékállapot közvetlen módosítását továbbra is tiltsa.
- Az UAT-06-nál rögzítse, hogy a ranglista milyen kezdő adatokkal és milyen frissítési határidővel vizsgálandó.
- A három persona külön fiókkal végzett tesztje önmagában nem három független emberi UAT. A sablon és a jegyzőkönyv külön jelezze az automatizált/szimulált futást, és ne sugalljon emberi elfogadást.

## Értékelés a kitöltött futások alapján

Mindhárom helyi fiók regisztrációja, győzelmi jutalma, boltban végzett hátlapvásárlása és -felszerelése, valamint ranglista-bejegyzése megfigyelhető volt. A kihívási folyamat mind a négy ágát teszteltük a külön persona-futások során. A fejlesztői listában a ranglista üres/hibaállapota, a teljes rendezés, valamint a mentési és vásárlási hibautak nem kaptak teljes futtatást, ezért ezeket a kitöltött validáció nem jelöli megfeleltnek.

## Javasolt fenntartási szabály

Az eredeti `UAT.md` és `UI-VALIDATION.md` maradjon üres mesterpéldány. Minden végrehajtás külön másolatot kapjon dátummal, buildazonosítóval, fiókazonosítóval (titok nélkül), bizonyítékkal és végrehajtó típusával. A szimulált personaeredményt ne keverjük emberi UAT-jóváhagyással.
