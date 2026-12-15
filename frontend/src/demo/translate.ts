import { translate, type Language } from '@/lib/messages'
import { normalTerms } from './seed'

/** Future remote implementation accepts public copy only, never provider/contact records. */
export type OfferTranslator = (source: Language, text: string) => Promise<string | null>
type NativeTranslator = { translate: (input: string) => Promise<string>; destroy: () => void }
interface LocalTranslation {
  availability: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<string>
  create: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<NativeTranslator>
}

const pairs = [
  [normalTerms, translate(normalTerms, 'en')],
  ['Fizetés a szolgáltatónál, az érkezéskor', 'Pay the provider on arrival'],
  [
    'Az érkezés előtt 48 óráig díjmentesen lemondható',
    'Free cancellation up to 48 hours before arrival',
  ],
  ['Fizetés a helyszínen', 'Pay on site'],
  ['Fizetés érkezéskor', 'Pay on arrival'],
  ['Előleg szükséges', 'A deposit is required'],
  ['Előleg nem szükséges', 'No deposit is required'],
  ['Nincs előleg', 'No deposit'],
  ['Az ár tartalmazza a reggelit', 'Breakfast is included in the price'],
  ['Az ár tartalmazza a parkolást', 'Parking is included in the price'],
  ['Ingyenes lemondás', 'Free cancellation'],
  ['Díjmentes lemondás', 'Free cancellation'],
  ['Nem visszatérítendő', 'Non-refundable'],
  ['Ingyenes parkolás', 'Free parking'],
  ['Ingyenes reggeli', 'Free breakfast'],
  ['Két éjszaka két főre', 'Two nights for two'],
  ['Kétszemélyes szoba', 'Double room'],
  ['Reggelis szoba', 'Room with breakfast'],
  ['Szoba két főre', 'Room for two'],
  ['Szoba két személyre', 'Room for two guests'],
  ['Balatoni szoba', 'Room by Lake Balaton'],
  ['Panorámás szoba', 'Room with a view'],
  ['Ingyenes parkolási lehetőség', 'Free parking available'],
  ['A reggeli az árban', 'Breakfast included'],
  ['Az ár a reggelit tartalmazza', 'Breakfast is included'],
  ['Szabad szoba a hétvégére', 'Room available this weekend'],
  ['Két éjszaka reggelivel', 'Two nights with breakfast'],
  ['Szállás reggelivel', 'Bed and breakfast'],
  ['Reggelivel és vacsorával', 'With breakfast and dinner'],
  ['Helyszíni fizetés', 'On-site payment'],
  ['Fizetés a szálláshelyen', 'Pay at the property'],
  ['Előleg nélkül', 'No advance payment'],
  ['Kedvezmény', 'Discount'],
  ['Kerékpárkölcsönzés', 'Cycle hire'],
  ['Wellness hétvége', 'Wellness weekend'],
  ['Kétágyas szoba', 'Twin room'],
  ['Balatoni hétvége', 'Lake Balaton weekend'],
  ['Kétfogásos vacsora', 'Two-course dinner'],
  ['Háromfogásos vacsora', 'Three-course dinner'],
  ['Kerékpárbérlés', 'Bike rental'],
  ['Egynapos kerékpárbérlés', 'Full-day bike rental'],
  ['Biciklibérlés', 'Bicycle rental'],
  ['Vacsora két főre', 'Dinner for two'],
  ['Két fő részére', 'For two guests'],
  ['Két főre', 'For two'],
  ['Balatoni panorámával', 'With a view of Lake Balaton'],
  ['Erkélyes szoba', 'Room with a balcony'],
  ['Családi szoba', 'Family room'],
  ['Hétvégi ajánlat', 'Weekend offer'],
  ['Tavaszi ajánlat', 'Spring offer'],
  ['Nyári ajánlat', 'Summer offer'],
  ['Hétvégi akció', 'Weekend special'],
  ['Kedvezményes szoba', 'Discounted room'],
  ['Szállás', 'Accommodation'],
  ['Szoba', 'Room'],
  ['Reggelivel', 'With breakfast'],
  ['Félpanzióval', 'With half board'],
  ['Vacsorával', 'With dinner'],
  ['Reggeli', 'Breakfast'],
  ['Vacsora', 'Dinner'],
  ['Ebéd', 'Lunch'],
  ['Egy éjszaka', 'One night'],
  ['Két éjszaka', 'Two nights'],
  ['Szauna', 'Sauna'],
  ['Ingyenes wifi', 'Free Wi-Fi'],
  ['Parkolással', 'With parking'],
  ['és', 'and'],
] as const
const escape = (text: string) => text.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&')
function sentence(text: string, source: Language) {
  const clean = text.trim()
  const terms = pairs
    .map(([hu, en]) => (source === 'hu' ? [hu, en] : [en, hu]))
    .sort(([a], [b]) => b.length - a.length)
  if (!clean) return ''
  const deposit = clean.match(
    source === 'hu'
      ? /^(\d{1,3})\s*%-?(?:os|es)? előleg(?: szükséges)?$/i
      : /^(\d{1,3})\s*% deposit(?: required)?$/i,
  )
  if (deposit && Number(deposit[1]) <= 100)
    return deposit[1] + (source === 'hu' ? '% deposit required' : '% előleg szükséges')
  const cancellation = clean.match(
    source === 'hu'
      ? /^Ingyenes lemondás (\d+) órával érkezés előtt$/i
      : /^Free cancellation (\d+) hours before arrival$/i,
  )
  if (cancellation)
    return source === 'hu'
      ? 'Free cancellation ' + cancellation[1] + ' hours before arrival'
      : 'Ingyenes lemondás ' + cancellation[1] + ' órával érkezés előtt'
  const raw = source === 'hu' ? translate(clean, 'en') : clean
  if (raw !== clean) return raw
  const matched = terms.find(([from]) => from.toLowerCase() === clean.toLowerCase())
  if (matched) return matched[1]
  const pattern = new RegExp('^(' + terms.map(([from]) => escape(from)).join('|') + ')(?=$|[ ,])', 'iu')
  let remaining = clean
  let output = ''
  while (remaining) {
    const prefix = remaining.match(/^[ ,\d%+-]+/)
    if (prefix) {
      output += prefix[0]
      remaining = remaining.slice(prefix[0].length)
      continue
    }
    const part = remaining.match(pattern)
    if (!part) return null
    const word = terms.find(([from]) => from.toLowerCase() === part[0].toLowerCase())![1]
    output += output ? word[0].toLowerCase() + word.slice(1) : word
    remaining = remaining.slice(part[0].length)
  }
  return output
}
export function localCopy(text: string, source: Language) {
  const parts = text.trim().split(/([.!?;\n]+\s*)/)
  for (let i = 0; i < parts.length; i += 2) {
    const result = sentence(parts[i], source)
    if (result === null) return null
    parts[i] = result
  }
  return parts.join('')
}

export const translateOffer: OfferTranslator = async (source, text) => {
  const sample = localCopy(text, source)
  if (sample !== null) return sample
  const api = (globalThis as typeof globalThis & { Translator?: LocalTranslation }).Translator
  const options = { sourceLanguage: source, targetLanguage: source === 'hu' ? 'en' : 'hu' }
  try {
    if (!api || (await api.availability(options)) !== 'available') return null
    const translator = await api.create(options)
    try {
      return await translator.translate(text)
    } finally {
      translator.destroy()
    }
  } catch {
    return null
  }
}
