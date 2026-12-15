import { describe, expect, it } from 'vitest'
import { priceBreakdown } from './vat'
import { localCopy } from './translate'
import { demoWithOrders } from './examples'
import { decide, placeOrder } from './actions'
import { exportRows, guestData, revokeMarketing } from './privacy'
import { byId } from './model'

describe('Áfa egész forintban', () => {
  it('mindkét irányban számol, a kerekítés után is egyezik az összeg', () => {
    expect(priceBreakdown(10000, 27, 'net')).toEqual({ net: 10000, tax: 2700, gross: 12700 })
    expect(priceBreakdown(11000, 5)).toEqual({ net: 10476, tax: 524, gross: 11000 })
    expect(priceBreakdown(67200, 5)).toEqual({ net: 64000, tax: 3200, gross: 67200 })
    expect(priceBreakdown(100, 18, 'net').gross).toBe(118)
  })
  it('a 0% és az alanyi mentesség külön választható, hibás összeg nem számolható el', () => {
    for (const rate of [0, 'AAM'] as const)
      expect(priceBreakdown(12900, rate)).toEqual({ net: 12900, tax: 0, gross: 12900 })
    for (const invalid of [-1, 0.5, NaN]) expect(() => priceBreakdown(invalid, 5)).toThrow()
  })
})

it('a helyi fordító megőrzi az előleg mértékét, ismeretlen szövegre nem talál ki feltételt', () => {
  expect(localCopy('20% előleg szükséges. Ingyenes parkolás.', 'hu')).toBe(
    '20% deposit required. Free parking.',
  )
  expect(localCopy('Double room with breakfast', 'en')).toBe('Kétszemélyes szoba reggelivel')
  expect(localCopy('Free cancellation 48 hours before arrival', 'en')).toBe(
    'Ingyenes lemondás 48 órával érkezés előtt',
  )
  expect(localCopy('Szoba. Az idegenforgalmi adót külön kell fizetni.', 'hu')).toBeNull()
})

const now = Date.parse('2026-12-15T12:00:00Z')
it('a minták a valódi foglalási állapotgépet használják, a vendég csak a saját adatait kapja', () => {
  const data = demoWithOrders(now)
  const sample = data.orders.find((o) => o.status === 'waiting')!
  expect(sample.answers['bike-0']).toBe('pending')
  decide(sample, 'bike-0', true, now)
  expect(sample.status).toBe('confirmed')
  const mine = guestData(data)
  expect(mine.bookings.map((b) => b.contact.email)).toEqual(['anna@example.com'])
  expect(JSON.stringify(mine)).not.toMatch(/julia@|marton@|bike-0@/)
})
it('CRM-ben csak engedélyezett név és e-mail jelenik meg, visszavonás után azok sem', () => {
  const data = demoWithOrders(now)
  const order = byId(
    data.orders,
    placeOrder(
      data,
      'bike',
      { name: 'Teszt Elek', email: 'elek@example.com', phone: '321456', note: 'Belső megjegyzés' },
      now,
      true,
    ),
  )
  const csv = () =>
    exportRows(data.orders, 'hu', {
      waiting: 'Vár',
      confirmed: 'OK',
      declined: 'Nem',
      expired: 'Lejárt',
      cancelled: 'Törölve',
    })
      .flat()
      .join(';')
  expect(csv()).toContain('Teszt Elek;elek@example.com')
  expect(csv()).not.toMatch(/anna@|julia@|marton@|321456|Belső/)
  revokeMarketing(data)
  expect(csv()).not.toMatch(/Teszt Elek|@/)
  expect(order.contact.email).toBe('elek@example.com')
})
