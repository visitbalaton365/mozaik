import { useState } from 'react'
import { Download, RotateCcw, ArrowDown, ArrowUp, ListOrdered } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { clean } from '@/lib/utils'
import { useDemo } from '@/demo/store'
import { sum, type Order } from '@/demo/model'
import { download, exportRows } from '@/demo/privacy'
import { Button } from '@/components/atoms/button'
import { Dialog } from '@/components/atoms/dialog'
import { DataTable, SearchBox, type Column } from '@/components/molecules/DataTable'
import { SelectField } from '@/components/molecules/Fields'
import { OrderCard, labels, replies } from '@/components/organisms/Orders'

const blank = { query: '', state: '', date: '', provider: '', reply: '' }
const arrival = (o: Order) => o.lines[0].offer.start
const responses = (o: Order) => Object.values(o.answers).filter((a) => a === 'accepted').length

export function BookingTable() {
  const { t, local, lang, dateTime, weekend, money } = useI18n()
  const { data, change, role, providerId } = useDemo()
  const provider = role === 'provider'
  const heading = provider ? 'Megrendelések' : 'Rendelések'
  const orders = provider ? data.orders.filter((o) => Object.hasOwn(o.answers, providerId)) : data.orders
  const lines = (o: Order) => (provider ? o.lines.filter((l) => l.provider.id === providerId) : o.lines)
  const canSeeGuest = (o: Order) => !provider || o.status === 'confirmed'
  const guestName = (o: Order) => (canSeeGuest(o) ? o.contact.name : '–')
  const manual = !provider && !!data.manualQueue
  const orderIds = new Set(orders.map((o) => o.id))
  const queue = (data.queue ?? []).filter((id) => orderIds.has(id))
  const ranked = new Set(queue)
  queue.push(...orders.map((o) => o.id).filter((id) => !ranked.has(id)))
  const rank = new Map(queue.map((id, i) => [id, i]))
  const [filters, set] = useState(blank)
  const [selected, open] = useState<string>()
  const current = orders.find((o) => o.id === selected)
  const title = (o: Order) => local(o.trip.title, o.trip.titleEn)
  const providers = new Map(
    orders.flatMap((o) => o.lines.map((l) => [l.provider.id, l.provider.name] as const)),
  )
  const dates = [...new Set(orders.map(arrival))].sort()
  const list = orders.filter(
    (o) =>
      (!filters.state || o.status === filters.state) &&
      (!filters.date || arrival(o) === filters.date) &&
      (!filters.provider || !!o.answers[filters.provider]) &&
      (!filters.reply || o.answers[providerId] === filters.reply) &&
      clean(
        [
          o.id,
          ...(canSeeGuest(o) ? [o.contact.name, o.contact.email] : []),
          o.trip.title,
          title(o),
          ...lines(o).flatMap((l) => [l.provider.name, l.offer.title, l.offer.titleEn, l.product.name]),
        ].join(' '),
      ).includes(clean(filters.query)),
  )
  if (manual) list.sort((a, b) => rank.get(a.id)! - rank.get(b.id)!)
  const visibleRank = new Map(list.map((o, i) => [o.id, i]))
  function move(id: string, direction: number) {
    const item = list[visibleRank.get(id)! + direction]
    if (!item) return
    const from = rank.get(id)!,
      to = rank.get(item.id)!
    const next = [...queue]
    next[from] = item.id
    next[to] = id
    change((d) => {
      d.queue = next
    })
  }
  const columns: Column<Order>[] = [
    {
      id: 'id',
      title: 'Rendelés',
      sortBy: (o) => o.id,
      cell: (o) => (
        <>
          <b>{o.id}</b>
          {o.sample && <small>{t('Minta')}</small>}
        </>
      ),
    },
    {
      id: 'created',
      title: 'Leadás',
      sortBy: (o) => o.created,
      cell: (o) => <span className="keep">{dateTime(o.created)}</span>,
    },
    { id: 'name', title: 'Vendég', sortBy: guestName, cell: guestName },
    { id: 'title', title: 'Csomag', sortBy: title, cell: (o) => <b>{title(o)}</b> },
    {
      id: 'arrival',
      title: 'Időpont',
      sortBy: arrival,
      cell: (o) => <span className="keep">{weekend(arrival(o))}</span>,
    },
    {
      id: 'amount',
      title: provider ? 'Saját összeg' : 'Összeg',
      align: 'right',
      sortBy: (o) => sum(lines(o)),
      cell: (o) => <b className="keep">{money(sum(lines(o)))}</b>,
    },
    {
      id: 'status',
      title: 'Állapot',
      sortBy: (o) => t(labels[o.status]),
      cell: (o) => (
        <span className={'status ' + o.status} title={t(labels[o.status])}>
          {t(o.status === 'waiting' ? 'Függőben' : labels[o.status])}
        </span>
      ),
    },
    {
      id: 'deadline',
      title: 'Határidő',
      sortBy: (o) => (o.status === 'waiting' ? o.deadline : Number.MAX_SAFE_INTEGER),
      cell: (o) => (o.status === 'waiting' ? <span className="keep">{dateTime(o.deadline)}</span> : '–'),
    },
  ]
  if (!provider)
    columns.push({
      id: 'accepted',
      title: 'Jóváhagyás',
      sortBy: (o) => responses(o) / Object.keys(o.answers).length,
      cell: (o) => (
        <span className="keep">
          {responses(o)} / {Object.keys(o.answers).length}
        </span>
      ),
    })
  else {
    columns.splice(1, 0, {
      id: 'reply',
      title: 'Saját válasz',
      sortBy: (o) => t(replies[o.answers[providerId]]),
      cell: (o) => (
        <span
          className={
            'status ' +
            (o.answers[providerId] === 'pending'
              ? 'waiting'
              : o.answers[providerId] === 'accepted'
                ? 'confirmed'
                : o.answers[providerId])
          }
        >
          {t(replies[o.answers[providerId]])}
        </span>
      ),
    })
  }
  if (manual)
    columns.unshift({
      id: 'priority',
      title: 'Sorrend',
      sortBy: (o) => rank.get(o.id)!,
      cell: (o) => (
        <div className="queue-controls">
          <button
            className="icon-btn"
            type="button"
            disabled={!visibleRank.get(o.id)}
            aria-label={t('Feljebb') + ': ' + o.id}
            onClick={(e) => {
              e.stopPropagation()
              move(o.id, -1)
            }}
          >
            <ArrowUp size={16} />
          </button>
          <button
            className="icon-btn"
            type="button"
            disabled={visibleRank.get(o.id) === list.length - 1}
            aria-label={t('Lejjebb') + ': ' + o.id}
            onClick={(e) => {
              e.stopPropagation()
              move(o.id, 1)
            }}
          >
            <ArrowDown size={16} />
          </button>
        </div>
      ),
    })
  function exportOrders(orders: Order[]) {
    const rows = exportRows(orders, lang, labels)
    const csv = rows
      .map((row) =>
        row
          .map((cell) => '"' + cell.replace(/^(?=\s*[=+@-])/, "'").replaceAll('"', '""') + '"')
          .join(';'),
      )
      .join('\r\n')
    download('\uFEFF' + csv, 'mozaik-rendelesek.csv', 'text/csv;charset=utf-8')
  }
  return (
    <div className={provider ? 'stack admin-list' : 'wrap page admin-list'}>
      <div className="headline">
        <h1>{t(heading)}</h1>
      </div>
      <div className="admin-filters bookings-filters">
        <SearchBox
          value={filters.query}
          label={provider ? 'Azonosító, csomag, termék' : 'Azonosító, vendég, csomag'}
          onChange={(query) => set({ ...filters, query })}
        />
        <SelectField
          label={t('Állapot')}
          value={filters.state}
          onChange={(e) => set({ ...filters, state: e.target.value })}
        >
          <option value="">{t('Összes')}</option>
          {Object.entries(labels).map(([v, label]) => (
            <option key={v} value={v}>
              {t(label)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('Időpont')}
          value={filters.date}
          onChange={(e) => set({ ...filters, date: e.target.value })}
        >
          <option value="">{t('Bármikor')}</option>
          {dates.map((d) => (
            <option key={d} value={d}>
              {weekend(d)}
            </option>
          ))}
        </SelectField>
        {provider ? (
          <SelectField
            label={t('Saját válasz')}
            value={filters.reply}
            onChange={(e) => set({ ...filters, reply: e.target.value })}
          >
            <option value="">{t('Összes')}</option>
            {Object.entries(replies).map(([v, label]) => (
              <option key={v} value={v}>
                {t(label)}
              </option>
            ))}
          </SelectField>
        ) : (
          <SelectField
            label={t('Szolgáltató')}
            value={filters.provider}
            onChange={(e) => set({ ...filters, provider: e.target.value })}
          >
            <option value="">{t('Összes')}</option>
            {[...providers]
              .sort((a, b) => a[1].localeCompare(b[1], lang))
              .map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
          </SelectField>
        )}
        <Button
          variant="outline"
          aria-label={t('Szűrők törlése')}
          title={t('Szűrők törlése')}
          size="icon"
          onClick={() => set(blank)}
        >
          <RotateCcw />
        </Button>
      </div>
      <DataTable
        items={list}
        manual={manual}
        columns={columns}
        initialSort={{ key: 'created', desc: true }}
        open={(o) => open(o.id)}
        caption={heading}
        filterKey={JSON.stringify([filters, manual])}
        action={
          provider
            ? undefined
            : (ordered) => (
                <div className="table-actions">
                  <Button
                    size="sm"
                    variant={manual ? 'secondary' : 'outline'}
                    aria-pressed={manual}
                    onClick={() =>
                      change((d) => {
                        d.manualQueue = !manual
                      })
                    }
                  >
                    <ListOrdered />
                    {t(manual ? 'Oszlop szerinti rendezés' : 'Kézi sorrend')}
                  </Button>
                  <Button size="sm" disabled={!ordered.length} onClick={() => exportOrders(ordered)}>
                    <Download />
                    {t('CRM-export')}
                  </Button>
                </div>
              )
        }
        detailLabel={(o) => t('Rendelés részletei') + ': ' + o.id}
      />
      <small>
        {t(
          provider
            ? 'A saját összeg csak a te tételeidet tartalmazza. A vendég adatait a visszaigazolás után láthatod.'
            : 'A CRM-export csak külön marketingengedéllyel tartalmaz nevet és e-mail-címet.',
        )}
      </small>
      {current && (
        <Dialog expanded title={t('Rendelés részletei')} onClose={() => open(undefined)}>
          <OrderCard order={current} />
        </Dialog>
      )}
    </div>
  )
}
