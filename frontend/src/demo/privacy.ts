import { sum, type Demo, type Order } from './model'
import { translate, type Language } from '@/lib/messages'
export const ownOrders = (orders: Order[]) => orders.filter((order) => order.guestId === 'anna')
export function guestData(data: Demo) {
  return {
    favourites: data.favorites.map((id) => data.trips.find((t) => t.id === id)?.title),
    bookings: ownOrders(data.orders).map((order) => ({
      id: order.id,
      contact: order.contact,
      status: order.status,
      package: order.trip.title,
      created: new Date(order.created).toISOString(),
      arrival: order.lines[0].offer.start,
      grossHUF: sum(order.lines),
      marketingAt: order.marketingAt ? new Date(order.marketingAt).toISOString() : null,
      items: order.lines.map((line) => ({
        provider: line.provider.name,
        title: line.offer.title,
        grossHUF: line.amount,
        vatRate: line.product.vatRate,
      })),
    })),
  }
}
export function revokeMarketing(data: Demo) {
  for (const order of ownOrders(data.orders)) delete order.marketingAt
}

export function exportRows(orders: Order[], lang: Language, labels: Record<Order['status'], string>) {
  const t = (key: string) => translate(key, lang)
  return [
    ['Rendelés', 'Dátum', 'Csomag', 'Állapot', 'Összeg (Ft)', 'Név', 'E-mail', 'Marketing (ISO)'].map(t),
    ...orders.map((o) => [
      o.id,
      o.lines[0].offer.start,
      lang === 'en' && o.trip.titleEn ? o.trip.titleEn : t(o.trip.title),
      t(labels[o.status]),
      String(sum(o.lines)),
      o.marketingAt ? o.contact.name : '',
      o.marketingAt ? o.contact.email : '',
      o.marketingAt ? new Date(o.marketingAt).toISOString() : '',
    ]),
  ]
}
export function download(text: string, name: string, type: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type }))
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
