import {
  byId,
  DAY,
  free,
  linesFor,
  validate,
  validateTrip,
  type Contact,
  type Demo,
  type Offer,
  type Order,
  type OrderEvent,
  type Trip,
} from './model'
import { lead } from './seed'

/** In this browser-only prototype one offer covers all slots of the same weekend. */
export function addOffer(data: Demo, offer: Offer, now: number) {
  const item = byId(data.products, offer.product)
  const owner = byId(data.providers, item.provider)
  if (!item.approved || !owner.email.trim()) throw Error('Ellenőrizd a terméket és a kapcsolattartót!')
  if (
    !Number.isInteger(offer.capacity) ||
    offer.capacity < 1 ||
    !Number.isFinite(offer.discount) ||
    offer.discount < 0 ||
    offer.discount > 100 ||
    ![offer.title, offer.titleEn, offer.terms, offer.termsEn].every((text) => text.trim())
  )
    throw Error('Ellenőrizd a keretet, a kedvezményt és a feltételeket!')
  if (!(offer.deadline > now && offer.deadline < new Date(offer.start + 'T00:00').getTime()))
    throw Error('A határidőnek a jelenlegi idő és az érkezés közé kell esnie.')
  if (
    data.offers.some(
      (o) =>
        o.product === offer.product &&
        o.start === offer.start &&
        (o.active || free(data, o) < o.capacity),
    )
  )
    throw Error('Ezen a hétvégén már van aktív vagy foglalt keret erre a termékre.')
  data.offers.unshift(offer)
  const options = linesFor(
    data,
    data.offers.filter((o) => o.start === offer.start).map((o) => o.id),
  )
  const compatible = options.filter(
    (l) =>
      l.provider.area === owner.area &&
      l.provider.region === owner.region &&
      l.product.approved &&
      l.offer.active &&
      l.offer.deadline > now &&
      free(data, l.offer) >= l.quantity,
  )
  const ids = ['room', 'meal', 'bike'].map((kind) => {
    const list = compatible.filter((l) => l.product.kind === kind)
    return (
      kind === item.kind
        ? list.find((l) => l.offer.id === offer.id)
        : list.sort(
            (a, b) =>
              Math.floor(free(data, b.offer) / b.quantity) -
                Math.floor(free(data, a.offer) / a.quantity) ||
              a.amount - b.amount ||
              a.offer.id.localeCompare(b.offer.id),
          )[0]
    )?.offer.id
  })
  if (!ids.includes(offer.id) || ids.some((v) => !v)) return false
  const items = ids as string[]
  if (validate(data, items, now, 'gastro-bike')) return false
  const room = linesFor(data, items)[0]
  data.trips.unshift({
    id: 'auto-' + offer.id,
    items,
    template: 'gastro-bike',
    title: 'Gastro Bringa hétvége',
    description:
      room.provider.id === 'bike-0'
        ? lead
        : 'Két éjszaka pihenés és egy nap kerékpározás a Balatonnál. Szombaton közös vacsora zárja a napot.',
    category: 'Aktív',
    image: 'bike',
    status: 'draft',
  })
  return true
}
export function publish(data: Demo, trip: Trip, now: number) {
  const error = validateTrip(data, trip, now)
  if (error) throw Error(error)
  if (!trip.title.trim() || !trip.description.trim()) throw Error('Adj címet és leírást a csomagnak!')
  const existing = data.trips.find((t) => t.id === trip.id)
  if (existing?.status === 'published') throw Error('Ez a csomag már megjelent.')
  if (existing) Object.assign(existing, trip, { status: 'published' })
  else data.trips.unshift({ ...trip, status: 'published' })
}
export function placeOrder(
  data: Demo,
  tripId: string,
  contact: Contact,
  now: number,
  marketing = false,
) {
  const trip = byId(data.trips, tripId)
  if (trip.status !== 'published') throw Error('A csomag most nem rendelhető.')
  const error = validateTrip(data, trip, now)
  if (error) throw Error(error)
  if (!contact.name.trim() || !contact.email.trim()) throw Error('Add meg a neved és az e-mail-címed!')
  const lines = linesFor(data, trip.items)
  const id = 'MZ-' + String(1001 + data.orders.length)
  const deadline = Math.min(now + DAY, ...lines.map((l) => l.offer.deadline))
  const order: Order = {
    id,
    guestId: 'anna',
    ...(marketing ? { marketingAt: now } : {}),
    created: now,
    events: [{ kind: 'created', at: now }],
    deadline,
    contact,
    trip,
    lines,
    status: 'waiting',
    answers: Object.fromEntries(lines.map((l) => [l.provider.id, 'pending'])),
  }
  data.orders.unshift(structuredClone(order))
  return id
}
function record(order: Order, event: OrderEvent) {
  order.events ??= [{ kind: 'created', at: order.created }]
  order.events.push(event)
}
function close(order: Order, event: OrderEvent & { kind: 'cancelled' | 'expired' | 'declined' }) {
  const status = event.kind
  record(order, event)
  order.status = status
  for (const [key, value] of Object.entries(order.answers)) {
    if (value === 'pending') order.answers[key] = status === 'expired' ? 'expired' : 'cancelled'
  }
}
export function expire(data: Demo, now: number) {
  for (const order of data.orders)
    if (order.status === 'waiting' && order.deadline <= now)
      close(order, { kind: 'expired', at: order.deadline })
}
export function decide(order: Order, providerId: string, accept: boolean, now: number, reason?: string) {
  if (order.status !== 'waiting' || order.answers[providerId] !== 'pending') return
  if (order.deadline <= now) return close(order, { kind: 'expired', at: order.deadline })
  if (!accept) {
    order.answers[providerId] = 'declined'
    order.reason = reason
    close(order, { kind: 'declined', at: now, providerId })
    return
  }
  order.answers[providerId] = 'accepted'
  record(order, { kind: 'accepted', providerId, at: now })
  if (Object.values(order.answers).every((x) => x === 'accepted')) {
    order.status = 'confirmed'
    record(order, { kind: 'confirmed', at: now })
  }
}
export function cancel(order: Order, now: number, actor: 'guest' | 'admin' = 'guest') {
  if (order.status !== 'waiting') return
  if (order.deadline <= now) return close(order, { kind: 'expired', at: order.deadline })
  close(order, { kind: 'cancelled', actor, at: now })
}
