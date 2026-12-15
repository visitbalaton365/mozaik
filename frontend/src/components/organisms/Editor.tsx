import { LanguageTabs } from '@/components/molecules/LanguageTabs'
import { translate } from '@/lib/messages'
import { useI18n } from '@/lib/language'
import { cover, covers } from '@/lib/covers'
import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Check, Plus, X } from 'lucide-react'
import { useDemo } from '@/demo/store'
import {
  destination,
  slots,
  categories,
  free,
  linesFor,
  sum,
  validate,
  type Category,
  type Trip,
} from '@/demo/model'
import { publish } from '@/demo/actions'
import { clean } from '@/lib/utils'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField } from '@/components/molecules/Fields'
import { Button } from '@/components/atoms/button'
import { Itinerary } from '@/components/molecules/Itinerary'

export function Editor({ initial, close }: { initial: Trip; close: () => void }) {
  const { t: tr, money, weekend, local, lang } = useI18n()

  const { data, change, now } = useDemo()
  const [trip, set] = useState({
    ...initial,
    titleEn: initial.titleEn ?? translate(initial.title, 'en'),
    descriptionEn: initial.descriptionEn ?? translate(initial.description, 'en'),
  })
  const [editingLang, editLang] = useState(lang)
  const english = editingLang === 'en'
  const [query, search] = useState('')
  const [preview, show] = useState(false)
  const [error, setError] = useState('')
  const lines = linesFor(data, trip.items)
  const selected = destination(lines)
  const issue = validate(data, trip.items, now, trip.template)
  const options = linesFor(
    data,
    data.offers.map((o) => o.id),
  ).filter(
    ({ offer, product, provider, quantity }) =>
      offer.active &&
      product.approved &&
      offer.deadline > now &&
      free(data, offer) >= quantity &&
      !trip.items.includes(offer.id) &&
      (!selected ||
        (offer.start === selected.offer.start &&
          provider.area === selected.provider.area &&
          provider.region === selected.provider.region)) &&
      clean(
        [
          product.name,
          offer.title,
          offer.titleEn,
          tr(provider.region),
          tr(slots[product.kind]),
          provider.name,
          provider.town,
          provider.region,
          slots[product.kind],
          weekend(offer.start),
        ].join(' '),
      ).includes(clean(query)),
  )
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    try {
      if (
        ![trip.title, trip.titleEn, trip.description, trip.descriptionEn].every((text) => text.trim())
      ) {
        setError('Töltsd ki mindkét nyelven a csomag nevét és leírását!')
        return
      }
      change((d) => publish(d, trip, Date.now()))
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
    <Dialog wide title={tr(preview ? 'Vendégelőnézet' : 'Csomagszerkesztő')} onClose={close}>
      {preview ? (
        <div className="stack">
          <img className="trip-cover" src={cover(trip.image)} alt="" />
          <h2>{english ? trip.titleEn : trip.title}</h2>
          <p>
            {selected?.provider.town} · {selected && weekend(selected.offer.start)} {tr('· 2 fő, 2 éj')}
          </p>
          <p>{english ? trip.descriptionEn : trip.description}</p>
          <Itinerary lines={lines} details language={editingLang} />
          <Button onClick={() => show(false)}>{tr('Vissza a szerkesztéshez')}</Button>
        </div>
      ) : (
        <form className="stack" onSubmit={submit}>
          {trip.template === 'gastro-bike' && (
            <Notice>
              {tr(
                'Automatikus javaslat: kétszemélyes szoba, vacsora és kerékpárbérlés egy hétvégére, azonos körzetben. A mintaszöveget közzététel előtt szerkesztheted.',
              )}
            </Notice>
          )}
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
          <div className="field-grid">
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
            <SelectField
              label={tr('Borítókép')}
              value={trip.image}
              onChange={(e) => set({ ...trip, image: e.target.value })}
            >
              {Object.entries(covers).map(([v, n]) => (
                <option value={v} key={v}>
                  {tr(n.title)}
                </option>
              ))}
            </SelectField>
          </div>
          <div>
            <h3>
              {tr('Csomagelemek ·')} {money(sum(lines))}
            </h3>
            {selected && (
              <p>
                {selected.provider.area} {tr('körzete ·')} {weekend(selected.offer.start)}{' '}
                {tr('· 2 fő / 2 éj')}
              </p>
            )}
            {lines.map(({ offer, product, amount, provider }, i) => (
              <div className="row editing" key={offer.id}>
                <div>
                  <b>{local(offer.title, offer.titleEn)}</b>
                  <small>
                    {provider.name} · {tr(slots[product.kind])} · {money(amount)}
                  </small>
                </div>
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
                    onClick={() => set({ ...trip, items: trip.items.filter((id) => id !== offer.id) })}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <details open={!lines.length}>
            <summary className="link">
              {tr('Aktív felajánlások (')}
              {options.length})
            </summary>
            <Field
              label={tr('Keresés a lehetséges tételekben')}
              autoComplete="off"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div className="scroll-list">
              {options.map((l) => (
                <div key={l.offer.id} className="row editing">
                  <div>
                    {local(l.offer.title, l.offer.titleEn)} · {money(l.amount)}
                    <small>
                      {l.provider.name} · {l.provider.town} · {weekend(l.offer.start)} ·{' '}
                      {tr(slots[l.product.kind])} · {free(data, l.offer)} {tr('szabad')}
                    </small>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={tr('Hozzáadás:') + ' ' + local(l.offer.title, l.offer.titleEn)}
                    onClick={() => set({ ...trip, items: [...trip.items, l.offer.id] })}
                  >
                    <Plus />
                  </Button>
                </div>
              ))}
              {!options.length && (
                <p>
                  {tr(
                    'Nincs több megfelelő felajánlás. Az első elem határozza meg a hétvégét és a körzetet.',
                  )}
                </p>
              )}
            </div>
          </details>
          {(issue || error) && <Notice error>{tr(issue || error)}</Notice>}
          <div className="actions">
            <Button type="button" variant="outline" disabled={!lines.length} onClick={() => show(true)}>
              {tr('Előnézet')}
            </Button>
            <Button disabled={!!issue} type="submit">
              <Check />
              {tr('Jóváhagyás és közzététel')}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
