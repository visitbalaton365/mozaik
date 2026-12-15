import { useState, type FormEvent } from 'react'
import { ArrowRight, Plus, Store, Check } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { byId, free, units, unitPrice, type Kind } from '@/demo/model'
import { dateTime, money, weekend } from '@/lib/utils'
import { OfferForm } from '@/components/organisms/OfferForm'
import { Orders } from '@/components/organisms/Orders'
import { Button } from '@/components/atoms/button'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField, Empty } from '@/components/molecules/Fields'

function ProviderDetails() {
  const { data, providerId, change } = useDemo()
  const owner = byId(data.providers, providerId)
  const [edit, setEdit] = useState(false)
  const products = data.products.filter((p) => p.provider === providerId)
  const [done, setDone] = useState(false)
  function product(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get('name')).trim()
    if (!name) return
    change((d) =>
      d.products.push({
        id: crypto.randomUUID(),
        provider: providerId,
        name,
        price: Number(form.get('price')),
        kind: form.get('kind') as Kind,
        approved: false,
      }),
    )
    setEdit(false)
  }
  return (
    <div className="split">
      <form
        className="stack panel"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          change((d) => {
            const p = byId(d.providers, providerId)
            p.checked = true
            p.email = String(form.get('email'))
          })
          setDone(true)
        }}
      >
        <h2>Szolgáltatói adatok</h2>
        <Field label="Cég" value={owner.company} readOnly />
        <Field label="Szolgáltató" value={owner.name} readOnly />
        <Field label="Helyszín" value={owner.town + ' · ' + owner.region} readOnly />
        <Field label="Értesítési e-mail" name="email" type="email" required defaultValue={owner.email} />
        <Button>
          <Check />
          Adatok megerősítése
        </Button>
        {done && <Notice>Az adatokat megerősítetted.</Notice>}
      </form>
      <div className="panel stack">
        <h2>Termékeim</h2>
        {products.map((p) => (
          <div key={p.id}>
            <div className="row">
              <b>{p.name}</b>
              <span>
                {money(p.price)} / {units[p.kind]}
              </span>
            </div>
            <small>{p.approved ? 'Jóváhagyva' : 'Admin jóváhagyására vár'}</small>
          </div>
        ))}
        <Button variant="outline" onClick={() => setEdit(true)}>
          <Plus />
          Új termék
        </Button>
      </div>
      {edit && (
        <Dialog title="Új termék" onClose={() => setEdit(false)}>
          <form className="stack" onSubmit={product}>
            <Field label="Megnevezés" name="name" required maxLength={70} pattern=".*\S.*" />
            <SelectField label="Típus" name="kind">
              <option value="room">Szoba (éjszakánként)</option>
              <option value="lunch">Ebéd (fő)</option>
              <option value="meal">Vacsora (fő)</option>
              <option value="bike">Kerékpár (nap)</option>
              <option value="activity">Program (fő)</option>
            </SelectField>
            <Field
              label="Bruttó alapár (Ft)"
              type="number"
              min={1}
              max={10000000}
              required
              name="price"
            />
            <Button>Beküldés ellenőrzésre</Button>
          </form>
        </Dialog>
      )}
    </div>
  )
}

export function Provider() {
  const { data, providerId, role, path, go, change, now } = useDemo()
  const [open, setOpen] = useState(false)
  const [match, setMatch] = useState<boolean>()
  const owner = byId(data.providers, providerId)
  const tab = path[2] || ''
  const base = 'szolgaltato/' + providerId
  const offers = data.offers.filter((o) => byId(data.products, o.product).provider === providerId)
  const orders = data.orders.filter((o) => o.answers[providerId])
  const count = (status: string) => orders.filter((o) => o.status === status).length
  const tasks = (id: string) => data.orders.filter((o) => o.answers[id] === 'pending').length
  const canOffer = data.products.some((p) => p.provider === providerId && p.approved)
  return (
    <div className="wrap page">
      <div className="business-top">
        <div className="scope">
          <Store />
          <label>
            Aktív szolgáltató
            <select
              aria-label="Aktív szolgáltató"
              value={providerId}
              onChange={(e) => go('szolgaltato/' + e.target.value + '/' + tab)}
            >
              {data.providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {tasks(p.id) ? ' (' + tasks(p.id) + ' feladat)' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
        {canOffer ? (
          <Button onClick={() => setOpen(true)}>
            <Plus />
            Új felajánlás
          </Button>
        ) : (
          <Button asChild>
            <a href={'#/' + base + '/adatok'}>Termékek kezelése</a>
          </Button>
        )}
      </div>
      {match !== undefined && (
        <Notice>
          {match
            ? 'A felajánlás aktív. Elkészült a Gastro Bringa hétvége csomagjavaslata.'
            : 'A felajánlás aktív. Még nincs elegendő illeszkedő ajánlat a hétvégi csomaghoz.'}{' '}
          {match && (
            <a href="#/admin" className="link">
              Ellenőrzés adminként <ArrowRight size={16} />
            </a>
          )}
        </Notice>
      )}
      {tab === 'adatok' ? (
        <ProviderDetails />
      ) : tab === 'rendelesek' ? (
        <Orders />
      ) : (
        <>
          {tab === '' && (
            <>
              <div className="stack">
                <h1>Szabad kapacitásból új foglalás</h1>
                <p>
                  Ajánld fel a hétvégére maradt helyeket. A Mozaik a környékbeli szolgáltatók
                  ajánlataival párosítja őket.
                </p>
              </div>
              {!owner.checked && (
                <Notice>
                  {owner.company} · {owner.town} · {owner.email}{' '}
                  <a className="link" href={'#/' + base + '/adatok'}>
                    Adatok ellenőrzése <ArrowRight size={16} />
                  </a>
                </Notice>
              )}
              <div className="stats">
                <a href={'#/' + base + '/ajanlatok'}>
                  <strong>{offers.filter((o) => o.active && o.deadline > now).length}</strong>Aktív
                  felajánlás
                </a>
                <a href={'#/' + base + '/rendelesek'}>
                  <strong>{tasks(providerId)}</strong>Válaszodra vár
                </a>
                <a href={'#/' + base + '/rendelesek'}>
                  <strong>{count('confirmed')}</strong>Visszaigazolt rendelés
                </a>
              </div>
              {tasks(providerId) > 0 && (
                <Notice>
                  Új megrendelés érkezett.{' '}
                  <a className="link" href={'#/' + base + '/rendelesek'}>
                    Válasz a rendelésre <ArrowRight size={16} />
                  </a>
                </Notice>
              )}
            </>
          )}
          <h2>Felajánlásaim</h2>
          {!offers.length && (
            <Empty>Nincs még felajánlásod. Az elsőhöz jóváhagyott termék szükséges.</Empty>
          )}
          {offers.map((o) => {
            const product = byId(data.products, o.product)
            const held = orders
              .filter((order) => order.status === 'waiting')
              .flatMap((order) => order.lines)
              .filter((l) => l.offer.id === o.id)
              .reduce((n, l) => n + l.quantity, 0)
            const isExpired = o.deadline <= now
            const replaced = data.offers.some(
              (other) =>
                other.active &&
                other.product === o.product &&
                other.start === o.start &&
                other.id !== o.id,
            )
            return (
              <article className="panel offer" key={o.id}>
                <div>
                  <h3>{product.name}</h3>
                  <small>
                    {weekend(o.start)} · Határidő: {dateTime(o.deadline)}
                  </small>
                </div>
                <div>
                  <b>{money(unitPrice(product.price, o.discount))}</b> / {units[product.kind]}
                  <small>{o.discount}% kedvezmény</small>
                </div>
                <div>
                  <b>
                    {free(data, o)} / {o.capacity} szabad
                  </b>
                  <small>
                    {held} függőben, {o.capacity - free(data, o) - held} végleges
                  </small>
                </div>
                <Button
                  variant="outline"
                  disabled={isExpired || replaced}
                  onClick={() =>
                    change((d) => {
                      byId(d.offers, o.id).active = !o.active
                    })
                  }
                >
                  {isExpired ? 'Lejárt' : replaced ? 'Lezárt' : o.active ? 'Szüneteltetés' : 'Aktiválás'}
                </Button>
              </article>
            )
          })}
        </>
      )}
      {open && role === 'provider' && (
        <OfferForm
          onClose={() => setOpen(false)}
          onSuccess={(ok) => {
            setOpen(false)
            setMatch(ok)
          }}
        />
      )}
    </div>
  )
}
