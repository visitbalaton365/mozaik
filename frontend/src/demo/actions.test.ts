import { describe, expect, it } from 'vitest'
import { addOffer, cancel, decide, expire, placeOrder, publish } from './actions'
import { byId, capacity, cutoff, DAY, free, linesFor, sum, validate, type Demo } from './model'
import { seed } from './seed'

const date = new Date(2026, 11, 15, 12)
const now = date.getTime()
const contact = { name: 'Teszt Elek', email: 'elek@example.com', phone: '', note: '' }
function offer(data: Demo) {
  const start = data.weekends[0]
  return { ...byId(data.offers, 'bike-0'), id: 'room', start, deadline: cutoff(start) }
}
function book(data: Demo) {
  return byId(data.orders, placeOrder(data, 'bike', contact, now))
}
describe('Felajánlás és csomag', () => {
  it('csak a szoba kap 20% kedvezményt; az 5 párhoz elegendő kerékpár korlátozza az eladást', () => {
    const data = seed(date)
    expect(addOffer(data, offer(data), now)).toBe(true)
    const draft = data.trips[0]
    expect(draft.status).toBe('draft')
    expect(() => publish(data, { ...draft, items: draft.items.slice(0, 2) }, now)).toThrow(
      /kerékpárbérlés/,
    )
    expect(() => placeOrder(data, draft.id, contact, now)).toThrow(/nem rendelhető/)
    publish(data, draft, now)
    const lines = linesFor(data, draft.items)
    expect(lines.map((l) => l.amount)).toEqual([67200, 22000, 12000])
    expect(sum(lines)).toBe(101200)
    expect(capacity(data, lines)).toBe(5)
    expect(() => addOffer(data, offer(data), now)).toThrow(/már van/)
  })
  it('más körzet vagy más hétvége esetén nem hoz létre javaslatot', () => {
    const data = seed(date)
    byId(data.providers, 'bike-2').area = 'Keszthely'
    const before = data.trips.length
    expect(addOffer(data, offer(data), now)).toBe(false)
    expect(data.trips).toHaveLength(before)
    expect(validate(data, ['room', 'next-bike-2'], now)).toMatch(/körzet/)
    expect(validate(data, ['room', 'bike-1'], now)).toMatch(/dátum/i)
  })
  it('az admin sem hirdethet két szállást vagy szünetelő tételt', () => {
    const data = seed(date)
    const draft = byId(data.trips, 'tihany-walk')
    expect(() => publish(data, { ...draft, items: ['bike-0', 'tihany-0'] }, now)).toThrow(/egy szállás/)
    byId(data.offers, 'tihany-0').active = false
    expect(() => publish(data, draft, now)).toThrow(/szünetel/)
  })
  it('a külön ebéd és vacsora engedélyezett, egy étterem egyszer dönt mindkettőről', () => {
    const data = seed(date)
    data.products.push({ ...byId(data.products, 'bike-1'), name: 'Ebéd', kind: 'lunch', id: 'lunch' })
    data.offers.push({ ...byId(data.offers, 'bike-1'), id: 'lunch', product: 'lunch' })
    const trip = { ...byId(data.trips, 'bike'), id: 'food', items: ['bike-0', 'lunch', 'bike-1'] }
    publish(data, trip, now)
    const order = byId(data.orders, placeOrder(data, 'food', contact, now))
    decide(order, 'bike-0', true, now)
    decide(order, 'bike-1', true, now)
    expect(order.status).toBe('confirmed')
  })
})
describe('Szolgáltatói válaszok és foglalt keretek', () => {
  it('minden érintettől egy jóváhagyás kell, idegen vagy ismételt válasz nem számít', () => {
    const data = seed(date)
    const order = book(data)
    decide(order, 'bike-0', true, now)
    decide(order, 'bike-0', true, now)
    decide(order, 'wine-1', true, now)
    decide(order, 'bike-1', true, now)
    expect(order.status).toBe('waiting')
    decide(order, 'bike-2', true, now)
    cancel(order, now)
    expire(data, now + 2 * DAY)
    expect(order.status).toBe('confirmed')
    expect(free(data, byId(data.offers, 'bike-2'))).toBe(8)
  })
  it('a vendég az eredeti árat, feltételeket és programot kapja', () => {
    const data = seed(date)
    const order = book(data)
    byId(data.trips, 'bike').title = 'Másik hétvége'
    byId(data.offers, 'bike-0').terms = 'Más feltétel'
    byId(data.products, 'bike-0').price = 1
    expect(order.trip.title).toBe('Gastro Bringa hétvége')
    expect(order.lines[0].offer.terms).not.toBe('Más feltétel')
    expect(order.lines[0].product.price).toBe(42000)
    expect(sum(order.lines)).toBe(101200)
  })
  it('a foglalás közösen fogyasztja a keretet a többi csomaggal', () => {
    const data = seed(date)
    const other = { ...byId(data.trips, 'bike'), id: 'other', items: ['bike-0', 'bike-2'] }
    publish(data, other, now)
    for (let i = 0; i < 5; i++) book(data)
    expect(() => placeOrder(data, other.id, contact, now)).toThrow(/Elfogyott/)
    cancel(data.orders[0], now)
    expect(() => placeOrder(data, other.id, contact, now)).not.toThrow()
  })
  it('az elutasítás feloldja a teljes függő foglalást', () => {
    const data = seed(date)
    const order = book(data)
    decide(order, 'bike-0', true, now)
    decide(order, 'bike-1', false, now, 'Zártkörű rendezvény')
    decide(order, 'bike-2', true, now)
    expect(order.status).toBe('declined')
    expect(order.answers['bike-2']).toBe('cancelled')
    expect(capacity(data, order.lines)).toBe(5)
  })
  it('a 24 órát megelőző értékesítési határidőnél már késő elfogadni', () => {
    const data = seed(date)
    byId(data.offers, 'bike-1').deadline = now + 1000
    const order = book(data)
    expect(order.deadline).toBe(now + 1000)
    decide(order, 'bike-0', true, now)
    decide(order, 'bike-1', true, now + 1000)
    expect(order.status).toBe('expired')
    expect(capacity(data, order.lines)).toBe(5)
  })
  it('válasz nélkül 24 óra után felszabadul a keret', () => {
    const data = seed(date)
    const order = book(data)
    expire(data, now + DAY - 1)
    expect(order.status).toBe('waiting')
    expire(data, now + DAY)
    expect(order.status).toBe('expired')
    expect(capacity(data, order.lines)).toBe(5)
  })
})
