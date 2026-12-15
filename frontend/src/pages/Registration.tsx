import { useState, type FormEvent } from 'react'
import { cover } from '@/lib/covers'
import { Building2, Check, ArrowRight, Database } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { regions, type Region } from '@/demo/model'
import { application } from '@/demo/seed'
import { Button } from '@/components/atoms/button'
import { Field, Notice, SelectField } from '@/components/molecules/Fields'
export function Registration() {
  const { change } = useDemo()
  const [code, setCode] = useState('MA00000001')
  const [values, set] = useState({ company: '', name: '', town: '', region: regions[0], email: '' })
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
      town: 'Balatonfüred',
      region: 'Északi part',
      email: 'terasz@example.com',
    })
    setFeedback('Mintaadatok betöltve. Ellenőrizd a mezőket!')
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const { name, company, town, region, email } = values
    if (![name, company, town, email].every((v) => v.trim())) {
      setFeedback('Tölts ki minden kötelező mezőt!')
      return
    }
    change((d) =>
      d.applications.unshift(application(crypto.randomUUID(), name, company, town, region, email)),
    )
    setDone(true)
  }
  return (
    <div className="wrap page">
      <div className="split">
        <section className="intro stack">
          <span className="eyebrow">Mozaik szolgáltatóknak</span>
          <h1>Hozz ki többet a szabad kapacitásodból!</h1>
          <p>
            Maradt néhány üres szobád vagy szabad asztalod a hétvégére? Tedd elérhetővé egy helyi
            élménycsomag részeként. Te adod meg az árat, és minden rendelésről külön dönthetsz.
          </p>
          <img src={cover('tihany')} alt="Tihanyi táj" className="trip-cover" />
          <Button asChild variant="outline">
            <a href="#/szolgaltato/bike-0">
              Megnézem a szolgáltatói demót <ArrowRight />
            </a>
          </Button>
        </section>
        {done ? (
          <section className="panel stack">
            <Check />
            <h2>Jelentkezés rögzítve</h2>
            <p>{values.name} adatlapja adminisztrátori ellenőrzésre vár.</p>
            <Button asChild>
              <a href="#/admin/partnerek">Ellenőrzés adminként</a>
            </Button>
          </section>
        ) : (
          <form className="panel stack" onSubmit={submit}>
            <h2>Szolgáltatói regisztráció</h2>
            <Notice>
              Az adatok egy része később NTAK-lekéréssel is kitölthető. Itt csak mintaadatokat
              használunk, nincs élő kapcsolat.
            </Notice>
            <Field
              label="NTAK-azonosító (opcionális)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button type="button" variant="outline" onClick={lookup}>
              <Database />
              NTAK-minta betöltése
            </Button>
            {feedback && <p role="status">{feedback}</p>}
            <Field
              label="Cégnév"
              required
              value={values.company}
              onChange={(e) => set({ ...values, company: e.target.value })}
            />
            <Field
              label="Szolgáltató neve"
              required
              value={values.name}
              onChange={(e) => set({ ...values, name: e.target.value })}
            />
            <Field
              label="Település"
              required
              value={values.town}
              onChange={(e) => set({ ...values, town: e.target.value })}
            />
            <SelectField
              label="Régió"
              value={values.region}
              onChange={(e) => set({ ...values, region: e.target.value as Region })}
            >
              {regions.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </SelectField>
            <Field
              type="email"
              label="Kapcsolattartó e-mail-címe"
              required
              value={values.email}
              onChange={(e) => set({ ...values, email: e.target.value })}
            />
            <Button>
              <Building2 />
              Jelentkezés elküldése
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
