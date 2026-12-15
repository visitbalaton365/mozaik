import { useI18n } from '@/lib/language'
import { PrivacyNotice } from '@/components/molecules/PrivacyNotice'
import { cover } from '@/lib/covers'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, CalendarDays, UsersRound, MapPin, Copy, Check, ArrowRight } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, capacity, linesFor, sum, validate, type Trip } from '@/demo/model'
import { placeOrder } from '@/demo/actions'

import { Itinerary } from '@/components/molecules/Itinerary'
import { Favorite } from '@/components/molecules/TripCard'
import { Field, Notice } from '@/components/molecules/Fields'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'

export function Details({ trip }: { trip: Trip }) {
  const { t: tr, local, money, dateTime, weekend } = useI18n()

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
          form.has('marketing'),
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
          {tr('Összes csomag')}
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
          {tr(copied ? 'Link másolva' : 'Link másolása')}
        </button>
      </div>
      {manual && (
        <Field
          label={tr('Megosztható link')}
          value={location.href}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className="split">
        <div className="stack">
          <div className="relative">
            <img
              className="trip-cover"
              src={cover(trip.image, data.uploads)}
              alt={local(trip.title, trip.titleEn)}
            />
            <Favorite trip={trip} />
          </div>
          <div className="location">
            <MapPin size={16} />
            {first.provider.town} · {tr(first.provider.region)}
          </div>
          <h1>{local(trip.title, trip.titleEn)}</h1>
          <div className="facts">
            <span>
              <CalendarDays />
              {title}
            </span>
            <span>
              <UsersRound />
              {tr('2 fő, 2 éjszaka')}
            </span>
          </div>
          <p>{local(trip.description, trip.descriptionEn)}</p>
          <Notice>
            {tr(
              'A foglalás az összes szolgáltató jóváhagyásával válik véglegessé. A fizetést közvetlenül a szolgáltatókkal intézed.',
            )}
          </Notice>
        </div>
        <aside className="panel stack">
          <h2>{tr('A csomag tartalma')}</h2>
          <Itinerary lines={lines} details />
          {issue ? (
            <Notice error>{tr(issue)}</Notice>
          ) : (
            <>
              <div className="muted text-sm">
                {tr('Még')} {capacity(data, lines)} {tr('csomag foglalható')}
                <br />
                {tr('Rendelési határidő:')} {dateTime(Math.min(...lines.map((l) => l.offer.deadline)))}
              </div>
              <Button size="lg" onClick={() => setCheckout(true)}>
                {tr('Csomag megrendelése')} <ArrowRight />
              </Button>
            </>
          )}
        </aside>
      </div>
      {checkout && (
        <Dialog title={tr('Megrendelés')} onClose={() => setCheckout(false)}>
          <form className="stack" autoComplete="off" onSubmit={book}>
            <div>
              <b>{local(trip.title, trip.titleEn)}</b>
              <p>
                {title} {tr('· 2 fő, 2 éj ·')} {money(sum(lines))}
              </p>
            </div>
            <Field
              label={tr('Teljes név')}
              required
              name="name"
              defaultValue="Minta Anna"
              maxLength={100}
            />
            <Field
              label={tr('E-mail-cím')}
              type="email"
              required
              name="email"
              defaultValue="anna@example.com"
            />
            <Field label={tr('Telefonszám (nem kötelező)')} type="tel" name="phone" />
            <label className="field">
              {tr('Megjegyzés (nem kötelező)')}
              <textarea name="note" maxLength={2000} />
            </label>
            <Notice>
              {tr(
                'Demó, csak mintaadatot adj meg. A teljes csomag minden szolgáltató elfogadása után lesz visszaigazolt. Nem küldünk valódi e-mailt.',
              )}
            </Notice>
            <PrivacyNotice />
            <label className="check">
              <input type="checkbox" name="marketing" />
              {tr('Kérek híreket és ajánlatokat e-mailben. Ez önkéntes, és bármikor visszavonható.')}
            </label>
            <label className="check">
              <input type="checkbox" required />
              {tr('Elfogadom a feltüntetett foglalási feltételeket.')}
            </label>
            {error && <Notice error>{tr(error)}</Notice>}
            <Button size="lg" disabled={!!issue}>
              {tr('Megrendelés elküldése')}
            </Button>
          </form>
        </Dialog>
      )}
    </div>
  )
}
