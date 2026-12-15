import { expect, it } from 'vitest'
import { cancel, decide, expire, placeOrder, publish } from './actions'
import { byId, linesFor } from './model'
import { availableLines } from './picker'
import { leastUsed, ranking } from './ranking'
import { seed } from './seed'

const date = new Date(2026, 11, 15, 12)
const now = date.getTime()
const contact = { name: 'Teszt Elek', email: 'elek@example.com', phone: '', note: '' }

it('1 és 2 megjelenés, 20 és 10% kedvezmény: 1,35 pont, majd a szünettel visszacsökken', () => {
  const d = seed(date)
  const first = byId(d.trips, 'bike')
  first.items = ['bike-0', 'bike-1']
  byId(d.offers, 'bike-1').discount = 10
  // A different offer for the same dinner on a different weekend.
  const other = {
    ...byId(d.trips, 'spa'),
    id: 'other',
    items: ['spa-0', 'next-bike-1'],
    allowOtherAreas: true,
  }
  publish(d, other, now)
  expect(ranking(d, now).scores.get(first.id)).toBe(1.35)
  byId(d.trips, other.id).status = 'paused'
  const result = ranking(d, now)
  expect(result.scores.get(first.id)).toBe(0.85)
  expect(result.usage.products.get('bike-1')).toBe(1)
  expect(result.usage.offers.has('next-bike-1')).toBe(false)
  expect(result.usage.offers.has('bike-1')).toBe(true)
  expect(result.usage.products.get('tihany-1')).toBe(1)
})

it('a teljesen ingyenes csomag egy pont előnyt kap, holtversenyben a korábbi időpont nyer', () => {
  const d = seed(date)
  for (const id of byId(d.trips, 'hike').items) byId(d.offers, id).discount = 100
  const { recommended, scores, active } = ranking(d, now)
  expect(scores.get('hike')).toBe(0)
  const ids = d.trips
    .filter((t) => active.has(t.id))
    .sort(recommended)
    .map((t) => t.id)
  expect(ids[0]).toBe('hike')
  expect(ids.indexOf('wine')).toBeLessThan(ids.indexOf('tihany'))
})

it('foglalás, visszavonás, lejárat vagy inaktiválás szinkronban tartja a számokat', () => {
  const d = seed(date)
  const bike = byId(d.offers, 'bike-2')
  bike.capacity = 2
  const order = byId(d.orders, placeOrder(d, 'bike', contact, now))
  const count = (at = now) => ranking(d, at).usage.products.get('bike-0')
  expect(count()).toBe(0)
  cancel(order, now + 1, 'admin')
  expect(count()).toBe(1)
  expect(count(bike.deadline)).toBe(0)
  bike.active = false
  expect(count()).toBe(0)
  expect(order.events?.at(-1)).toEqual({ kind: 'cancelled', actor: 'admin', at: now + 1 })
})

it('a körzet kézzel feloldható, az időpont és az ütközés nem; az új termék megelőzi az új felajánlást', () => {
  const d = seed(date)
  const { usage } = ranking(d, now)
  const all = availableLines(d, [], now).sort(leastUsed(usage))
  expect(all.slice(0, 2).map((l) => l.product.kind)).toEqual(['lunch', 'lunch'])
  expect(all[2].offer.id).toMatch(/^next-/)
  const items = ['spa-0', 'next-bike-1']
  const selected = linesFor(d, ['spa-0'])
  const candidates = (override = false) =>
    availableLines(d, selected, now, undefined, override).map((l) => l.offer.id)
  expect(candidates()).not.toContain('next-bike-1')
  expect(candidates(true)).toContain('next-bike-1')
  expect(candidates(true)).not.toContain('bike-1')
  const trip = { ...byId(d.trips, 'spa'), id: 'mixed', items }
  expect(() => publish(d, trip, now)).toThrow(/körzet/)
  const mixed = { ...trip, allowOtherAreas: true }
  expect(() => publish(d, { ...mixed, items: [...items, 'spa-2'] }, now)).toThrow(/ütközik/)
  publish(d, mixed, now)
  expect(ranking(d, now).active.has('mixed')).toBe(true)
  expect(() => placeOrder(d, 'mixed', contact, now)).not.toThrow()
})

it('a naplóban az ismételt vagy késői döntés nem ír felül eseményt, a lejárat ideje a határidő', () => {
  const d = seed(date)
  const o = byId(d.orders, placeOrder(d, 'bike', contact, now))
  decide(o, 'bike-0', true, now + 20)
  decide(o, 'bike-0', false, now + 30)
  expire(d, o.deadline + 999)
  decide(o, 'bike-1', true, o.deadline + 2000)
  expect(o.events).toEqual([
    { kind: 'created', at: now },
    { kind: 'accepted', providerId: 'bike-0', at: now + 20 },
    { kind: 'expired', at: o.deadline },
  ])
})
