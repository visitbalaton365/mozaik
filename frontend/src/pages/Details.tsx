import { cover } from '@/lib/covers'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, CalendarDays, UsersRound, MapPin, Copy, Check, ArrowRight } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, capacity, linesFor, sum, validate, type Trip } from '@/demo/model'
import { placeOrder } from '@/demo/actions'
import { money, weekend, dateTime } from '@/lib/utils'
import { Itinerary } from '@/components/molecules/Itinerary'
import { Favorite } from '@/components/molecules/TripCard'
import { Field, Notice } from '@/components/molecules/Fields'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'

export function Details({ trip }: { trip: Trip }) {
  const { data, go, change, now } = useDemo()
  const [checkout, setCheckout] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const lines = linesFor(data, trip.items)
  const first = destination(lines)
  const issue =
    trip.status !== 'published'
      ? 'A csomag jelenleg nem rendelhető.'
      : validate(data, trip.items, now, trip.template)
  const title = weekend(first.offer.start)
  function book(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const read = (key: string) => String(form.get(key) ?? '').trim()
    try {
      change((d) => {
        placeOrder(
          d,
          trip.id,
          { name: read('name'), email: read('email'), phone: read('phone'), note: read('note') },
          Date.now(),
        )
      })
      go('foglalasok')
    } catch (ex) {
      setError((ex as Error).message)
    }
  }
  return (
    <div className="wrap page">
      <div className="row">
        <a className="link" href="#/">
          <ArrowLeft size={17} />
          Összes csomag
        </a>
        <button
          className="link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href)
              setCopied(true)
            } catch {
              setManual(true)
            }
          }}
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? 'Link másolva' : 'Link másolása'}
        </button>
      </div>
      {manual && (
        <Field
          label="Megosztható link"
          value={location.href}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className="split">
        <div className="stack">
          <div className="relative">
            <img className="trip-cover" src={cover(trip.image)} alt={trip.title} />
            <Favorite trip={trip} />
          </div>
          <div className="location">
            <MapPin size={16} />
            {first.provider.town} · {first.provider.region}
          </div>
          <h1>{trip.title}</h1>
          <div className="facts">
            <span>
              <CalendarDays />
              {title}
            </span>
            <span>
              <UsersRound />2 fő, 2 éjszaka
            </span>
          </div>
          <p>{trip.description}</p>
          <Notice>
            A foglalás az összes szolgáltató jóváhagyásával válik véglegessé. A fizetést közvetlenül a
            szolgáltatókkal intézed.
          </Notice>
        </div>
        <aside className="panel stack">
          <h2>A csomag tartalma</h2>
          <Itinerary lines={lines} details />
          {issue ? (
            <Notice error>{issue}</Notice>
          ) : (
            <>
              <div className="muted text-sm">
                Még {capacity(data, lines)} csomag foglalható
                <br />
                Rendelési határidő: {dateTime(Math.min(...lines.map((l) => l.offer.deadline)))}
              </div>
              <Button size="lg" onClick={() => setCheckout(true)}>
                Csomag megrendelése <ArrowRight />
              </Button>
            </>
          )}
        </aside>
      </div>
      {checkout && (
        <Dialog title="Megrendelés" onClose={() => setCheckout(false)}>
          <form className="stack" onSubmit={book}>
            <div>
              <b>{trip.title}</b>
              <p>
                {title} · 2 fő, 2 éj · {money(sum(lines))}
              </p>
            </div>
            <Field label="Teljes név" required name="name" defaultValue="Minta Anna" maxLength={100} />
            <Field
              label="E-mail-cím"
              type="email"
              required
              name="email"
              defaultValue="anna@example.com"
            />
            <Field label="Telefonszám (nem kötelező)" type="tel" name="phone" />
            <label className="field">
              Megjegyzés (nem kötelező)
              <textarea name="note" maxLength={2000} />
            </label>
            <Notice>
              Demó, csak mintaadatot adj meg. A teljes csomag minden szolgáltató elfogadása után lesz
              visszaigazolt. Nem küldünk valódi e-mailt.
            </Notice>
            <label className="check">
              <input type="checkbox" required />
              Elfogadom a feltüntetett foglalási feltételeket.
            </label>
            {error && <Notice error>{error}</Notice>}
            <Button size="lg" disabled={!!issue}>
              Megrendelés elküldése
            </Button>
          </form>
        </Dialog>
      )}
    </div>
  )
}
