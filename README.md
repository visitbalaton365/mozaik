# Mozaik · DIMOP 0005

Balatoni turisztikai csomagkészítő. A szolgáltató a szabad szobáit vagy programjait ajánlja fel, az admin ellenőrzi a csomagjavaslatot, a vendég pedig egy helyen követi a partnerek válaszait.

A **kétnyelvű UI-demó** magyarul és angolul is használható. A felület kizárólag helyi mintaadatokkal működik. Nincs szüksége API-ra, Firebase-projektre vagy felhasználói fiókra. A profilváltás bemutatófunkció, nem jogosultság-ellenőrzés. Nem indul valódi foglalás, fizetés, e-mail, NTAK-, SSO-, CRM- vagy AI-hívás. Csak mintaadatokat használj.

## Indítás

A repó gyökeréből, Node.js 22.14+ és npm használatával (tesztelt környezet: Node 24):

```sh
npm ci
npm run dev
```

Nyisd meg a Vite által kiírt címet (alapesetben http://localhost:5173). A szereplők ugyanabban a böngészőfülben dolgoznak. Az állapot frissítéskor megmarad a `sessionStorage`-ban, amennyiben a böngésző engedi. Jobb felül a profilmenü **Demó alaphelyzetbe** pontja visszaállítja a mintát.

- **Küldhető demó:** `npm run demo` elkészíti a `dist/Mozaik_demo.html` fájlt. Letöltés után közvetlenül megnyitható böngészőben, a képek és betűkészletek is benne vannak. Ez a fájl nem telepíthető PWA-ként.
- **Telepíthető alkalmazás:** `npm run build`, majd `npm run preview`. Nyisd meg a helyi címet, majd válaszd a lábléc **Alkalmazás telepítése** gombját vagy a böngésző menüjét. iOS-en Safari → Megosztás → Főképernyőhöz adás. Első betöltéskor a service worker helyben tárolja az alkalmazás fájljait. A PWA-hoz localhost vagy HTTPS kell.
- **Hosztolás:** a `firebase.json` a `frontend/dist` mappát szolgálja ki a webhely gyökerében. Ugyanez a statikus tartalom saját HTTPS-szerveren is kiszolgálható. Ne gyorsítótárazd hosszú időre az `index.html` és `sw.js` fájlt. Nincs rögzített GCP-projekt vagy automatikus GCP-élesítés.

## GitHub Pages – automatikus demó

A [bemutató](https://visitbalaton365.github.io/mozaik/) forrása a [Mozaik · GitHub Pages workflow](.github/workflows/pages.yml). A [Settings → Pages](https://github.com/visitbalaton365/mozaik/settings/pages) oldalon egyszer kell a **Build and deployment → Source → GitHub Actions** lehetőséget választani. Nem kell sablon, feltöltött HTML, saját token vagy Firebase-kulcs.

- A `feat/mozaik-ui-demo` ágra küldött commit indítja a bemutató frissítését. A workflow a beolvasztás után a `main` ágon is fut. A két ág egyetlen demóoldalra publikál, ezért beolvasztás után zárjuk le a demóágat. Más ágról és pull request eseményre nem indul közzététel.
- A [futás](https://github.com/visitbalaton365/mozaik/actions/workflows/pages.yml) Node 24-gyel, a gyökérben lévő lockfájlból telepít. Lefuttatja az egységteszteket, lefordítja a frontendet, majd a lefordított alkalmazást Chromiumban is ellenőrzi. Csak sikeres ellenőrzés után teszi közzé a `frontend/dist` tartalmát. A backend, a dokumentáció és az önálló HTML nem része a Pages-csomagnak.
- Az útvonalat a Pages címéből kapja meg a Vite és a Playwright (`MOZAIK_BASE_PATH`, itt `/mozaik/`). A normál helyi build alapútvonala továbbra is `/`. Helyi reprodukcióhoz állítsd be a változót a build és az E2E-teszt előtt is. Az `npm run demo` parancsot a változó nélkül futtasd.
- Ha a Pages csak az első futás után lett engedélyezve, a futás oldalán válaszd a **Re-run jobs → Re-run all jobs** menüpontot. Ha a GitHub az ágat utasítja el, ellenőrizd a **Settings → Environments → github-pages → Deployment branches and tags** szabályait. A kézi **Run workflow** indítás akkor érhető el, amikor a workflow már az alapértelmezett ágon is szerepel.

## Belépés, útvonal és naptár

A nyitóoldal a bemutató közös jelszavát kéri közvetlenül megnyitott csomag- és adminlinkeknél is. Belépés után a kért oldal nyílik meg. A fül újratöltéskor megjegyzi a belépést. A **Profil → Kilépés a demóból** visszazárja a bemutatót, a próbarendelések megmaradnak. A jelszó ellenőrzése a böngészőben történik, a forrás nyilvános. Ez csak a véletlen megnyitás ellen szolgál.

- **Szolgáltatói regisztráció → NTAK-minta betöltése** vagy **Szolgáltató → Adatlap:** a szolgáltatási cím a vendég úti célja, a céges cím a székhely. Egyezés esetén elég egy jelölőnégyzet. Az admin mindkettőt látja és keresheti. A helyszínhez GPS-koordinátapár adható meg ponttal vagy vesszővel. Címmódosításkor a korábbi koordináták törlődnek. A címek és a térképpontok fiktív minták; a Google Maps automatikus címlekérése még nincs bekötve.
- **Vendég → Csomag részletei / Foglalásaim:** a térképtűs **Navigáció** a program saját helyszínére indít útvonaltervezést a Google Térképen. Elsőként a koordinátákat használja, ezek hiányában a teljes szolgáltatási címet. A foglalás a szolgáltató legutóbb mentett helyszínét mutatja, az ár és a feltételek a megrendeléskor rögzített értékek maradnak.
- **Foglalásaim → Gastro Bringa hétvége → Naptárba mentés:** a már visszaigazolt mintán azonnal kipróbálható. A **Google Naptár** előre kitöltött eseményt nyit, a **Naptárfájl letöltése (.ics)** internet nélkül is működik. A teljes péntek–vasárnapi hétvége egy esemény, helyszíne a szállás. A leírásban szerepelnek a programok, az időpontok, a címek és a navigációs linkek. A mentett esemény egyszeri másolat, később nem frissül automatikusan.

## Gyors körbevezetés

- **Fejléc:** a kis zászló a célnyelvet mutatja. A nap/hold gombbal váltható a világos és sötét mód. Elsőre a rendszer témája érvényesül. A nyelv és a kézzel kiválasztott téma újratöltés után is megmarad.
- **Szolgáltató → Adatlap:** az **Új termék** ablakban töltsd ki a nettó vagy a bruttó árat, majd válassz áfakulcsot. Például 10 000 Ft nettó és 27% mellett a bruttó 12 700 Ft. A legutóbb szerkesztett összeg a kiindulópont. A 0% és az alanyi adómentesség (AAM) külön opció. A meglévő termék áfakulcsának módosítása megtartja a bruttó árat és a korábbi rendelések pillanatképét. A mintakulcsok szemléltetnek, a rendszer nem végez adóbesorolást.
- **Szolgáltató → Új felajánlás:** a Magyar fülön írd a feltételekhez: „20% előleg szükséges. Ingyenes parkolás.” Az English fülön megjelenik az angol változat. Mindkét irány működik. Kézi javítást csak megerősítés után ír felül az újrafordítás. A cím és a feltételek mindkét nyelven kötelezők. Az admin a csomag címét és bevezetőjét szintén két fülön szerkesztheti.
- **Fordítás:** a `frontend/src/demo/translate.ts` helyben kezeli a mintamondatokat, azon túl a böngésző már elérhető nyelvi modelljét használhatja. Ismeretlen szövegnél, modell hiányában kézi kiegészítést kér. A Google Translate API még nincs bekötve. Később az `OfferTranslator` felület mögé kerülhet a szerveres megoldás.
- **Szolgáltató → Rendelések:** három megjelölt mintát találsz a HullámKertnél. Az egyiknél már csak a szállás válasza hiányzik. A másik kettő visszaigazolt és elutasított. A minták egy későbbi hétvége készletét használják. A vendég a saját mintafoglalását látja. A lapozható táblázatban keress a csomag nevére vagy rendelésazonosítóra, szűrj időpontra, állapotra és **Saját válasz → Válaszra vár** értékre. A sorra kattintva megnyílik a részletes kártya. Az elfogadás és az elutasítás is külön megerősítést kér, az utóbbihoz indok kell. A **Mégse** nem rögzít döntést.
- **Profil → Adatvédelem:** saját vendégadatok letöltése, önkéntes marketingengedély visszavonása, helyi törlés. A CSV-ben csak az engedélyezett rendeléseknél szerepel név és e-mail. A [demó adatkezelése és az élesítés feltételei](docs/adatvedelem.md) külön dokumentumban olvashatók.

## Hogyan áll össze az ajánlott sorrend?

A vendégoldali **Ajánlott** rendezés és az adminoldali pontszám ugyanazt a számítást használja. Az információs ikon mindkét oldalon megnyitja a magyarázatot.

1. Egy termék megjelenésszáma azoknak a jelenleg rendelhető csomagoknak a száma, amelyek tartalmazzák. Ugyanannak a terméknek a különböző hétvégi felajánlásai közös számlálóhoz tartoznak. Egy csomag egyszer számít, a mennyiségtől függetlenül. A keresés és a szűrők nem módosítják ezt a számot.
2. **Pontszám = a termékek átlagos megjelenésszáma − a kedvezményszázalékok számtani átlaga / 100.** Ha a szoba egy, a vacsora két aktív csomagban szerepel, a kedvezmények pedig 20% és 10%, akkor (1 + 2) / 2 − (20 + 10) / 200 = **1,35**. A termékek az áruktól függetlenül azonos súlyt kapnak. Teljesen ingyenes csomagnál egy egész pont a levonás, a kártyán „Ingyenes” jelzés látható.
3. A kisebb pontszám kerül előre. A rendezés a kerekítés előtti értékkel dolgozik; egyezéskor az előbbi hétvége, majd a csomagazonosító dönt. Az ár és dátum szerinti rendezés külön választható.
4. A javaslat, a szünetelő, a lejárt és a betelt csomag nem számít. Az értékek a pillanatnyi készletből származnak. A módosítások után a rendszer újraszámol, a határidőket 15 másodpercenként és az ablakba visszatérve is ellenőrzi. Például egy elutasítás után felszabaduló utolsó hely újra rendelhetővé teheti a csomagot.

## Adminisztráció kipróbálása

A jobb felső profilmenüben válts **Admin** szerepre. Keskeny kijelzőn az oldalak a menügomb mögött találhatók.

- **Csomagkezelés → Fel nem használt felajánlások:** a doboz csak a még foglalható, de aktív csomaghoz nem kapcsolt felajánlásokat számolja. A demóban két új ebéd és két már ismert termék másik hétvégéje szerepel. A **Csomag indítása** az adott tétellel nyitja meg a szerkesztőt. A termékválasztóban először a nulla megjelenésű termékek, utána a még fel nem használt felajánlások következnek. A **Szüneteltetés** megerősítése után frissül a számláló, a korábban leadott rendelések megmaradnak.
- **Csomagok → Javaslat ellenőrzése:** a „Séta és pihenés Tihanyban” javaslatnál próbáld ki a **Termékek hozzáadása** gombot. A külön ablakban keress a „VasMacska” névre, és add hozzá a vacsorát. Új csomag esetén típus, körzet és hétvége szerint is szűrhetsz, majd több tételt kijelölhetsz. Az első tétel rögzíti a hétvégét és alapból a körzetre szűr. A **Más körzetek bevonása** kapcsolóval hozzáadhatod az „Ebéd a déli parton” tételt Siófokról. Ellenőrizd, hogy elég idő marad-e az utazásra. A felülbírálás kizárólag erre a csomagra vonatkozik; az automatikus párosítás továbbra is helyi. A lista kiszűri a foglalt idősávokat és a nem elérhető felajánlásokat. A **Mégse** elveti a kijelölést. A szerkesztőben fel/le nyilakkal változtatható a sorrend.
- **Borítókép:** válassz a képek közül vagy tölts fel egy legfeljebb 8 MB-os JPG-, PNG- vagy WebP-képet. A böngésző átméretezi és JPEG-ként tárolja a képet a demó munkamenetében. Nézd meg az előnézetet és a közzétett csomagot is. A képek nem kerülnek szerverre vagy az eredeti HTML-fájlba.
- **Rendelési napló:** a megnyitott rendelésen az események időrendben láthatók a leadástól a döntéseken át a visszaigazolásig, elutasításig, visszavonásig vagy lejáratig. Az admin a szolgáltató neve alatti telefongombbal nyithatja meg a tárcsázót. A demóban ezek mintaszámok.
- **Rendelések:** az induló 13 mintarendelés között név, azonosító, e-mail, szolgáltató és csomag alapján kereshetsz. Az állapot, időpont és szolgáltató szűrő kombinálható. Az oszlopfejléc ismételt kattintásra megfordítja a rendezést. A **Határidő** oszlop növekvő rendezése a legsürgősebb függő ügyeket veszi előre. A **Kézi sorrend** nyilai a találatok között mozgatnak, a sorrend a munkamenetben megmarad. A sor vagy a végén lévő nyíl a teljes rendelést nyitja meg. A CRM-export az összes szűrt sort tartalmazza a kiválasztott sorrendben, oldaltól függetlenül.
- **Jelentkezések**, **Termékellenőrzések**, **Szolgáltatók:** külön oldalak. A piros pont az adott lista első megnyitásáig látszik, új elem érkezésekor visszatér. A megtekintés önmagában nem jóváhagyás. A demóhoz egy függő jelentkezés és egy ellenőrzésre váró termék tartozik.
- **Szolgáltatók:** keresés név, cég, e-mail, telefon, szolgáltatási cím vagy székhely alapján, szűrés régió és adatellenőrzés szerint. A 17 szolgáltatót tartalmazó táblázat és a rendeléslista 5, 10, 25 vagy 50 soronként lapozható. Kattints a szolgáltatóra a törzsadatokhoz, a termékekhez és a felajánlásokhoz. A **Szolgáltatói nézet** az adott partnerhez visz, az **Adminisztrátori segítség** sáv jelzi, kinek a nézetében dolgozol.

## Bemutató: Gastro Bringa hétvége

1. **Vendég:** nézd meg a hat előkészített csomagot, keress településre, szűrj időpontra, régióra vagy kategóriára. A szívvel mentheted a kedvenceket. Egy későbbi hétvégére már van nyilvános Gastro Bringa ajánlat.
2. **Profil → Szolgáltató:** a HullámKert Vendégháznál ellenőrizd az adatokat, majd válaszd az **Új felajánlás** gombot. Az első felkínált hétvégén hagyd meg a 10 szobát és a 20% kedvezményt. A feltételek szabadon szerkeszthetők (pl. külön egyeztetett előleg). Aktiváld a felajánlást.
3. **Ellenőrzés adminként:** a rendszer ugyanarra a hétvégére, a Balatonfüred–Tihany körzetben vacsorát és kerékpárbérlést talál. Nyisd meg a legfelső **Javaslat ellenőrzése** gombot. Nézd meg az előnézetet, szerkeszd a címet vagy a bevezetőt, majd **Jóváhagyás és közzététel**. A minta bevezető szöveg előre megírt. Az admin kézzel is összeállíthat és szüneteltethet csomagot.
4. **Profil → Vendég:** szűrj az első hétvégére, válaszd ki az újonnan közzétett csomagot, és küldd el a megrendelést a mintanévvel, a feltételek elfogadása után. A **Foglalásaim** oldalon három válaszra vársz.
5. **Profil → Szolgáltató → Rendelések:** nyisd meg a „Minta” jelölés nélküli új sort, fogadd el a saját részt, erősítsd meg, majd zárd be a részleteket. Az **Aktív szolgáltató** listában válts előbb a VasMacska Étteremre, majd a KékÖböl Bringakölcsönzőre. A név melletti feladatszám mutatja, hol vár még válasz. Két igen után a foglalás még függőben van.
6. **Vendég → Foglalásaim:** a harmadik igen után jelenik meg a végleges visszaigazolás. Az admin a Rendelések oldalon CSV-t tölthet le a szűrt listáról. Egy második próbán teszteld az indokolt elutasítást vagy a függő rendelés visszavonását.

**Szolgáltatói regisztráció:** a Szolgáltatóknak oldalon az `MA00000001` demóazonosító és az **NTAK-minta betöltése** előtölti a szerkeszthető adatokat. A telefonszám kötelező. A fix +36 után 8 vagy 9 számjegyet adj meg; a bemásolt +36 vagy 06 előtag nem duplázódik. Az **Adatlap** oldalon a szám később módosítható. Az admin a Jelentkezések oldalon hagyja jóvá a szolgáltatót, majd a Termékellenőrzések alatt az új termékeket.

### A mintaszámítás

| Tétel | Mennyiség × egységár | Összeg |
| --- | ---: | ---: |
| Szoba (42 000 Ft/éj, 20% kedvezmény) | 2 × 33 600 Ft | 67 200 Ft |
| Kétfogásos vacsora | 2 × 11 000 Ft | 22 000 Ft |
| Kerékpár szombatra | 2 × 6 000 Ft | 12 000 Ft |
| **Teljes ár két főre** | **118 000 Ft helyett** | **101 200 Ft** |

A minta hat gördülő péntek–vasárnapi időponttal, két főre, egy szobával és két éjszakával dolgozik. Az azonos körzetet adatok határozzák meg, GPS nélkül. Az automatikus sablonhoz szállás, vacsora és kerékpár kell. Kézi csomagban az ebéd és vacsora külön időpontban szerepelhet. A demó egy egész hétvégére vállalt szobakeretet kezel.

Az árak bruttó összegek. A 20%-os kedvezménnyel két éjszakára a szállás bruttó 67 200 Ft. A példában 5% áfával ebből 64 000 Ft a nettó összeg és 3 200 Ft az áfa. A kalkulátor egész forintra kerekít, az áfa a bruttó és a nettó különbsége. Minden tétel saját kulccsal számol.

Tíz kerékpár mellett legfeljebb öt kétfős csomag foglalható. Ugyanaz a felajánlás több csomagban is közös keretet használ. A javaslat nem tart fenn helyet, a megrendelés igen. A rendelés az akkori árakat, tartalmat és feltételeket őrzi. Egy szolgáltató egyszer dönt az összes saját tételéről. A válaszadási határidő 24 óra vagy a legkorábbi értékesítési határidő, amelyik hamarabb eljön. Elutasítás, lejárat vagy visszavonás esetén minden függő keret felszabadul. Ez helyi szimuláció; nincs többfelhasználós készletkezelés.

## Felépítés

- `frontend/`: React, TypeScript, Vite, Tailwind CSS, shadcn/ui és Radix. A `src/components` alatt az Atomic Design szintjei: `atoms` (gomb, mező, dialógus), `molecules` (kártya, tétellista), `organisms` (fejléc, szerkesztő, rendelések), `templates` (oldalkeret). A `src/pages` tartalmazza a képernyőket.
- `frontend/src/demo/`: `seed.ts` a mintákhoz, `model.ts` az árazáshoz és ellenőrzéshez, `ranking.ts` az ajánlott sorrendhez és a felhasználás méréséhez, `actions.ts` az állapotváltásokhoz, `store.tsx` a munkamenethez és hash alapú navigációhoz. Újonnan létrehozott csomag linkje csak az adott demó-munkamenetben érvényes.
- `backend/`: önálló Node.js/TypeScript folyamat. A `GET /healthz` csak a folyamat állapotát jelzi. Nincs üzleti API vagy kapcsolata a demóval. A későbbi AI-szolgáltatás nem része ennek a kiadásnak.

## Adatbázis-választás

A `backend/.env.example` alapján készíts helyi `backend/.env` fájlt, vagy add át a szerver környezeti változóit. `npm run dev:api` indítja a szervert (alapértelmezés: 8080). Fordítás után: `npm start -w backend`.

| DB_TYPE | Adatforrás | Beállítások |
| --- | --- | --- |
| `firebase` (alapérték) | Firebase Admin / Cloud Firestore | GCP-n a szolgáltatás identitása, helyben Application Default Credentials vagy emulátor (`FIRESTORE_EMULATOR_HOST` és `GOOGLE_CLOUD_PROJECT`) |
| `mysql` | MySQL | `MYSQL_URL`, előzetesen létrehozott `providers` tábla: kis- és nagybetűt megkülönböztető `id` elsődleges kulcs, `company_id`, `name`, `region` |
| `mongodb` | MongoDB | `MONGODB_URI` és `MONGODB_DATABASE`, `providers` kollekció, szöveges `_id` |

A `backend/src/database/index.ts` csak a kiválasztott adaptert tölti be. Ismeretlen típus vagy hiányzó kötelező beállítás hibát ad. A `contracts.ts` szolgáltatói mintainterfésze: `providers.findById`, `providers.save` és `close`. Példa: `{id: "hullamkert", companyId: "ceg-1", name: "HullámKert Vendégház", region: "Északi part"}`. Az SDK-k és lekérdezések a három külön adapterkönyvtárban maradnak. A választó nem migrál és nem szinkronizál adatokat. A hitelesítő adatok csak a szerverre tartoznak.

## Ellenőrzés

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

A Vitest a párosítást, árakat, készletet, határidőket, jóváhagyást és adapterválasztást vizsgálja. Az adaptertesztekhez nincs szükség élő adatbázisra, adatbázis-műveleteket külső szerveren nem futtatnak. A Playwright a lefordított felületet használja, automatikusan indítja a preview szervert a 4173-as porton. Már telepített Chromiumhoz állítsd be a `CHROMIUM_PATH` változót. A forgatókönyvek a teljes foglalást, a mobilos partnerregisztrációt, az offline újratöltést, a témát, a nyelvváltást, a fordítást, az áfaszámítást, a mintaadatok láthatóságát és a hozzájárulás visszavonását fedik le. Az admin tesztjei a táblázatokra, az új tételek jelzésére, a szolgáltatói átlépésre és a saját borítós csomag közzétételére is kiterjednek.

## Arculat és források

A hullámos SVG-elválasztó referenciája a [VisitBalaton365 DMSZ](https://dmsz.visitbalaton365.hu/). A Mozaik jel a [VisitBalaton365](https://visitbalaton365.hu/) fejlécében található vitorlás motívum átdolgozása. A képek generált illusztrációk, a nevek és ajánlatok bemutatóadatok. A Wonder Unit Sans betűkészlet licence: [SIL OFL](frontend/public/fonts/OFL.txt). Az adaptált [shadcn/ui](https://ui.shadcn.com/) komponensek licence: [MIT](frontend/SHADCN-LICENSE). A projekt saját licence a [LICENSE](LICENSE) fájlban található.
