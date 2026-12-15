import { useState } from 'react'
import { Check, CircleCheck, Clock3, Download, XCircle } from 'lucide-react'
import { byId, sum, type Order, type OrderState } from '@/demo/model'
import { useDemo } from '@/demo/store'
import { cancel, decide } from '@/demo/actions'
import { dateTime, weekend } from '@/lib/utils'
import { Button } from '@/components/atoms/button'
import { Empty, Notice } from '@/components/molecules/Fields'
import { Dialog } from '@/components/atoms/dialog'
import { Itinerary } from '@/components/molecules/Itinerary'
const labels: Record<OrderState, string> = {
  waiting: 'Szolgáltatói jóváhagyásra vár',
  confirmed: 'Visszaigazolva',
  declined: 'Elutasítva',
  cancelled: 'Visszavonva',
  expired: 'Lejárt',
}
const replies = {
  pending: 'Válaszra vár',
  accepted: 'Elfogadva',
  declined: 'Elutasítva',
  cancelled: 'Lezárva',
  expired: 'Lejárt',
}
function exportOrders(orders: Order[]) {
  const rows = [
    ['Rendelés', 'Dátum', 'Csomag', 'Állapot', 'Összeg (Ft)', 'Név', 'E-mail'],
    ...orders.map((o) => [
      o.id,
      o.lines[0].offer.start,
      o.trip.title,
      labels[o.status],
      String(sum(o.lines)),
      o.contact.name,
      o.contact.email,
    ]),
  ]
  const csv = rows
    .map((row) =>
      row.map((cell) => '"' + cell.replace(/^(?=\s*[=+@-])/, "'").replaceAll('"', '""') + '"').join(';'),
    )
    .join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'mozaik-rendelesek.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export function Orders() {
  const { role, data, providerId, change } = useDemo()
  const [reject, setReject] = useState<string>()
  const [reason, setReason] = useState('')
  const [withdraw, setWithdraw] = useState<string>()
  const [filter, setFilter] = useState('')
  const provider = role === 'provider'
  const guest = role === 'guest'
  const list = data.orders.filter(
    (o) => (!provider || !!o.answers[providerId]) && (!filter || o.status === filter),
  )
  function vote(id: string, yes: boolean) {
    change((d) =>
      decide(byId(d.orders, id), providerId, yes, Date.now(), yes ? undefined : reason.trim()),
    )
    setReject(undefined)
    setReason('')
  }
  return (
    <section className="stack">
      <div className="headline">
        <h1>{guest ? 'Foglalásaim' : 'Megrendelések'}</h1>
        <div className="actions">
          <select
            aria-label="Rendelések szűrése"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Minden állapot</option>
            {Object.entries(labels).map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
          {role === 'admin' && (
            <Button disabled={!list.length} onClick={() => exportOrders(list)}>
              <Download /> CRM-export
            </Button>
          )}
        </div>
      </div>
      {!list.length && (
        <Empty>
          <h3>Nincs megjeleníthető rendelés.</h3>
          {guest && (
            <Button asChild>
              <a href="#/">Csomagok böngészése</a>
            </Button>
          )}
        </Empty>
      )}
      {list.map((order) => {
        const lines = order.lines.filter((l) => !provider || l.provider.id === providerId)
        const waiting = order.status === 'waiting'
        const mine = order.answers[providerId]
        return (
          <article className="panel stack" key={order.id}>
            <div className="headline">
              <div>
                <small>
                  {order.id} · {weekend(lines[0].offer.start)} · 2 fő
                </small>
                <h2>{order.trip.title}</h2>
              </div>
              <span className={'status ' + order.status}>{labels[order.status]}</span>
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
                          <CircleCheck size={20} color="#087d65" />
                        ) : reply === 'pending' ? (
                          <Clock3 size={20} />
                        ) : (
                          <XCircle size={20} />
                        )}
                        <b>{l.provider.name}</b>
                        <span>{replies[reply]}</span>
                      </div>
                    )
                  })}
                {waiting && (
                  <p className="text-sm mt-4">Válaszadási határidő: {dateTime(order.deadline)}</p>
                )}
                {guest && waiting && (
                  <p className="muted mt-2">
                    Megkaptuk a megrendelésed. A végleges visszaigazoláshoz még{' '}
                    {Object.values(order.answers).filter((r) => r === 'pending').length} válasz hiányzik.
                  </p>
                )}
                {guest && order.status === 'confirmed' && (
                  <Notice>
                    Minden szolgáltató elfogadta a megrendelést. A foglalásod végleges. Az összesítő
                    e-mail címzettje a demóban: {order.contact.email}.
                  </Notice>
                )}
                {order.reason && !provider && <p>Elutasítás oka: {order.reason}</p>}
                {provider && waiting && mine === 'accepted' && (
                  <p className="muted">A többi partner válaszára várunk.</p>
                )}
                {provider && waiting && mine === 'pending' && (
                  <div className="actions mt-5">
                    <Button onClick={() => vote(order.id, true)}>
                      <Check />
                      Elfogadom
                    </Button>
                    <Button variant="outline" onClick={() => setReject(order.id)}>
                      Elutasítom
                    </Button>
                  </div>
                )}
              </div>
              <div>
                <p>
                  {order.contact.name} · {order.contact.email}
                </p>
                {order.contact.phone && <p>{order.contact.phone}</p>}
                {order.contact.note && <p className="muted">{order.contact.note}</p>}
                <Itinerary lines={lines} />
              </div>
            </div>
            {!provider && waiting && (
              <button className="link" onClick={() => setWithdraw(order.id)}>
                Rendelés visszavonása
              </button>
            )}
          </article>
        )
      })}
      {reject && (
        <Dialog title="Rendelés elutasítása" onClose={() => setReject(undefined)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              vote(reject, false)
            }}
          >
            <p>A teljes csomag meghiúsul, a foglalt keretek felszabadulnak.</p>
            <label className="field">
              Indok
              <textarea required value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <Button disabled={!reason.trim()} variant="destructive">
              Elutasítás megerősítése
            </Button>
          </form>
        </Dialog>
      )}
      {withdraw && (
        <Dialog title="Visszavonod a megrendelést?" onClose={() => setWithdraw(undefined)}>
          <div className="actions">
            <Button variant="outline" onClick={() => setWithdraw(undefined)}>
              Mégse
            </Button>
            <Button
              onClick={() => {
                change((d) => cancel(byId(d.orders, withdraw)))
                setWithdraw(undefined)
              }}
            >
              Visszavonom
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
