export type Role = 'guest' | 'provider' | 'admin'
export type Region = 'Északi part' | 'Déli part' | 'Nyugati medence'
export const regions: Region[] = ['Északi part', 'Déli part', 'Nyugati medence']
export const categories = ['Aktív', 'Gasztronómia', 'Wellness', 'Kultúra'] as const
export type Category = (typeof categories)[number]
export const units = {
  room: 'szoba / éj',
  meal: 'fő',
  lunch: 'fő',
  bike: 'kerékpár / nap',
  activity: 'fő',
}
export const slots: Record<Kind, string> = {
  room: '2 éjszaka, 1 szoba',
  meal: 'Szombat 19:00, 2 fő',
  lunch: 'Szombat 12:00, 2 fő',
  bike: 'Szombat 10–17 óra, 2 kerékpár',
  activity: 'Szombat 10 óra, 2 fő',
}
export type Kind = keyof typeof units
export interface Address {
  postalCode: string
  town: string
  street: string
}
export interface Coordinates {
  lat: number
  lng: number
}
export interface ServiceAddress extends Address {
  coordinates?: Coordinates
}
export interface Provider {
  id: string
  name: string
  company: string
  serviceAddress: ServiceAddress
  companyAddress: Address
  region: Region
  area: string
  email: string
  phone: string
  checked: boolean
}
export interface Product {
  id: string
  provider: string
  name: string
  kind: Kind
  price: number
  vatRate: import('./vat').VatRate
  approved: boolean
}
export interface Offer {
  id: string
  product: string
  start: string
  discount: number
  capacity: number
  deadline: number
  active: boolean
  title: string
  titleEn: string
  terms: string
  termsEn: string
}
export interface Trip {
  id: string
  title: string
  description: string
  titleEn?: string
  descriptionEn?: string
  image: string
  category: Category
  items: string[]
  status: 'draft' | 'published' | 'paused'
  template?: 'gastro-bike'
  allowOtherAreas?: boolean
}
export type OrderState = 'waiting' | 'confirmed' | 'declined' | 'cancelled' | 'expired'
export interface Line {
  offer: Offer
  product: Product
  provider: Provider
  amount: number
  quantity: number
}
export interface Contact {
  name: string
  email: string
  phone: string
  note: string
}
export type OrderEvent = { at: number } & (
  | { kind: 'created' | 'confirmed' | 'expired' }
  | { kind: 'accepted' | 'declined'; providerId: string }
  | { kind: 'cancelled'; actor: 'admin' | 'guest' }
)
export interface Order {
  events?: OrderEvent[]
  id: string
  trip: Trip
  lines: Line[]
  contact: Contact
  created: number
  deadline: number
  status: OrderState
  answers: Record<string, 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired'>
  reason?: string
  sample?: boolean
  guestId: string
  marketingAt?: number
}
export interface Demo {
  weekends: string[]
  providers: Provider[]
  products: Product[]
  offers: Offer[]
  trips: Trip[]
  orders: Order[]
  favorites: string[]
  applications: Provider[]
  adminSeen?: Partial<Record<'jelentkezesek' | 'termekek' | 'szolgaltatok', string[]>>
  uploads?: Record<string, string>
  queue?: string[]
  manualQueue?: boolean
}
export const DAY = 86_400_000
export function nextWeekends(today = new Date()) {
  const start = new Date(today)
  start.setHours(12, 0, 0, 0)
  start.setDate(start.getDate() + 7 + ((5 - start.getDay() + 7) % 7))
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i * 7)
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-')
  })
}
export function cutoff(start: string) {
  const d = new Date(start + 'T18:00')
  d.setDate(d.getDate() - 1)
  return d.getTime()
}
export const unitPrice = (price: number, discount: number) =>
  Math.floor((price * (10000 - Math.round(discount * 100)) + 5000) / 10000)
export const byId = <T extends { id: string }>(xs: T[], id: string) => {
  const v = xs.find((x) => x.id === id)
  if (!v) throw new Error('Ismeretlen azonosító: ' + id)
  return v
}
export function linesFor(data: Demo, ids: string[]): Line[] {
  return ids.map((id) => {
    const offer = byId(data.offers, id)
    const product = byId(data.products, offer.product)
    const provider = byId(data.providers, product.provider)
    return {
      offer,
      product,
      provider,
      amount: 2 * unitPrice(product.price, offer.discount),
      quantity: product.kind === 'room' ? 1 : 2,
    }
  })
}
export function sum(lines: Line[]) {
  return lines.reduce((acc, l) => acc + l.amount, 0)
}
export function destination(lines: Line[]) {
  return lines.find((line) => line.product.kind === 'room') ?? lines[0]
}
export function free(data: Demo, offer: Offer) {
  return (
    offer.capacity -
    data.orders
      .filter((o) => o.status === 'waiting' || o.status === 'confirmed')
      .flatMap((o) => o.lines)
      .filter((line) => line.offer.id === offer.id)
      .reduce((n, l) => n + l.quantity, 0)
  )
}
export function capacity(data: Demo, lines: Line[]) {
  return lines.length ? Math.min(...lines.map((l) => Math.floor(free(data, l.offer) / l.quantity))) : 0
}
export function spansAreas(lines: Line[]) {
  return lines.some(
    ({ provider }) =>
      provider.area !== lines[0].provider.area || provider.region !== lines[0].provider.region,
  )
}
export function validateTrip(data: Demo, trip: Trip, now: number) {
  return validate(data, trip.items, now, trip.template, trip.allowOtherAreas)
}
export function validate(
  data: Demo,
  ids: string[],
  now: number,
  template?: Trip['template'],
  allowOtherAreas = false,
) {
  const lines = linesFor(data, ids)
  if (lines.length < 2 || lines.length > 10 || new Set(ids).size !== ids.length)
    return 'Válassz 2–10 különböző felajánlást.'
  const kinds = lines.map((l) => l.product.kind)
  if (kinds.filter((x) => x === 'room').length !== 1)
    return 'A hétvégéhez pontosan egy szállás szükséges.'
  if (
    template === 'gastro-bike' &&
    (lines.length !== 3 || !kinds.includes('meal') || !kinds.includes('bike'))
  )
    return 'A Gastro Bringa hétvégéhez egy szállás, egy vacsora és egy kerékpárbérlés szükséges.'
  if (new Set(kinds).size !== kinds.length || (kinds.includes('activity') && kinds.includes('bike')))
    return 'Két program időpontja ütközik. Válassz különböző idősávokat.'
  if (!allowOtherAreas && spansAreas(lines)) return 'Csak azonos körzetből választhatsz.'
  if (lines.some((l) => l.offer.start !== lines[0].offer.start)) return 'A dátumok nem egyeznek.'
  if (lines.some((l) => !l.offer.active || !l.product.approved || l.offer.deadline <= now))
    return 'Egy felajánlás lejárt vagy szünetel.'
  if (capacity(data, lines) < 1) return 'Elfogyott a felajánlott keret.'
  return ''
}
