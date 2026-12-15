import { LanguageTabs } from '@/components/molecules/LanguageTabs'
import { translate } from '@/lib/messages'
import { useI18n } from '@/lib/language'
import { cover } from '@/lib/covers'
import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Check, Plus, X, Eye } from 'lucide-react'
import { useDemo } from '@/demo/store'
import {
  destination,
  slots,
  categories,
  linesFor,
  sum,
  validateTrip,
  spansAreas,
  type Category,
  type Trip,
} from '@/demo/model'
import { UsageLabel } from '@/components/molecules/RankingInfo'
import { publish } from '@/demo/actions'
import { CoverPicker } from '@/components/molecules/CoverPicker'
import { OfferPicker } from './OfferPicker'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField } from '@/components/molecules/Fields'
import { Button } from '@/components/atoms/button'
import { Itinerary } from '@/components/molecules/Itinerary'

export function Editor({ initial, close }: { initial: Trip; close: () => void }) {
  const { t: tr, money, weekend, local, lang } = useI18n()

  const { data, change, now, catalogue } = useDemo()
  const [trip, set] = useState({
    ...initial,
    titleEn: initial.titleEn ?? translate(initial.title, 'en'),
    descriptionEn: initial.descriptionEn ?? translate(initial.description, 'en'),
  })
  const [editingLang, editLang] = useState(lang)
  const english = editingLang === 'en'
  const [picker, pick] = useState(false)
  const [busy, setBusy] = useState(false)
  const [uploaded, setUpload] = useState(data.uploads?.[initial.image])
  const [preview, show] = useState(false)
  const [error, setError] = useState('')
  const lines = linesFor(data, trip.items)
  const selected = destination(lines)
  const { usage } = catalogue
  const issue = validateTrip(data, trip, now)
  function changeItems(items: string[]) {
    set({ ...trip, items, allowOtherAreas: spansAreas(linesFor(data, items)) })
    setError('')
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (picker || busy) return
    try {
      if (
        ![trip.title, trip.titleEn, trip.description, trip.descriptionEn].every((text) => text.trim())
      ) {
        setError('Töltsd ki mindkét nyelven a csomag nevét és leírását!')
        return
      }
      change((d) => {
        publish(d, trip, Date.now())
        if (uploaded) {
          d.uploads ??= {}
          d.uploads[trip.image] = uploaded
        }
        if (
          d.uploads &&
          initial.image !== trip.image &&
          !d.trips.some((t) => t.image === initial.image) &&
          !d.orders.some((o) => o.trip.image === initial.image)
        )
          delete d.uploads[initial.image]
      })
      close()
    } catch (err) {
      setError((err as Error).message)
    }
  }
  function move(index: number, offset: number) {
    const items = trip.items.slice()
    const [item] = items.splice(index, 1)
    items.splice(index + offset, 0, item)
    set({ ...trip, items })
  }
  return (
    <Dialog expanded title={tr(preview ? 'Vendégelőnézet' : 'Csomagszerkesztő')} onClose={close}>
      {preview ? (
        <div className="stack">
          <img
            className="trip-cover"
            src={uploaded ?? cover(trip.image)}
            alt={tr('Borítókép előnézete')}
          />
          <h2>{english ? trip.titleEn : trip.title}</h2>
          <p>
            {selected?.provider.serviceAddress.town} · {selected && weekend(selected.offer.start)}{' '}
            {tr('· 2 fő, 2 éj')}
          </p>
          <p>{english ? trip.descriptionEn : trip.description}</p>
          <Itinerary lines={lines} details language={editingLang} />
          <Button onClick={() => show(false)}>{tr('Vissza a szerkesztéshez')}</Button>
        </div>
      ) : (
        <form className="stack editor-form" onSubmit={submit} onChange={() => setError('')}>
          {trip.template === 'gastro-bike' && !trip.allowOtherAreas && (
            <Notice>
              {tr(
                'Automatikus javaslat: kétszemélyes szoba, vacsora és kerékpárbérlés egy hétvégére, azonos körzetben. A mintaszöveget közzététel előtt szerkesztheted.',
              )}
            </Notice>
          )}
          <div className="editor-header">
            <div className="editor-copy">
              <LanguageTabs lang={editingLang} onChange={editLang} />
              <Field
                label={tr('Csomag neve')}
                value={english ? trip.titleEn : trip.title}
                onChange={(e) => set({ ...trip, [english ? 'titleEn' : 'title']: e.target.value })}
                required
                maxLength={80}
              />
              <label className="field">
                {tr('Bevezető szöveg')}
                <textarea
                  required
                  value={english ? trip.descriptionEn : trip.description}
                  maxLength={600}
                  onChange={(e) =>
                    set({ ...trip, [english ? 'descriptionEn' : 'description']: e.target.value })
                  }
                />
              </label>
              <SelectField
                label={tr('Kategória')}
                value={trip.category}
                onChange={(e) => set({ ...trip, category: e.target.value as Category })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {tr(c)}
                  </option>
                ))}
              </SelectField>
            </div>
            <CoverPicker
              value={trip.image}
              busy={busy}
              setBusy={setBusy}
              uploaded={uploaded}
              onChoose={(image, content) => {
                set({ ...trip, image })
                setUpload(content)
                setError('')
              }}
            />
          </div>
          <section className="editor-lines">
            <div className="row">
              <h3>
                {tr('Csomagelemek')} ({lines.length})
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={() => pick(true)}>
                <Plus />
                {tr('Termékek hozzáadása')}
              </Button>
            </div>
            {selected && (
              <p>
                {selected.provider.area} {tr('körzete ·')} {weekend(selected.offer.start)}{' '}
                {tr('· 2 fő / 2 éj')}
              </p>
            )}
            {trip.allowOtherAreas && (
              <Notice>
                {tr('Több körzetet választottál. Ellenőrizd az utazási időt a programok között!')}{' '}
                {[...new Set(lines.map((l) => l.provider.area))].join(' · ')}
              </Notice>
            )}
            {lines.map(({ offer, product, amount, provider }, i) => (
              <div className="editor-line" key={offer.id}>
                <span className="item-index">{i + 1}</span>
                <div>
                  <b>{local(offer.title, offer.titleEn)}</b>
                  <small>
                    {provider.name} · {provider.serviceAddress.town} · {tr(slots[product.kind])}
                  </small>
                  <UsageLabel offer={offer} usage={usage} />
                </div>
                <b className="keep">{money(amount)}</b>
                <div className="actions">
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label={tr('Feljebb')}
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={17} />
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label={tr('Lejjebb')}
                    disabled={i === lines.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={17} />
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label={tr('Törlés:') + ' ' + local(offer.title, offer.titleEn)}
                    onClick={() => changeItems(trip.items.filter((id) => id !== offer.id))}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            ))}

            {!lines.length && (
              <p className="muted">
                {tr('Kezdd egy szállással, majd adj hozzá étkezést vagy programot.')}
              </p>
            )}
          </section>
          {(error || (issue && lines.length > 0)) && <Notice error>{tr(error || issue)}</Notice>}
          <div className="row editor-actions">
            <div>
              <small>{tr('Teljes ár 2 főre')}</small>
              <strong>{money(sum(lines))}</strong>
            </div>
            <div className="actions">
              <Button
                type="button"
                variant="outline"
                disabled={!lines.length || busy}
                onClick={() => show(true)}
              >
                <Eye />
                {tr('Előnézet')}
              </Button>
              <Button disabled={!!issue || busy} type="submit">
                <Check />
                {tr('Jóváhagyás és közzététel')}
              </Button>
            </div>
          </div>
        </form>
      )}
      {picker && (
        <OfferPicker
          trip={trip}
          close={() => pick(false)}
          add={(ids) => {
            changeItems([...trip.items, ...ids])
            pick(false)
            setError('')
          }}
        />
      )}
    </Dialog>
  )
}
