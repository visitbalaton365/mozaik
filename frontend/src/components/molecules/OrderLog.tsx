import { History } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { useDemo } from '@/demo/store'
import type { Order, OrderEvent } from '@/demo/model'

export function OrderLog({ order }: { order: Order }) {
  const { t, lang } = useI18n()
  const { role, providerId } = useDemo()
  const events: OrderEvent[] = order.events ?? [{ kind: 'created', at: order.created }]
  const format = new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  function describe(event: OrderEvent) {
    switch (event.kind) {
      case 'created':
        return t('A vendég leadta a rendelést.')
      case 'expired':
        return t('Lejárt a válaszadási határidő. A keretek felszabadultak.')
      case 'confirmed':
        return t('Minden szolgáltató jóváhagyta a rendelést. A foglalás végleges.')
      case 'cancelled':
        return t(
          event.actor === 'admin'
            ? 'Az admin visszavonta a rendelést.'
            : 'A vendég visszavonta a rendelést.',
        )
      case 'accepted':
      case 'declined': {
        const name =
          role === 'provider' && providerId !== event.providerId
            ? t('Másik szolgáltató')
            : order.lines.find((l) => l.provider.id === event.providerId)?.provider.name
        return (
          name +
          ' · ' +
          t(
            event.kind === 'accepted'
              ? 'Elfogadta a rendelést.'
              : 'Elutasította a rendelést. A keretek felszabadultak.',
          )
        )
      }
    }
  }
  return (
    <section className="order-log">
      <h3>
        <History size={19} aria-hidden />
        {t('Rendelési napló')}
      </h3>
      <ol>
        {events.map((event, i) => (
          <li key={i} className={event.kind}>
            <time dateTime={new Date(event.at).toISOString()}>{format.format(event.at)}</time>
            <span>{describe(event)}</span>
          </li>
        ))}
      </ol>
      {!order.events && <small>{t('Ennél a régebbi rendelésnél csak a leadás ideje ismert.')}</small>}
    </section>
  )
}
