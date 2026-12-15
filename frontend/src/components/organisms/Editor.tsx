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
import { money, weekend, clean } from '@/lib/utils'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField } from '@/components/molecules/Fields'
import { Button } from '@/components/atoms/button'
import { Itinerary } from '@/components/molecules/Itinerary'

export function Editor({ initial, close }: { initial: Trip; close: () => void }) {
  const { data, change, now } = useDemo()
  const [trip, set] = useState(initial)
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
    <Dialog wide title={preview ? 'Vendégelőnézet' : 'Csomagszerkesztő'} onClose={close}>
      {preview ? (
        <div className="stack">
          <img className="trip-cover" src={cover(trip.image)} alt="" />
          <h2>{trip.title}</h2>
          <p>
            {selected?.provider.town} · {selected && weekend(selected.offer.start)} · 2 fő, 2 éj
          </p>
          <p>{trip.description}</p>
          <Itinerary lines={lines} details />
          <Button onClick={() => show(false)}>Vissza a szerkesztéshez</Button>
        </div>
      ) : (
        <form className="stack" onSubmit={submit}>
          {trip.template === 'gastro-bike' && (
            <Notice>
              Automatikus javaslat: kétszemélyes szoba, vacsora és kerékpárbérlés egy hétvégére, azonos
              körzetben. A mintaszöveget közzététel előtt szerkesztheted.
            </Notice>
          )}
          <Field
            label="Csomag neve"
            value={trip.title}
            onChange={(e) => set({ ...trip, title: e.target.value })}
            required
            maxLength={80}
          />
          <label className="field">
            Bevezető szöveg
            <textarea
              required
              value={trip.description}
              maxLength={600}
              onChange={(e) => set({ ...trip, description: e.target.value })}
            />
          </label>
          <div className="field-grid">
            <SelectField
              label="Kategória"
              value={trip.category}
              onChange={(e) => set({ ...trip, category: e.target.value as Category })}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </SelectField>
            <SelectField
              label="Borítókép"
              value={trip.image}
              onChange={(e) => set({ ...trip, image: e.target.value })}
            >
              {Object.entries(covers).map(([v, n]) => (
                <option value={v} key={v}>
                  {n.title}
                </option>
              ))}
            </SelectField>
          </div>
          <div>
            <h3>Csomagelemek · {money(sum(lines))}</h3>
            {selected && (
              <p>
                {selected.provider.area} körzete · {weekend(selected.offer.start)} · 2 fő / 2 éj
              </p>
            )}
            {lines.map(({ offer, product, amount, provider }, i) => (
              <div className="row editing" key={offer.id}>
                <div>
                  <b>{product.name}</b>
                  <small>
                    {provider.name} · {slots[product.kind]} · {money(amount)}
                  </small>
                </div>
                <div className="actions">
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Feljebb"
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={17} />
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label="Lejjebb"
                    disabled={i === lines.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={17} />
                  </button>
                  <button
                    className="icon-btn"
                    type="button"
                    aria-label={'Törlés: ' + product.name}
                    onClick={() => set({ ...trip, items: trip.items.filter((id) => id !== offer.id) })}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <details open={!lines.length}>
            <summary className="link">Aktív felajánlások ({options.length})</summary>
            <Field
              label="Keresés a lehetséges tételekben"
              autoComplete="off"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div className="scroll-list">
              {options.map((l) => (
                <div key={l.offer.id} className="row editing">
                  <div>
                    {l.product.name} · {money(l.amount)}
                    <small>
                      {l.provider.name} · {l.provider.town} · {weekend(l.offer.start)} ·{' '}
                      {slots[l.product.kind]} · {free(data, l.offer)} szabad
                    </small>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={'Hozzáadás: ' + l.product.name}
                    onClick={() => set({ ...trip, items: [...trip.items, l.offer.id] })}
                  >
                    <Plus />
                  </Button>
                </div>
              ))}
              {!options.length && (
                <p>
                  Nincs több megfelelő felajánlás. Az első elem határozza meg a hétvégét és a körzetet.
                </p>
              )}
            </div>
          </details>
          {(issue || error) && <Notice error>{issue || error}</Notice>}
          <div className="actions">
            <Button type="button" variant="outline" disabled={!lines.length} onClick={() => show(true)}>
              Előnézet
            </Button>
            <Button disabled={!!issue} type="submit">
              <Check />
              Jóváhagyás és közzététel
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
