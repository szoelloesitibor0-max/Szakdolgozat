# Háromfős helyi parti – tesztjegyzőkönyv

## Környezet

| Adat | Érték |
|---|---|
| Dátum | 2026-12-16 |
| Alkalmazás | `release\Svindli-Portable-0.0.0.exe` |
| Verzió / commit | 0.0.0 / `a9ac02c5a3d301a5f6b8e119915314cf0197658a` |
| Mód | Helyi, közös eszközön játszott háromfős parti |
| Helyek | Ági UAT, Bence, Csilla |
| Hitelesítés | Mindhárom helyhez külön PIN tartozott; a PIN-értékek nem kerültek rögzítésre |
| Teszt jellege | Automatizált UI-vezérlésű szimuláció; nem emberi játékosi visszajelzés |

## Eredmény

A parti eredményablaka a 15 perces játékidő lejárta után **Bencét** nevezte meg győztesként. Nem ürült ki játékos keze: a képernyőn látható szabály szerint a legkevesebb megmaradt lappal rendelkező játékos nyert. A mentett eredmény Ági UAT profilján vereségként jelent meg.

| Mutató | Eredmény |
|---|---:|
| Kezdő játékos | Bence |
| Befejezett lépések | 13 |
| Megkezdett körök | 2 |
| Sikeresen átment blöffök | 2 |
| Sikeres „Svindli!” kihívások | 1 |
| Végső kézméretek | Ági UAT: 12, Bence: 6, Csilla: 7 |
| Dobóhalom a lezáráskor | 7 lap |
| Győztes | Bence – időlejáratkor a legkevesebb kézben tartott lap |

## Megfigyelt játékmenet

- Mindhárom játékos külön helyi helyet használt, saját PIN-nel; a körök és a kihívási válaszok a helyi PIN-kéréseken keresztül haladtak.
- A parti során igaz bemondások és hamis bemondások is történtek.
- Egy hamis bemondást Csilla sikeresen kihívott. A képernyő felfedte a lapot, a kihívás sikeres lett, és a dobóhalom a bemondóhoz került.
- Két további hamis bemondás kihívás nélkül maradt; az eredményablak két sikeresen átment blöfföt jelzett.
- A parti nem kézürítéssel, hanem a játékidő lejártával zárult. A győztest a megmaradt lapok száma alapján határozta meg.

## Korlátok

Ez a futás egyetlen, véletlenszerűen kiosztott lapokkal lejátszott partit dokumentál. Nem bizonyítja minden játékállapot vagy minden kihívási sorrend helyes működését. A persona-nevek tesztadatok; a futás nem tekinthető három ember által végzett játékosi elfogadásnak. Jelszó- és PIN-értékeket szándékosan nem rögzítettünk.
