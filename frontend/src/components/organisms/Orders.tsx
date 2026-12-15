import { SaveCalendar } from '@/components/molecules/SaveCalendar'
import { OrderLog } from '@/components/molecules/OrderLog'
import { PhoneLink } from '@/components/molecules/ProviderPhone'
import { ownOrders } from '@/demo/privacy'

import { useI18n } from '@/lib/language'
import { useState } from 'react'
import { Check, CircleCheck, Clock3, XCircle } from 'lucide-react'
import { byId, type Order, type OrderState } from '@/demo/model'
import { useDemo } from '@/demo/store'
import { cancel, decide } from '@/demo/actions'

import { Button } from '@/components/atoms/button'
import { Empty, Notice } from '@/components/molecules/Fields'
import { Dialog } from '@/components/atoms/dialog'
import { Itinerary } from '@/components/molecules/Itinerary'
export const labels: Record<OrderState, string> = {
  waiting: 'Szolgáltatói jóváhagyásra vár',
  confirmed: 'Visszaigazolva',
  declined: 'Elutasítva',
  cancelled: 'Visszavonva',
  expired: 'Lejárt',
}
export const replies = {
  pending: 'Válaszra vár',
  accepted: 'Elfogadva',
  declined: 'Elutasítva',
  cancelled: 'Lezárva',
  expired: 'Lejárt',
}
export function Orders() {
  const { t: tr } = useI18n()

  const { data } = useDemo()
  const [filter, setFilter] = useState('')
  const list = ownOrders(data.orders).filter((o) => !filter || o.status === filter)
  return (
    <section className="stack">
      <div className="headline">
        <h1>{tr('Foglalásaim')}</h1>
        <div className="actions">
          <select
            aria-label={tr('Rendelések szűrése')}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">{tr('Minden állapot')}</option>
            {Object.entries(labels).map(([v, label]) => (
              <option key={v} value={v}>
                {tr(label)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!list.length && (
        <Empty>
          <h3>{tr('Nincs megjeleníthető rendelés.')}</h3>
          <Button asChild>
            <a href="#/">{tr('Csomagok böngészése')}</a>
          </Button>
        </Empty>
      )}
      {list.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </section>
  )
}

export function OrderCard({ order }: { order: Order }) {
  const { t: tr, local, dateTime, weekend } = useI18n()
  const { role, change, providerId, data } = useDemo()
  const guest = role === 'guest'
  const provider = role === 'provider'
  const [accept, setAccept] = useState(false)
  const [reject, setReject] = useState<string>()
  const [reason, setReason] = useState('')
  const [withdraw, setWithdraw] = useState<string>()
  function vote(id: string, yes: boolean) {
    change((d) =>
      decide(byId(d.orders, id), providerId, yes, Date.now(), yes ? undefined : reason.trim()),
    )
    setReject(undefined)
    setAccept(false)
    setReason('')
  }
  // Keep the booked terms and prices, but use the partner's latest contact and venue details.
  const lines = order.lines
    .filter((l) => !provider || l.provider.id === providerId)
    .map((line) => {
      const current = data.providers.find((p) => p.id === line.provider.id)
      if (!current) return line
      return {
        ...line,
        provider: { ...line.provider, phone: current.phone, serviceAddress: current.serviceAddress },
      }
    })
  const waiting = order.status === 'waiting'
  const mine = order.answers[providerId]
  return (
    <>
      <article className="panel stack">
        <div className="headline">
          <div>
            <small>
              {order.sample && <b className="example">{tr('Mintarendelés')} · </b>}
              {order.id} · {weekend(lines[0].offer.start)} {tr('· 2 fő')}
            </small>
            <h2>{local(order.trip.title, order.trip.titleEn)}</h2>
          </div>
          <div className="actions">
            <span className={'status ' + order.status}>{tr(labels[order.status])}</span>
            {guest && <SaveCalendar order={{ ...order, lines }} />}
          </div>
        </div>
        <div className="split">
          <div>
            {lines
              .filter((l, i) => lines.findIndex((v) => v.provider.id === l.provider.id) === i)
              .map((l) => {
                const reply = order.answers[l.provider.id]
                return (
                  <div className="reply" key={l.provider.id}>
                    {reply === 'accepted' ? (
                      <CircleCheck size={20} color="var(--good)" />
                    ) : reply === 'pending' ? (
                      <Clock3 size={20} />
                    ) : (
                      <XCircle size={20} />
                    )}
                    <div>
                      <b>{l.provider.name}</b>
                      {(role === 'admin' || (guest && order.status === 'confirmed')) && (
                        <PhoneLink provider={l.provider} />
                      )}
                    </div>
                    <span>{tr(replies[reply])}</span>
                  </div>
                )
              })}
            {waiting && (
              <p className="text-sm mt-4">
                {tr('Válaszadási határidő:')} {dateTime(order.deadline)}
              </p>
            )}
            {guest && waiting && (
              <p className="muted mt-2">
                {tr(
                  'Megkaptuk a megrendelésed. A végleges visszaigazoláshoz még {count} válasz hiányzik.',
                ).replace(
                  '{count}',
                  String(Object.values(order.answers).filter((r) => r === 'pending').length),
                )}
              </p>
            )}
            {guest && order.status === 'confirmed' && (
              <Notice>
                {tr(
                  'Minden szolgáltató elfogadta a megrendelést. A foglalásod végleges. Az összesítő e-mail címzettje a demóban:',
                )}{' '}
                {order.contact.email}.
              </Notice>
            )}
            {order.reason && (!provider || mine === 'declined') && (
              <p>
                {tr('Elutasítás oka:')} {tr(order.reason)}
              </p>
            )}
            {provider && waiting && mine === 'accepted' && (
              <p className="muted">{tr('A többi partner válaszára várunk.')}</p>
            )}
            {provider && waiting && mine === 'pending' && (
              <div className="actions mt-5">
                <Button onClick={() => setAccept(true)}>
                  <Check />
                  {tr('Elfogadom')}
                </Button>
                <Button variant="outline" onClick={() => setReject(order.id)}>
                  {tr('Elutasítom')}
                </Button>
              </div>
            )}
          </div>
          <div>
            {!provider || order.status === 'confirmed' ? (
              <>
                <p>
                  {order.contact.name} · {order.contact.email}
                </p>
                {order.contact.phone && <p>{order.contact.phone}</p>}
                {!provider && order.contact.note && <p className="muted">{order.contact.note}</p>}
              </>
            ) : (
              waiting && (
                <p className="muted">{tr('Kapcsolati adatok a visszaigazolás után érhetők el.')}</p>
              )
            )}
            <Itinerary lines={lines} navigate={guest || role === 'admin'} />
          </div>
        </div>
        {!provider && waiting && (
          <button className="link" onClick={() => setWithdraw(order.id)}>
            {tr('Rendelés visszavonása')}
          </button>
        )}
        <OrderLog order={order} />
      </article>
      {accept && waiting && mine === 'pending' && (
        <Dialog nested title={tr('Biztosan elfogadod a rendelést?')} onClose={() => setAccept(false)}>
          <div className="stack confirm-body">
            <b>
              {order.id} · {local(order.trip.title, order.trip.titleEn)}
            </b>
            <p>
              {weekend(lines[0].offer.start)} ·{' '}
              {lines.map((l) => local(l.offer.title, l.offer.titleEn)).join(', ')}
            </p>
            <p>
              {tr(
                'Az elfogadással vállalod a felsorolt szolgáltatások teljesítését. A válaszodat utólag nem módosíthatod.',
              )}
            </p>
            <div className="actions">
              <Button variant="outline" onClick={() => setAccept(false)}>
                {tr('Mégse')}
              </Button>
              <Button onClick={() => vote(order.id, true)}>{tr('Elfogadás megerősítése')}</Button>
            </div>
          </div>
        </Dialog>
      )}
      {reject && waiting && mine === 'pending' && (
        <Dialog
          nested
          title={tr('Biztosan elutasítod a rendelést?')}
          onClose={() => {
            setReject(undefined)
            setReason('')
          }}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              vote(reject, false)
            }}
          >
            <b>
              {order.id} · {local(order.trip.title, order.trip.titleEn)} ·{' '}
              {weekend(lines[0].offer.start)}
            </b>
            <p>{tr('A teljes csomag meghiúsul, a foglalt keretek felszabadulnak.')}</p>
            <label className="field">
              {tr('Indok')}
              <textarea required value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <div className="actions confirm-body">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setReject(undefined)
                  setReason('')
                }}
              >
                {tr('Mégse')}
              </Button>
              <Button type="submit" disabled={!reason.trim()} variant="destructive">
                {tr('Elutasítás megerősítése')}
              </Button>
            </div>
          </form>
        </Dialog>
      )}
      {withdraw && waiting && (
        <Dialog
          nested={role === 'admin'}
          title={tr('Visszavonod a megrendelést?')}
          onClose={() => setWithdraw(undefined)}
        >
          <div className="actions">
            <Button variant="outline" onClick={() => setWithdraw(undefined)}>
              {tr('Mégse')}
            </Button>
            <Button
              onClick={() => {
                change((d) =>
                  cancel(byId(d.orders, withdraw), Date.now(), role === 'admin' ? 'admin' : 'guest'),
                )
                setWithdraw(undefined)
              }}
            >
              {tr('Visszavonom')}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
