# Mozaik – a demó adatkezelése és az éles rendszer feltételei

A demóban kizárólag kitalált adatokat használjunk. A szerepek ugyanabban a böngészőfülben szabadon válthatók. A felület bemutatja, hogy melyik szereplőnek mire van szüksége, de a böngésző birtokosa technikailag a teljes helyi állapothoz hozzáfér. Ezért a felület önmagában nem igazolja az éles rendszer GDPR-megfelelését.

## Mi történik most az adatokkal?

| Művelet | Kezelt adatok és cél | Láthatóság és megőrzés |
| --- | --- | --- |
| Belépés | A közös demójelszót a böngésző ellenőrzi. | Csak a sikeres belépés jelzése (`mozaik:demo-open`) kerül a fül munkamenettárába. A kilépés törli a jelzést, a próbaadatokat nem. |
| Böngészés | Nyelv és megjelenés; a kedvencekhez csomagazonosítók. | A beállítások a böngésző helyi tárában (`mozaik:preferences`) maradnak a törlésig. A kedvencek a munkamenet részei. Nincs hirdetési vagy analitikai követőkód. |
| Szolgáltatói jelentkezés | Cégnév, szolgáltató, székhely, szolgáltatási cím és opcionális GPS-koordináták, régió, kapcsolattartó e-mail-címe és kötelező +36-os telefonszáma. | Az admin a jelentkezésből, a partnerkártyáról és a rendelésből is eléri a számot. A vendég csak a saját visszaigazolt foglalásánál láthatja. A telefonhivatkozás az eszköz tárcsázójában nyílik meg. Az NTAK-azonosító csak helyi minta előtöltését indítja, külső lekérés nincs. |
| Navigáció | A helyszín koordinátái vagy a szolgáltatási cím. | A vendég a program helyszínét látja, a külön rögzített székhelyet nem. A Google Térkép csak a hivatkozás megnyitásakor kapja meg az úti célt. Nincs automatikus geokódolás vagy helymeghatározás. |
| Naptárba mentés | Visszaigazolt hétvége címe, dátuma, programjai, helyszínei és útvonallinkjei. | A Google Naptár csak a link megnyitásakor kapja meg az esemény adatait. Az `.ics` helyben készül, egyedi eseményazonosítója a rendelés azonosítójából és létrehozási idejéből áll. A vendég neve, elérhetőségei és megjegyzése egyik exportba sem kerülnek. A már lementett eseményt a demó nem törli. |
| Felajánlás | Publikus cím és feltételek magyarul és angolul. | A fordító csak egy szöveget és a forrásnyelvet kapja. Helyi szótárat és – ha már rendelkezésre áll – a böngésző helyi fordítóját használja. Személyes adat ne kerüljön a nyilvános ajánlatba. |
| Adminisztráció | Megtekintett elemek azonosítói, a rendelések kézi sorrendje, saját borítókép. | Csak a helyi munkamenetben. A böngésző a képet újrakódolja, az eredeti fájlt nem menti. Kizárólag bemutatásra szánt képet használjunk. A szolgáltatói segítség idején látható, melyik partner adatait módosítjuk. |
| Megrendelés | Név, e-mail, opcionális telefonszám és megjegyzés, a csomag és a válaszok pillanatképe. | A vendég a saját rendeléseit látja. Az admin az összeset. A partner a saját tételeit, a vendég elérhetőségét csak a teljes visszaigazolás után látja. A megjegyzést nem kapja meg. |
| Rendelési napló | Az esemény típusa és ideje, válasznál szolgáltatóazonosító, visszavonásnál szerepkör. | Az admin a teljes előzményt látja. A vendég csak a saját, a szolgáltató csak az érintett rendeléseket éri el. A szolgáltató számára a többi partner neve a naplóban rejtve marad. Az indoklás az elutasító partner, az admin és a vendég számára látható. A napló a munkamenettel együtt törlődik. |
| Marketing | Külön, alapból üres jelölőnégyzet, a választás időpontja az adott rendelésen. A foglalási feltételek ettől függetlenek. | A CSV tartalmazza a rendelés azonosítóját, az érkezést, a csomagot, az állapotot és a bruttó összeget. Nevet, e-mailt és időbélyeget csak kifejezett opt-in esetén. Telefonszámot és megjegyzést soha. Az azonosító miatt az exportot ne kezeljük anonim adatként. |

A beállításokon kívül a módosított állapot a fül `sessionStorage` tárában (`mozaik:v2`) él a munkamenet végéig vagy törlésig. Letiltott tárhely esetén a változások csak a memóriában maradnak. A böngésző visszaállíthatja a munkamenetet. A PWA offline gyorsítótára a statikus alkalmazásfájlokat tárolja; nem kap rendelési adatokat. A demó nem küld e-mailt vagy CRM-kérést.

## Amit be lehet mutatni

1. **Vendég → Megrendelés.** Nyisd le a tájékoztatót. A foglalási feltételek elfogadása elég a rendeléshez; a marketing külön döntés. Az adatkezelési szöveg a partnerregisztrációnál is megnyitható.
2. **Profil → Adatvédelem.** A JSON-letöltés az aktív mintavendég kedvenceit és rendeléseit tartalmazza. A visszavonás az aktuális vendég minden korábbi demórendeléséről eltávolítja a marketingengedélyt. A rendelés ettől érvényes marad.
3. **Admin → Rendelések → CRM-export.** Az új exportból a visszavont elérhetőségek kimaradnak. A letöltött CSV és JSON külön fájl: korábbi példányaikat a felület nem tudja visszavonni vagy törölni.
4. **Adatvédelem → Helyi adatok törlése.** Megerősítés után az összes szerep módosítása törlődik az adott fülből, a nyelv és a téma beállítása is törlődik az eszközről. Az eredeti fiktív minták újra megjelennek. A **Demó alaphelyzetbe** csak a munkamenetet állítja vissza.

## Élesítés előtt

- **Adatgazda és jogi felelős:** rögzítsék az üzemeltető, a szolgáltatók és az adatfeldolgozók szerepét. Célonként jelöljék meg a jogalapot, a szükséges mezőket, a címzetteket, a megőrzést és a törlési szabályokat. A kétnyelvű tájékoztatóba kerüljenek az adatkezelő tényleges elérhetőségei, a joggyakorlás és a panasz útja. Vizsgálják meg a hatásvizsgálat szükségességét.
- **API és azonosítás:** a bejelentkezett fiók, a szolgáltatói tagság és a művelet alapján ellenőrizni kell minden rekordhoz való hozzáférést. A szerver eleve csak a szükséges mezőket adja vissza. A szolgáltatói nézetbe lépéshez külön adminjog, naplózott kezdeményező, célpartner, művelet és lezárás tartozzon. Az olvasottság adminfiókonként legyen külön tárolva. Két különböző partnerrel és vendéggel is teszteljük, hogy az idegen rendelés lekérése és módosítása sikertelen.
- **Adatkezelési műveletek:** a szerver külön rögzítse a hozzájárulás célját, a szöveg verzióját, az időpontot és a visszavonást. A visszavonás jusson el a CRM-be, a függő marketingküldések is álljanak le. Készüljön ellenőrizhető folyamat a hozzáférésre, helyesbítésre, törlésre, korlátozásra, adathordozhatóságra és tiltakozásra. A mentésekből visszaállított adatokra is alkalmazni kell a megőrzési döntéseket.
- **Üzemeltetés és külső kapcsolatok:** a GCP, a későbbi saját szerver, a levelező, a CRM, az NTAK és a fordítószolgáltató adatáramlását külön dokumentáljuk. Ellenőrizni kell a szerződéseket, adattovábbításokat, a naplózás célját, idejét és hozzáféréseit. Titkosított átvitel és tárolás, incidenskezelés, exportnapló és szabályozott mentés szükséges. A fordító kulcsa szerveroldali, a kimenő kérés kizárólag a nyilvános szöveget és a nyelvpárt tartalmazza.

Tervezési hivatkozás: [GDPR, hivatalos magyar szöveg (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/2016/679/oj/hun), különösen az 5–7., 12–22., 25., 28., 32–35. és 44. cikk.
