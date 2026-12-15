# Mozaik · DIMOP 0005

Balatoni turisztikai csomagkészítő. A szolgáltató a szabad szobáit vagy programjait ajánlja fel, az admin ellenőrzi a csomagjavaslatot, a vendég pedig egy helyen követi a partnerek válaszait.

Ez az első, magyar nyelvű **UI-demó**. A felület kizárólag helyi mintaadatokkal működik. Nincs szüksége API-ra, Firebase-projektre vagy belépési adatokra. A profilváltás bemutatófunkció, nem jogosultság-ellenőrzés. Nem indul valódi foglalás, fizetés, e-mail, NTAK-, SSO-, CRM- vagy AI-hívás. Csak mintaadatokat használj.

## Indítás

A repó gyökeréből, Node.js 22.14+ és npm használatával (tesztelt környezet: Node 24):

```sh
npm ci
npm run dev
```

Nyisd meg a Vite által kiírt címet (alapesetben http://localhost:5173). A szereplők ugyanabban a böngészőfülben dolgoznak. Az állapot frissítéskor megmarad a `sessionStorage`-ban, amennyiben a böngésző engedi. Jobb felül a profilmenü **Demó alaphelyzetbe** pontja visszaállítja a mintát.

- **Küldhető demó:** `npm run demo` elkészíti a `dist/Mozaik_demo.html` fájlt. Letöltés után közvetlenül megnyitható böngészőben, a képek és betűkészletek is benne vannak. Ez a fájl nem telepíthető PWA-ként.
- **Telepíthető alkalmazás:** `npm run build`, majd `npm run preview`. Nyisd meg a helyi címet, majd válaszd a lábléc **Alkalmazás telepítése** gombját vagy a böngésző menüjét. iOS-en Safari → Megosztás → Főképernyőhöz adás. Első betöltéskor a service worker helyben tárolja az alkalmazás fájljait. A PWA-hoz localhost vagy HTTPS kell.
- **Hosztolás:** a `firebase.json` a `frontend/dist` mappát szolgálja ki a webhely gyökerében. Ugyanez a statikus tartalom saját HTTPS-szerveren is kiszolgálható. Ne gyorsítótárazd hosszú időre az `index.html` és `sw.js` fájlt. Nincs rögzített GCP-projekt vagy automatikus élesítés.

## Bemutató: Gastro Bringa hétvége

1. **Vendég:** nézd meg a hat előkészített csomagot, keress településre, szűrj időpontra, régióra vagy kategóriára. A szívvel mentheted a kedvenceket. Egy későbbi hétvégére már van nyilvános Gastro Bringa ajánlat.
2. **Profil → Szolgáltató:** a HullámKert Vendégháznál ellenőrizd az adatokat, majd válaszd az **Új felajánlás** gombot. Az első felkínált hétvégén hagyd meg a 10 szobát és a 20% kedvezményt. A feltételek szabadon szerkeszthetők (pl. külön egyeztetett előleg). Aktiváld a felajánlást.
3. **Ellenőrzés adminként:** a rendszer ugyanarra a hétvégére, a Balatonfüred–Tihany körzetben vacsorát és kerékpárbérlést talál. Nyisd meg a legfelső **Javaslat ellenőrzése** gombot. Nézd meg az előnézetet, szerkeszd a címet vagy a bevezetőt, majd **Jóváhagyás és közzététel**. A minta bevezető szöveg előre megírt. Az admin kézzel is összeállíthat és szüneteltethet csomagot.
4. **Profil → Vendég:** válaszd az első, újonnan közzétett csomagot, és küldd el a megrendelést a mintanévvel, a feltételek elfogadása után. A **Foglalásaim** oldalon három válaszra vársz.
5. **Profil → Szolgáltató → Rendelések:** fogadd el a saját részt. Az **Aktív szolgáltató** listában válts előbb a VasMacska Étteremre, majd a KékÖböl Bringakölcsönzőre. A név melletti feladatszám mutatja, hol vár még válasz. Két igen után a foglalás még függőben van.
6. **Vendég → Foglalásaim:** a harmadik igen után jelenik meg a végleges visszaigazolás. Az admin a Rendelések oldalon CSV-t tölthet le a szűrt listáról. Egy második próbán teszteld az indokolt elutasítást vagy a függő rendelés visszavonását.

**Szolgáltatói regisztráció:** a Szolgáltatóknak oldalon az `MA00000001` demóazonosító és az **NTAK-minta betöltése** előtölti a szerkeszthető adatokat. Kézi adatbevitel is lehetséges. Az admin a Partnerek alatt hagyja jóvá a jelentkezést, majd az adatlapon felvett új termékeket.

### A mintaszámítás

| Tétel | Mennyiség × egységár | Összeg |
| --- | ---: | ---: |
| Szoba (42 000 Ft/éj, 20% kedvezmény) | 2 × 33 600 Ft | 67 200 Ft |
| Kétfogásos vacsora | 2 × 11 000 Ft | 22 000 Ft |
| Kerékpár szombatra | 2 × 6 000 Ft | 12 000 Ft |
| **Teljes ár két főre** | **118 000 Ft helyett** | **101 200 Ft** |

A minta hat gördülő péntek–vasárnapi időponttal, két főre, egy szobával és két éjszakával dolgozik. Az azonos körzetet adatok határozzák meg, GPS nélkül. Az automatikus sablonhoz szállás, vacsora és kerékpár kell. Kézi csomagban az ebéd és vacsora külön időpontban szerepelhet. A demó egy egész hétvégére vállalt szobakeretet kezel.

Tíz kerékpár mellett legfeljebb öt kétfős csomag foglalható. Ugyanaz a felajánlás több csomagban is közös keretet használ. A javaslat nem tart fenn helyet, a megrendelés igen. A rendelés az akkori árakat, tartalmat és feltételeket őrzi. Egy szolgáltató egyszer dönt az összes saját tételéről. A válaszadási határidő 24 óra vagy a legkorábbi értékesítési határidő, amelyik hamarabb eljön. Elutasítás, lejárat vagy visszavonás esetén minden függő keret felszabadul. Ez helyi szimuláció; nincs többfelhasználós készletkezelés.

## Felépítés

- `frontend/`: React, TypeScript, Vite, Tailwind CSS, shadcn/ui és Radix. A `src/components` alatt az Atomic Design szintjei: `atoms` (gomb, mező, dialógus), `molecules` (kártya, tétellista), `organisms` (fejléc, szerkesztő, rendelések), `templates` (oldalkeret). A `src/pages` tartalmazza a képernyőket.
- `frontend/src/demo/`: `seed.ts` a mintákhoz, `model.ts` az árazáshoz és ellenőrzéshez, `actions.ts` az állapotváltásokhoz, `store.tsx` a munkamenethez és hash alapú navigációhoz. Újonnan létrehozott csomag linkje csak az adott demó-munkamenetben érvényes.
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

A Vitest a párosítást, árakat, készletet, határidőket, jóváhagyást és adapterválasztást vizsgálja. Az adaptertesztekhez nincs szükség élő adatbázisra, adatbázis-műveleteket külső szerveren nem futtatnak. A Playwright a lefordított felületet használja, automatikusan indítja a preview szervert a 4173-as porton. Már telepített Chromiumhoz állítsd be a `CHROMIUM_PATH` változót. A forgatókönyvek a teljes foglalást, a mobilos partnerregisztrációt és az offline újratöltést fedik le.

## Arculat és források

Az arculati referencia a [VisitBalaton365 DMSZ](https://dmsz.visitbalaton365.hu/). A képek generált illusztrációk, a nevek és ajánlatok bemutatóadatok. A Wonder Unit Sans betűkészlet licence: [SIL OFL](frontend/public/fonts/OFL.txt). Az adaptált [shadcn/ui](https://ui.shadcn.com/) komponensek licence: [MIT](frontend/SHADCN-LICENSE). A projekt saját licence a [LICENSE](LICENSE) fájlban található.
