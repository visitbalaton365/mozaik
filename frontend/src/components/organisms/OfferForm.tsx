import { useI18n } from '@/lib/language'
import { useState, type FormEvent } from 'react'
import { byId, cutoff, unitPrice, units } from '@/demo/model'
import { BilingualOffer } from './BilingualOffer'
import { Price } from '@/components/molecules/Price'
import { addOffer } from '@/demo/actions'
import { useDemo } from '@/demo/store'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField } from '@/components/molecules/Fields'
import { Button } from '@/components/atoms/button'

function localInput(ts: number) {
  const d = new Date(ts)
  return new Date(ts - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
export function OfferForm({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: (match: boolean) => void
}) {
  const { t: tr, money, weekend } = useI18n()

  const { data, providerId, change } = useDemo()
  const catalogue = data.products.filter((p) => p.provider === providerId && p.approved)
  const [selected, setSelected] = useState(catalogue[0].id)
  const [discount, setDiscount] = useState('20')
  const [date, setDate] = useState(data.weekends[0])
  const [deadline, setDeadline] = useState(localInput(cutoff(date)))
  const [error, setError] = useState('')
  const product = byId(catalogue, selected)
  const gross = unitPrice(product.price, Math.max(0, Math.min(100, Number(discount))))
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const read = (name: string) => String(form.get(name) ?? '').trim()
    const copy = {
      title: read('title'),
      titleEn: read('titleEn'),
      terms: read('terms'),
      termsEn: read('termsEn'),
    }
    if (Object.values(copy).some((v) => !v))
      return setError('Mindkét nyelven töltsd ki a címet és a feltételeket!')
    try {
      let matched = false
      change((d) => {
        matched = addOffer(
          d,
          {
            id: crypto.randomUUID(),
            product: selected,
            start: date,
            discount: Number(discount),
            capacity: Number(form.get('capacity')),
            deadline: new Date(deadline).getTime(),
            active: true,
            ...copy,
          },
          Date.now(),
        )
      })
      onSuccess(matched)
    } catch (err) {
      setError((err as Error).message)
    }
  }
  return (
    <Dialog title={tr('Új felajánlás')} onClose={onClose} wide>
      <form onSubmit={submit} className="stack">
        <SelectField
          label={tr('Jóváhagyott termék')}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {catalogue.map((p) => (
            <option key={p.id} value={p.id}>
              {tr(p.name)} · {money(p.price)} / {tr(units[p.kind])}
            </option>
          ))}
        </SelectField>
        <div className="field-grid">
          <SelectField
            label={tr('Hétvége')}
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setDeadline(localInput(cutoff(e.target.value)))
            }}
          >
            {data.weekends.map((d) => (
              <option key={d} value={d}>
                {weekend(d)}
              </option>
            ))}
          </SelectField>
          <Field
            required
            label={tr('Értékesítési határidő')}
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
          <Field
            label={tr('Keret') + ' (' + tr(units[product.kind]) + ')'}
            required
            type="number"
            min={1}
            max={10000}
            defaultValue={10}
            name="capacity"
          />
          <Field
            label={tr('Kedvezmény (%)')}
            required
            type="number"
            min={0}
            max={100}
            step={0.01}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
        </div>
        <div className="row price-review">
          <span>
            {money(gross)} / {tr(units[product.kind])}
          </span>
          <b>
            {money(2 * gross)} / {tr(product.kind === 'room' ? '2 éj' : '2 fő')}
          </b>
        </div>
        <Price gross={gross * 2} rate={product.vatRate} />
        <BilingualOffer product={product} />
        <Notice>
          {tr(
            'A rendszer azonos körzetben és időpontban keres mellé illő ajánlatokat. Az admin teszi közzé a csomagot. Minden rendelésről külön dönthetsz.',
          )}
        </Notice>
        {error && <Notice error>{tr(error)}</Notice>}
        <Button>{tr('Felajánlás aktiválása')}</Button>
      </form>
    </Dialog>
  )
}
