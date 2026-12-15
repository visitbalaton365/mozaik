import { useI18n } from '@/lib/language'
import { Price, PriceFields, VatSelect } from '@/components/molecules/Price'
import { rates, type VatRate } from '@/demo/vat'
import { useState, type FormEvent } from 'react'
import { ArrowRight, Plus, Store, Check } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { byId, free, units, unitPrice, type Kind } from '@/demo/model'

import { OfferForm } from '@/components/organisms/OfferForm'
import { BookingTable } from './BookingTable'
import { areaFor, formatAddress } from '@/demo/locations'
import { LocationFields, locationDraft, readLocations } from '@/components/molecules/LocationFields'
import { ProviderPhone } from '@/components/molecules/ProviderPhone'
import { Button } from '@/components/atoms/button'
import { Dialog } from '@/components/atoms/dialog'
import { Field, Notice, SelectField, Empty } from '@/components/molecules/Fields'

function ProviderDetails() {
  const { t: tr, money } = useI18n()

  const { data, providerId, change, catalogue } = useDemo()
  const { usage } = catalogue
  const owner = byId(data.providers, providerId)
  const [address, updateAddress] = useState(() => locationDraft(owner))
  const [region, setRegion] = useState(owner.region)
  const [addressError, setAddressError] = useState(false)
  const [phone, setPhone] = useState(owner.phone?.slice(3) ?? '')
  const [edit, setEdit] = useState(false)
  const [vat, setVat] = useState<{ id: string; rate: VatRate }>()
  const selected = vat && byId(data.products, vat.id)
  const products = data.products.filter((p) => p.provider === providerId)
  const [done, setDone] = useState(false)
  function product(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get('name')).trim()
    const vatRate = rates.find((rate) => String(rate) === form.get('vatRate'))
    if (!name || vatRate === undefined) return
    change((d) =>
      d.products.push({
        id: crypto.randomUUID(),
        provider: providerId,
        name,
        vatRate,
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
        onChange={() => {
          setDone(false)
          setAddressError(false)
        }}
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const locations = readLocations(address)
          if (!locations) {
            setAddressError(true)
            return
          }
          change((d) => {
            const p = byId(d.providers, providerId)
            Object.assign(p, locations)
            p.area = areaFor(locations.serviceAddress.town)
            p.region = region
            p.checked = true
            p.email = String(form.get('email'))
            p.phone = '+36' + phone
          })
          setDone(true)
        }}
      >
        <h2>{tr('Szolgáltatói adatok')}</h2>
        <Field label={tr('Cég')} value={owner.company} readOnly />
        <Field label={tr('Szolgáltató')} value={owner.name} readOnly />
        <LocationFields
          draft={address}
          update={updateAddress}
          region={region}
          changeRegion={setRegion}
        />
        <Field
          label={tr('Értesítési e-mail')}
          name="email"
          type="email"
          required
          defaultValue={owner.email}
        />
        <ProviderPhone
          value={phone}
          update={(v) => {
            setPhone(v)
            setDone(false)
          }}
        />
        {addressError && <Notice error>{tr('Ellenőrizd a címeket és a koordinátákat!')}</Notice>}
        <Button>
          <Check />
          {tr('Adatok megerősítése')}
        </Button>
        {done && <Notice>{tr('Az adatokat megerősítetted.')}</Notice>}
      </form>
      <div className="panel stack">
        <h2>{tr('Termékeim')}</h2>
        {products.map((p) => (
          <div key={p.id}>
            <div className="row">
              <b>{tr(p.name)}</b>
              <span>
                {money(p.price)} / {tr(units[p.kind])}
              </span>
            </div>
            <Price gross={p.price} rate={p.vatRate} />
            <small>
              {tr('A termék aktív csomagjai')}: {usage.products.get(p.id) ?? 0}
            </small>
            <div className="row">
              <small>{tr(p.approved ? 'Jóváhagyva' : 'Admin jóváhagyására vár')}</small>
              <button className="link text-sm" onClick={() => setVat({ id: p.id, rate: p.vatRate })}>
                {tr('Áfakulcs módosítása')}
              </button>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={() => setEdit(true)}>
          <Plus />
          {tr('Új termék')}
        </Button>
      </div>
      {vat && selected && (
        <Dialog title={tr('Áfakulcs módosítása')} onClose={() => setVat(undefined)}>
          <div className="stack">
            <b>{tr(selected.name)}</b>
            <VatSelect rate={vat.rate} onChange={(rate) => setVat({ ...vat, rate })} />
            <Price gross={selected.price} rate={vat.rate} />
            <Notice>{tr('A bruttó ár és a már leadott rendelések nem változnak.')}</Notice>
            <Button
              onClick={() => {
                change((d) => {
                  byId(d.products, vat.id).vatRate = vat.rate
                })
                setVat(undefined)
              }}
            >
              {tr('Mentés')}
            </Button>
          </div>
        </Dialog>
      )}
      {edit && (
        <Dialog title={tr('Új termék')} onClose={() => setEdit(false)}>
          <form className="stack" onSubmit={product}>
            <Field label={tr('Megnevezés')} name="name" required maxLength={70} pattern=".*\S.*" />
            <SelectField label={tr('Típus')} name="kind">
              <option value="room">{tr('Szoba (éjszakánként)')}</option>
              <option value="lunch">{tr('Ebéd (fő)')}</option>
              <option value="meal">{tr('Vacsora (fő)')}</option>
              <option value="bike">{tr('Kerékpár (nap)')}</option>
              <option value="activity">{tr('Program (fő)')}</option>
            </SelectField>
            <PriceFields />
            <Button>{tr('Beküldés ellenőrzésre')}</Button>
          </form>
        </Dialog>
      )}
    </div>
  )
}

export function Provider() {
  const { t: tr, money, dateTime, weekend, local } = useI18n()

  const { data, providerId, role, path, go, change, now } = useDemo()
  const [open, setOpen] = useState(false)
  const [match, setMatch] = useState<boolean>()
  const owner = byId(data.providers, providerId)
  const helping = path[2] === 'segitseg'
  const tab = path[helping ? 3 : 2] || ''
  const base = 'szolgaltato/' + providerId + (helping ? '/segitseg' : '')
  const offers = data.offers.filter((o) => byId(data.products, o.product).provider === providerId)
  const orders = data.orders.filter((o) => o.answers[providerId])
  const count = (status: string) => orders.filter((o) => o.status === status).length
  const tasks = (id: string) => data.orders.filter((o) => o.answers[id] === 'pending').length
  const canOffer = data.products.some((p) => p.provider === providerId && p.approved)
  return (
    <div className="wrap page">
      {helping && (
        <div className="assist-mode row">
          <span>
            {tr('Adminisztrátori segítség')} · <b>{owner.name}</b>
          </span>
          <a className="link" href="#/admin/szolgaltatok">
            {tr('Vissza a szolgáltatókhoz')} <ArrowRight size={16} />
          </a>
        </div>
      )}
      <div className="business-top">
        <div className="scope">
          <Store />
          <label>
            {tr('Aktív szolgáltató')}
            <select
              aria-label={tr('Aktív szolgáltató')}
              value={providerId}
              onChange={(e) =>
                go('szolgaltato/' + e.target.value + (helping ? '/segitseg' : '') + '/' + tab)
              }
            >
              {data.providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                  {tasks(p.id) ? ' (' + tasks(p.id) + ' ' + tr('feladat') + ')' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
        {canOffer ? (
          <Button onClick={() => setOpen(true)}>
            <Plus />
            {tr('Új felajánlás')}
          </Button>
        ) : (
          <Button asChild>
            <a href={'#/' + base + '/adatok'}>{tr('Termékek kezelése')}</a>
          </Button>
        )}
      </div>
      {match !== undefined && (
        <Notice>
          {tr(
            match
              ? 'A felajánlás aktív. Elkészült a Gastro Bringa hétvége csomagjavaslata.'
              : 'A felajánlás aktív. Még nincs elegendő illeszkedő ajánlat a hétvégi csomaghoz.',
          )}{' '}
          {match && (
            <a href="#/admin" className="link">
              {tr('Ellenőrzés adminként')} <ArrowRight size={16} />
            </a>
          )}
        </Notice>
      )}
      {tab === 'adatok' ? (
        <ProviderDetails />
      ) : tab === 'rendelesek' ? (
        <BookingTable />
      ) : (
        <>
          {tab === '' && (
            <>
              <div className="stack">
                <h1>{tr('Szabad kapacitásból új foglalás')}</h1>
                <p>
                  {tr(
                    'Ajánld fel a hétvégére maradt helyeket. A Mozaik a környékbeli szolgáltatók ajánlataival párosítja őket.',
                  )}
                </p>
              </div>
              {!owner.checked && (
                <Notice>
                  {owner.company} · {formatAddress(owner.serviceAddress)} · {owner.email}{' '}
                  <a className="link" href={'#/' + base + '/adatok'}>
                    {tr('Adatok ellenőrzése')} <ArrowRight size={16} />
                  </a>
                </Notice>
              )}
              <div className="stats">
                <a href={'#/' + base + '/ajanlatok'}>
                  <strong>{offers.filter((o) => o.active && o.deadline > now).length}</strong>
                  {tr('Aktív felajánlás')}
                </a>
                <a href={'#/' + base + '/rendelesek'}>
                  <strong>{tasks(providerId)}</strong>
                  {tr('Válaszodra vár')}
                </a>
                <a href={'#/' + base + '/rendelesek'}>
                  <strong>{count('confirmed')}</strong>
                  {tr('Visszaigazolt rendelés')}
                </a>
              </div>
              {tasks(providerId) > 0 && (
                <Notice>
                  {tr('Új megrendelés érkezett.')}{' '}
                  <a className="link" href={'#/' + base + '/rendelesek'}>
                    {tr('Válasz a rendelésre')} <ArrowRight size={16} />
                  </a>
                </Notice>
              )}
            </>
          )}
          <h2>{tr('Felajánlásaim')}</h2>
          {!offers.length && (
            <Empty>{tr('Nincs még felajánlásod. Az elsőhöz jóváhagyott termék szükséges.')}</Empty>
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
                  <h3>{local(o.title, o.titleEn)}</h3>
                  <details className="offer-terms">
                    <summary>{tr('Feltételek')} · HU / EN</summary>
                    <p lang="hu">
                      {o.title} · {o.terms}
                    </p>
                    <p lang="en">
                      {o.titleEn} · {o.termsEn}
                    </p>
                  </details>
                  <small>
                    {weekend(o.start)} {tr('· Határidő:')} {dateTime(o.deadline)}
                  </small>
                </div>
                <div>
                  <b>{money(unitPrice(product.price, o.discount))}</b> / {tr(units[product.kind])}
                  <small>
                    {o.discount}
                    {tr('% kedvezmény')}
                  </small>
                  <Price gross={unitPrice(product.price, o.discount)} rate={product.vatRate} />
                </div>
                <div>
                  <b>
                    {free(data, o)} / {o.capacity} {tr('szabad')}
                  </b>
                  <small>
                    {held} {tr('függőben,')} {o.capacity - free(data, o) - held} {tr('végleges')}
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
                  {tr(
                    isExpired
                      ? 'Lejárt'
                      : replaced
                        ? 'Lezárt'
                        : o.active
                          ? 'Szüneteltetés'
                          : 'Aktiválás',
                  )}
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
