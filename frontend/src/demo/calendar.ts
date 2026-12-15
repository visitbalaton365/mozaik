import { destination, slots, type Kind, type Order } from './model'
import { directions, formatAddress } from './locations'
import { translate, type Language } from '@/lib/messages'

const position: Record<Kind, number> = { room: 0, bike: 1, activity: 1, lunch: 2, meal: 3 }

// One all-day event covers the whole stay, including Sunday. UTC calendar
// arithmetic avoids shifting dates when the device uses another time zone.
function calendarDay(day: string, offset: number) {
  const d = new Date(day + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + offset)
  return d.toISOString().slice(0, 10).replaceAll('-', '')
}

export function calendarEvent(order: Order, lang: Language) {
  if (order.status !== 'confirmed') return
  const t = (key: string) => translate(key, lang)
  const local = (hu: string, en?: string) => (lang === 'en' && en?.trim() ? en : t(hu))
  const room = destination(order.lines)
  const items = order.lines.slice().sort((a, b) => position[a.product.kind] - position[b.product.kind])
  const details = items
    .map(({ offer, provider, product }) =>
      [
        local(offer.title, offer.titleEn) + ' · ' + t(slots[product.kind]),
        provider.name + ' · ' + formatAddress(provider.serviceAddress),
        directions(provider.serviceAddress),
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .join('\n\n')
  return {
    title: local(order.trip.title, order.trip.titleEn) + ' · Mozaik',
    start: calendarDay(room.offer.start, 0),
    end: calendarDay(room.offer.start, 3),
    location: formatAddress(room.provider.serviceAddress),
    details,
    uid: order.id + '-' + order.created + '@mozaik.demo',
    stamp: new Date(order.events?.find((e) => e.kind === 'confirmed')?.at ?? order.created)
      .toISOString()
      .replace(/[-:]|\.\d{3}/g, ''),
  }
}
type CalendarEvent = NonNullable<ReturnType<typeof calendarEvent>>

export function googleCalendar(event: CalendarEvent) {
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: event.start + '/' + event.end,
    location: event.location,
    details: event.details,
  })
  return 'https://calendar.google.com/calendar/r/eventedit?' + query.toString()
}

function escapeText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/[,;]/g, '\\$&')
}

// RFC 5545: 75 octets per content line, counting the continuation space.
const encoder = new TextEncoder()
function fold(line: string) {
  let result = '',
    bytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    result += char
    bytes += size
  }
  return result
}
export function iCalendar(event: CalendarEvent) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VisitBalaton365//Mozaik//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + escapeText(event.uid),
    'DTSTAMP:' + event.stamp,
    'DTSTART;VALUE=DATE:' + event.start,
    'DTEND;VALUE=DATE:' + event.end,
    'SUMMARY:' + escapeText(event.title),
    'LOCATION:' + escapeText(event.location),
    'DESCRIPTION:' + escapeText(event.details),
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n')
}
