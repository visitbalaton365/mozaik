import { useI18n } from '@/lib/language'
import { useState, type FormEvent } from 'react'
import { PrivacyNotice } from '@/components/molecules/PrivacyNotice'
import { cover } from '@/lib/covers'
import { Building2, Check, ArrowRight, Database } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { regions } from '@/demo/model'
import { sampleAddresses } from '@/demo/locations'
import { LocationFields, locationDraft, readLocations } from '@/components/molecules/LocationFields'
import { ProviderPhone } from '@/components/molecules/ProviderPhone'
import { application } from '@/demo/seed'
import { Button } from '@/components/atoms/button'
import { Field, Notice } from '@/components/molecules/Fields'
export function Registration() {
  const { t: tr } = useI18n()

  const { change } = useDemo()
  const [code, setCode] = useState('MA00000001')
  const [values, set] = useState({
    company: '',
    name: '',
    region: regions[0],
    email: '',
    phone: '',
  })
  const [address, updateAddress] = useState(() => locationDraft())
  const [feedback, setFeedback] = useState('')
  const [done, setDone] = useState(false)
  function lookup() {
    if (code.trim().toUpperCase() !== 'MA00000001') {
      setFeedback('A demóban a MA00000001 mintaazonosítót használhatod.')
      return
    }
    set({
      company: 'Kék Terasz Kft.',
      name: 'Kék Terasz Apartman',
      region: 'Északi part',
      email: 'terasz@example.com',
      phone: '205550119',
    })
    updateAddress(locationDraft(sampleAddresses('terasz')))
    setFeedback('Mintaadatok betöltve. Ellenőrizd a mezőket!')
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { name, company, region, email, phone } = values
    const locations = readLocations(address)
    if (!locations) {
      setFeedback('Ellenőrizd a címeket és a koordinátákat!')
      return
    }
    if (![name, company, email].every((v) => v.trim())) {
      setFeedback('Tölts ki minden kötelező mezőt!')
      return
    }
    change((d) =>
      d.applications.unshift(
        application({
          id: crypto.randomUUID(),
          name: name.trim(),
          company: company.trim(),
          ...locations,
          region,
          email,
          phone: '+36' + phone,
        }),
      ),
    )
    setDone(true)
  }
  return (
    <div className="wrap page">
      <div className="split">
        <section className="intro stack">
          <span className="eyebrow">{tr('Mozaik szolgáltatóknak')}</span>
          <h1>{tr('Hozz ki többet a szabad kapacitásodból!')}</h1>
          <p>
            {tr(
              'Maradt néhány üres szobád vagy szabad asztalod a hétvégére? Tedd elérhetővé egy helyi élménycsomag részeként. Te adod meg az árat, és minden rendelésről külön dönthetsz.',
            )}
          </p>
          <img src={cover('tihany')} alt={tr('Tihanyi táj')} className="trip-cover" />
          <Button asChild variant="outline">
            <a href="#/szolgaltato/bike-0">
              {tr('Megnézem a szolgáltatói demót')} <ArrowRight />
            </a>
          </Button>
        </section>
        {done ? (
          <section className="panel stack">
            <Check />
            <h2>{tr('Jelentkezés rögzítve')}</h2>
            <p>
              {values.name} {tr('adatlapja adminisztrátori ellenőrzésre vár.')}
            </p>
            <Button asChild>
              <a href="#/admin/jelentkezesek">{tr('Ellenőrzés adminként')}</a>
            </Button>
          </section>
        ) : (
          <form className="panel stack" autoComplete="off" onSubmit={submit}>
            <h2>{tr('Szolgáltatói regisztráció')}</h2>
            <Notice>
              {tr(
                'Az adatok egy része később NTAK-lekéréssel is kitölthető. Itt csak mintaadatokat használunk, nincs élő kapcsolat.',
              )}
            </Notice>
            <Field
              label={tr('NTAK-azonosító (opcionális)')}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button type="button" variant="outline" onClick={lookup}>
              <Database />
              {tr('NTAK-minta betöltése')}
            </Button>
            {feedback && <p role="status">{tr(feedback)}</p>}
            <Field
              label={tr('Cégnév')}
              required
              value={values.company}
              onChange={(e) => set({ ...values, company: e.target.value })}
            />
            <Field
              label={tr('Szolgáltató neve')}
              required
              value={values.name}
              onChange={(e) => set({ ...values, name: e.target.value })}
            />
            <LocationFields
              draft={address}
              update={updateAddress}
              region={values.region}
              changeRegion={(region) => set({ ...values, region })}
            />
            <Field
              type="email"
              label={tr('Kapcsolattartó e-mail-címe')}
              required
              value={values.email}
              onChange={(e) => set({ ...values, email: e.target.value })}
            />
            <ProviderPhone value={values.phone} update={(phone) => set({ ...values, phone })} />
            <PrivacyNotice />
            <Button>
              <Building2 />
              {tr('Jelentkezés elküldése')}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
