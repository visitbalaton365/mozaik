import { byId, DAY } from './model'
import { sampleAddresses } from './locations'
import { seed, application } from './seed'
import { cancel, decide, expire, placeOrder } from './actions'

export function demoWithOrders(now = Date.now()) {
  const data = seed(new Date(now))
  function sample(name: string, email: string, hoursAgo: number, tripId = 'bike') {
    const created = now - (hoursAgo * DAY) / 24
    const order = byId(
      data.orders,
      placeOrder(data, tripId, { name, email, phone: '', note: '' }, created),
    )
    order.sample = true
    order.guestId = email === 'anna@example.com' ? 'anna' : order.id
    return order
  }
  const declined = sample('Teszt Márton', 'marton@example.com', 30)
  decide(declined, 'bike-2', false, declined.created + 60000, 'Időjárás miatt nem elérhető.')
  const confirmed = sample('Minta Anna', 'anna@example.com', 18)
  Object.keys(confirmed.answers).forEach((id, i) =>
    decide(confirmed, id, true, confirmed.created + (i + 1) * 900000),
  )
  const waiting = sample('Példa Júlia', 'julia@example.com', 2)
  decide(waiting, 'bike-1', true, now - 4800000)
  decide(waiting, 'bike-2', true, now - 2400000)
  // Different amounts, dates and states for sorting, without using the first Gastro weekend.
  const history = [
    ['wine', 'Nagy Kata', 'confirmed'],
    ['kayak', 'Barta Márk', 'declined'],
    ['spa', 'Kis Dóra', 'waiting'],
    ['hike', 'Szalai Luca', 'expired'],
    ['tihany', 'Tóth Gergely', 'confirmed'],
    ['spa', 'Seres Petra', 'confirmed'],
    ['kayak', 'Fodor Mihály', 'expired'],
    ['wine', 'Bakos Endre', 'cancelled'],
    ['hike', 'Németh Klára', 'confirmed'],
    ['tihany', 'Szűcs Iván', 'declined'],
  ] as const
  history.forEach(([trip, name, state], index) => {
    const order = sample(
      name,
      'minta' + (index + 1) + '@example.com',
      state === 'waiting' ? 9 : 40 + index * 7,
      trip,
    )
    const providers = Object.keys(order.answers)
    if (state === 'confirmed')
      providers.forEach((id, i) => decide(order, id, true, order.created + (i + 1) * 1200000))
    if (state === 'declined')
      decide(order, providers[0], false, order.created + 60000, 'Időjárás miatt nem elérhető.')
    if (state === 'cancelled') cancel(order, order.created + 1800000)
  })
  expire(data, now)
  data.orders.sort((a, b) => b.created - a.created)
  data.applications.push(
    application({
      id: 'napfeny',
      name: 'Napfény Panzió',
      company: 'Napfény Vendéglátó Kft.',
      ...sampleAddresses('napfeny'),
      region: 'Déli part',
      email: 'napfeny@example.com',
      phone: '+36205550118',
    }),
  )
  data.products.push({
    id: 'wine-lunch',
    name: 'Kétfogásos ebéd',
    kind: 'lunch',
    provider: 'wine-2',
    price: 6900,
    vatRate: 5,
    approved: false,
  })
  data.providers.forEach((p, i) => {
    if (i > 0 && i % 3 !== 0) p.checked = true
  })
  data.adminSeen = { szolgaltatok: data.providers.slice(0, -1).map((p) => p.id) }
  return data
}
