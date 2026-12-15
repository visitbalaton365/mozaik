import { download, exportRows, ownOrders } from '@/demo/privacy'
import type { Language } from '@/lib/messages'
import { useI18n } from '@/lib/language'
import { useState } from 'react'
import { Check, CircleCheck, Clock3, Download, XCircle } from 'lucide-react'
import { byId, type Order, type OrderState } from '@/demo/model'
import { useDemo } from '@/demo/store'
import { cancel, decide } from '@/demo/actions'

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
function exportOrders(orders: Order[], lang: Language) {
  const rows = exportRows(orders, lang, labels)
  const csv = rows
    .map((row) =>
      row.map((cell) => '"' + cell.replace(/^(?=\s*[=+@-])/, "'").replaceAll('"', '""') + '"').join(';'),
    )
    .join('\r\n')
  download('\uFEFF' + csv, 'mozaik-rendelesek.csv', 'text/csv;charset=utf-8')
}
export function Orders() {
  const { t: tr, local, lang, dateTime, weekend } = useI18n()

  const { role, data, providerId, change } = useDemo()
  const [reject, setReject] = useState<string>()
  const [reason, setReason] = useState('')
  const [withdraw, setWithdraw] = useState<string>()
  const [filter, setFilter] = useState('')
  const provider = role === 'provider'
  const guest = role === 'guest'
  const list = (guest ? ownOrders(data.orders) : data.orders).filter(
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
        <h1>{tr(guest ? 'Foglalásaim' : 'Megrendelések')}</h1>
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
          {role === 'admin' && (
            <Button disabled={!list.length} onClick={() => exportOrders(list, lang)}>
              <Download /> {tr('CRM-export')}
            </Button>
          )}
        </div>
      </div>
      {role === 'admin' && (
        <small>
          {tr('A CRM-export csak külön marketingengedéllyel tartalmaz nevet és e-mail-címet.')}
        </small>
      )}
      {!list.length && (
        <Empty>
          <h3>{tr('Nincs megjeleníthető rendelés.')}</h3>
          {guest && (
            <Button asChild>
              <a href="#/">{tr('Csomagok böngészése')}</a>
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
                  {order.sample && <b className="example">{tr('Mintarendelés')} · </b>}
                  {order.id} · {weekend(lines[0].offer.start)} {tr('· 2 fő')}
                </small>
                <h2>{local(order.trip.title, order.trip.titleEn)}</h2>
              </div>
              <span className={'status ' + order.status}>{tr(labels[order.status])}</span>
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
                        <b>{l.provider.name}</b>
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
                {order.reason && !provider && (
                  <p>
                    {tr('Elutasítás oka:')} {tr(order.reason)}
                  </p>
                )}
                {provider && waiting && mine === 'accepted' && (
                  <p className="muted">{tr('A többi partner válaszára várunk.')}</p>
                )}
                {provider && waiting && mine === 'pending' && (
                  <div className="actions mt-5">
                    <Button onClick={() => vote(order.id, true)}>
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
                <Itinerary lines={lines} />
              </div>
            </div>
            {!provider && waiting && (
              <button className="link" onClick={() => setWithdraw(order.id)}>
                {tr('Rendelés visszavonása')}
              </button>
            )}
          </article>
        )
      })}
      {reject && (
        <Dialog title={tr('Rendelés elutasítása')} onClose={() => setReject(undefined)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              vote(reject, false)
            }}
          >
            <p>{tr('A teljes csomag meghiúsul, a foglalt keretek felszabadulnak.')}</p>
            <label className="field">
              {tr('Indok')}
              <textarea required value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <Button disabled={!reason.trim()} variant="destructive">
              {tr('Elutasítás megerősítése')}
            </Button>
          </form>
        </Dialog>
      )}
      {withdraw && (
        <Dialog title={tr('Visszavonod a megrendelést?')} onClose={() => setWithdraw(undefined)}>
          <div className="actions">
            <Button variant="outline" onClick={() => setWithdraw(undefined)}>
              {tr('Mégse')}
            </Button>
            <Button
              onClick={() => {
                change((d) => cancel(byId(d.orders, withdraw)))
                setWithdraw(undefined)
              }}
            >
              {tr('Visszavonom')}
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  )
}
