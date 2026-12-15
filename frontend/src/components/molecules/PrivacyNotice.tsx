import { ShieldCheck } from 'lucide-react'
import { useI18n } from '@/lib/language'
export function PrivacyText() {
  const { lang } = useI18n()
  return (
    <div className="privacy-text">
      {lang === 'hu' ? (
        <>
          <p>
            <b>Csak kitalált adatokat használj.</b> A Mozaik demó a vendég nevét, e-mail-címét, az
            opcionális telefonszámot és megjegyzést, valamint a szolgáltatói adatokat a foglalás és a
            partneri együttműködés bemutatásához használja. A szerepek szabadon válthatók.
          </p>
          <p>
            A módosítások ebben a böngészőfülben maradnak az alaphelyzetbe állításig vagy a munkamenet
            végéig. A böngésző a fület visszaállíthatja. A nyelvet és a témát külön, az eszközön tároljuk
            a törlésükig. Nincs követőkód, éles adatszolgáltatás vagy levélküldés.
          </p>
          <p>
            A szolgáltatói nézetben a vendég elérhetősége csak a végleges visszaigazolás után jelenik
            meg. A szolgáltató telefonszámát az admin és a visszaigazolt rendelés vendége látja. A napló
            rögzíti a rendelési események időpontját és a válaszadó szolgáltatót. A letölthető
            CRM-listára csak önkéntes marketingengedéllyel kerülhet név és e-mail-cím. Az engedély az
            Adatvédelem oldalon visszavonható.
          </p>
          <p>
            A vendég a szolgáltatási címet látja. A céges székhelyet csak az admin és a szolgáltató
            láthatja. A navigáció a helyszínt nyitja meg a Google Térképen. A Google Naptár linkje a
            csomag címét, időpontját és a programok helyszíneit továbbítja. Az .ics fájlt helyben
            készítjük.
          </p>
          <p>
            A profilmenüben letöltheted a vendégadataidat, vagy törölheted a helyi változtatásokat. A már
            letöltött fájlokat külön kell törölnöd.
          </p>
        </>
      ) : (
        <>
          <p>
            <b>Use fictional data only.</b> This demo uses guest names, email addresses, optional phone
            numbers and notes, as well as provider details, to demonstrate bookings and partnerships.
            Anyone using this tab can switch roles.
          </p>
          <p>
            Changes stay in this tab until reset or the session ends. Your browser may restore the tab.
            Language and theme settings stay on your device until cleared. There is no tracking, live
            data transfer or email delivery.
          </p>
          <p>
            Provider views show guest contact details only after confirmation. Admins and confirmed
            guests can see the provider’s phone number. Order history records timestamps and the
            providers who responded. The CRM download includes names and emails only for voluntary
            marketing opt-ins. Withdraw permission on the Privacy page.
          </p>
          <p>
            Guests see service locations. Only providers and admins can see registered offices.
            Directions open the venue in Google Maps. The Google Calendar link shares the package title,
            dates and itinerary with Google. The .ics file is created locally.
          </p>
          <p>
            Use the profile menu to download your guest data or erase local changes. Files previously
            downloaded must be deleted separately.
          </p>
        </>
      )}
    </div>
  )
}
export function PrivacyNotice() {
  const { t } = useI18n()
  return (
    <details className="privacy">
      <summary>
        <ShieldCheck size={18} />
        {t('Adatkezelési tájékoztató')}
      </summary>
      <PrivacyText />
    </details>
  )
}
