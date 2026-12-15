import { useState, type FormEvent } from 'react'
import { byId, cutoff, unitPrice, units } from '@/demo/model'
import { normalTerms } from '@/demo/seed'
import { addOffer } from '@/demo/actions'
import { useDemo } from '@/demo/store'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField } from '@/components/molecules/Fields'
import { Button } from '@/components/atoms/button'
import { money, weekend } from '@/lib/utils'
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
  const { data, providerId, change } = useDemo()
  const catalogue = data.products.filter((p) => p.provider === providerId && p.approved)
  const [selected, setSelected] = useState(catalogue[0].id)
  const [discount, setDiscount] = useState('20')
  const [date, setDate] = useState(data.weekends[0])
  const [deadline, setDeadline] = useState(localInput(cutoff(date)))
  const [error, setError] = useState('')
  const product = byId(catalogue, selected)
  const net = unitPrice(product.price, Number(discount))
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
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
            terms: String(form.get('terms')),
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
    <Dialog title="Új felajánlás" onClose={onClose} wide>
      <form onSubmit={submit} className="stack">
        <SelectField
          label="Jóváhagyott termék"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {catalogue.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {money(p.price)} / {units[p.kind]}
            </option>
          ))}
        </SelectField>
        <div className="field-grid">
          <SelectField
            label="Hétvége"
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
            label="Értékesítési határidő"
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
          <Field
            label={'Keret (' + units[product.kind] + ')'}
            required
            type="number"
            min={1}
            max={10000}
            defaultValue={10}
            name="capacity"
          />
          <Field
            label="Kedvezmény (%)"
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
            {money(net)} / {units[product.kind]}
          </span>
          <b>
            {money(2 * net)} / {product.kind === 'room' ? '2 éj' : '2 fő'}
          </b>
        </div>
        <label className="field">
          Feltételek
          <textarea required name="terms" maxLength={400} defaultValue={normalTerms} />
        </label>
        <Notice>
          A rendszer azonos körzetben és időpontban keres mellé illő ajánlatokat. Az admin teszi közzé a
          csomagot. Minden rendelésről külön dönthetsz.
        </Notice>
        {error && <Notice error>{error}</Notice>}
        <Button>Felajánlás aktiválása</Button>
      </form>
    </Dialog>
  )
}
