import { byId, DAY } from './model'
import { seed } from './seed'
import { decide, placeOrder } from './actions'

export function demoWithOrders(now = Date.now()) {
  const data = seed(new Date(now))
  function sample(name: string, email: string, hoursAgo: number) {
    const created = now - (hoursAgo * DAY) / 24
    const order = byId(
      data.orders,
      placeOrder(data, 'bike', { name, email, phone: '', note: '' }, created),
    )
    order.sample = true
    order.guestId = email === 'anna@example.com' ? 'anna' : order.id
    return order
  }
  const declined = sample('Teszt Márton', 'marton@example.com', 30)
  decide(declined, 'bike-2', false, declined.created + 60000, 'Időjárás miatt nem elérhető.')
  const confirmed = sample('Minta Anna', 'anna@example.com', 18)
  for (const id of Object.keys(confirmed.answers)) decide(confirmed, id, true, now)
  const waiting = sample('Példa Júlia', 'julia@example.com', 2)
  decide(waiting, 'bike-1', true, now)
  decide(waiting, 'bike-2', true, now)
  return data
}
