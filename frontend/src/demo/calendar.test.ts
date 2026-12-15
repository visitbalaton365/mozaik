import { it, expect } from 'vitest'
import { demoWithOrders } from './examples'
import { calendarEvent, googleCalendar, iCalendar } from './calendar'
import { directions } from './locations'
import { byId } from './model'

const now = Date.parse('2026-03-10T10:00:00Z')
it('csak végleges csomag menthető; a teljes hétvége és az összes szolgáltatási cím szerepel a naptárban', () => {
  const data = demoWithOrders(now)
  const booking = byId(data.orders, 'MZ-1002')
  expect(calendarEvent(byId(data.orders, 'MZ-1003'), 'hu')).toBeUndefined()
  expect(calendarEvent(byId(data.orders, 'MZ-1001'), 'hu')).toBeUndefined()
  // Covers the spring clock change, with no dependency on the browser time zone.
  for (const line of booking.lines) line.offer.start = '2026-03-27'
  booking.lines.reverse()
  const event = calendarEvent(booking, 'hu')!
  const params = new URL(googleCalendar(event)).searchParams
  expect(params.get('dates')).toBe('20260327/20260330')
  expect(params.get('location')).toBe('8230 Balatonfüred, Vitorlás köz 8.')
  expect(event.details).toContain('Szombat 19:00')
  expect(event.details).toContain('Szombat 10–17 óra')
  expect(event.details.indexOf('kerékpárbérlés')).toBeLessThan(event.details.indexOf('vacsora'))
  for (const { provider } of booking.lines) {
    expect(params.get('details')).toContain(provider.serviceAddress.street)
    expect(params.get('details')).toContain(directions(provider.serviceAddress))
  }
  const exported = iCalendar(event) + ' ' + params.toString()
  expect(exported).not.toMatch(/Minta utca|Minta Anna|anna@|example\.com|2055501/)
  expect(calendarEvent(booking, 'en')?.title).toContain('Food & Cycling Weekend')
})

it('ékezetes, többsoros szövegből is egyetlen szabályos naptári esemény készül', () => {
  const order = byId(demoWithOrders(now).orders, 'MZ-1002')
  order.trip.title = 'Március, tavasz; ősz\\tél\r\nBEGIN:VEVENT'
  const event = calendarEvent(order, 'hu')!
  const ics = iCalendar(event)
  expect(ics.match(/\r\nBEGIN:VEVENT\r\n/g)).toHaveLength(1)
  for (const line of ics.split('\r\n'))
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  const full = ics.replaceAll('\r\n ', '')
  expect(full).toContain('SUMMARY:Március\\, tavasz\\; ősz\\\\tél\\nBEGIN:VEVENT')
  expect(full).toContain('DTSTART;VALUE=DATE:20260327')
  expect(full).toContain('DTEND;VALUE=DATE:20260330')
  expect(full).toContain('Vitorlás köz 8.')
  expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
})

it('a térkép a koordinátapárt vagy a megadott címet használja, hiányos címnél nem talál ki helyet', () => {
  const addr = { postalCode: '8230', town: 'Balatonfüred', street: 'Tó & Park #8' }
  const destination = (coordinates?: { lat: number; lng: number }) =>
    new URL(directions({ ...addr, coordinates })!).searchParams.get('destination')
  expect(destination({ lat: 46.9, lng: 17.8 })).toBe('46.9,17.8')
  expect(destination()).toBe('8230 Balatonfüred, Tó & Park #8, Hungary')
  expect(destination({ lat: 999, lng: 17.8 })).toBe(destination())
  expect(directions({ ...addr, street: '' })).toBeUndefined()
})
