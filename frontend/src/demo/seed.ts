import { translate } from '../lib/messages'
import {
  cutoff,
  nextWeekends,
  type Demo,
  type Region,
  type Category,
  type Kind,
  type Offer,
  type Provider,
  type Trip,
} from './model'

export const normalTerms =
  'Fizetés a szolgáltatónál, az érkezéskor. Az érkezés előtt 48 óráig díjmentesen lemondható.'
export const lead =
  'Fedezzétek fel Tihanyt két keréken, majd üljetek asztalhoz egy közös vacsorára! A HullámKertben két éjszakán át pihenhettek.'

type Program = [name: string, provider: string, price: number, kind: Kind]
type Sample = [
  string,
  string,
  string,
  Region,
  Category,
  string,
  number,
  number,
  number,
  Program,
  Program,
]
const samples: Sample[] = [
  [
    'bike',
    'Gastro Bringa hétvége',
    'Balatonfüred',
    'Északi part',
    'Aktív',
    lead,
    1,
    42000,
    20,
    ['Kétfogásos vacsora', 'VasMacska Étterem', 11000, 'meal'],
    ['Egynapos kerékpárbérlés', 'KékÖböl Bringakölcsönző', 6000, 'bike'],
  ],
  [
    'wine',
    'Bor és naplemente',
    'Badacsony',
    'Északi part',
    'Gasztronómia',
    'Kóstoljatok helyi borokat a vulkanikus hegyoldalban, majd nézzétek a naplementét egy balatoni vacsora mellől.',
    2,
    38000,
    15,
    ['Dűlősétás borkóstoló', 'Bazalt Pince', 7500, 'activity'],
    ['Naplementés vacsora', 'Hegyoldal Bisztró', 9500, 'meal'],
  ],
  [
    'spa',
    'Wellness a vízparton',
    'Siófok',
    'Déli part',
    'Wellness',
    'Lassítsatok egy panorámás medencében, majd vacsorázzatok a parti étteremben. A szálláson erkélyes szoba vár.',
    0,
    54500,
    10,
    ['Napos fürdőbelépő', 'Víztükör Spa', 8500, 'activity'],
    ['Vacsora a teraszon', 'Nádas Étterem', 11500, 'meal'],
  ],
  [
    'kayak',
    'Kajakkal a nádasok között',
    'Keszthely',
    'Nyugati medence',
    'Aktív',
    'Evezzetek be a keszthelyi öböl rejtett zugaiba vezetett túrán! Este a parti vendéglőben friss fogásokkal várnak.',
    3,
    31000,
    5,
    ['Vezetett kajaktúra', 'Keszthelyi Evezősök', 8500, 'activity'],
    ['Helyi vacsora', 'Öböl Kert', 7500, 'meal'],
  ],
  [
    'tihany',
    'Tihanyi ízek és történetek',
    'Tihany',
    'Északi part',
    'Kultúra',
    'Ismerjétek meg a félsziget legendáit helyi idegenvezetővel, és kóstoljatok levendulás finomságokat.',
    4,
    36000,
    15,
    ['Tematikus faluséta', 'Apátsági Séták', 4000, 'activity'],
    ['Kóstoló és vacsora', 'VasMacska Étterem', 8500, 'meal'],
  ],
  [
    'hike',
    'Túra a tanúhegyeken',
    'Szigliget',
    'Északi part',
    'Aktív',
    'Gyalogtúra a bazaltorgonák között, a csúcson körpanorámával. Estére kétfős vacsorát készít a házigazda.',
    5,
    32000,
    10,
    ['Panorámatúra', 'Hegyjáró Kör', 5000, 'activity'],
    ['Esti vacsora', 'Várkert Konyha', 9000, 'meal'],
  ],
]
export function seed(today = new Date()): Demo {
  const weekends = nextWeekends(today)
  const data: Demo = {
    weekends,
    providers: [],
    products: [],
    offers: [],
    trips: [],
    orders: [],
    favorites: [],
    applications: [],
  }
  const stays = [
    'HullámKert Vendégház',
    'Dűlő Apartman',
    'Hullám Hotel',
    'Kisöböl Panzió',
    'Levendula Porta',
    'Várhegy Vendégház',
  ]
  for (const [
    i,
    [image, title, town, region, category, description, week, base, discount, first, second],
  ] of samples.entries()) {
    const start = weekends[week]
    const programs: Program[] = [['Kétszemélyes szoba', stays[i], base, 'room'], first, second]
    const items = programs.map(([name, owner, price, kind], ix) => {
      const id = image + '-' + ix
      let provider = data.providers.find((p) => p.name === owner)
      if (!provider) {
        provider = {
          id,
          name: owner,
          town,
          area: town === 'Tihany' ? 'Balatonfüred' : town,
          region,
          company: owner.split(' ')[0] + ' Kft.',
          checked: false,
          email: id + '@example.com',
          phone: '+362055501' + String(data.providers.length + 1).padStart(2, '0'),
        }
        data.providers.push(provider)
      }
      data.products.push({
        id,
        name,
        price,
        vatRate: kind === 'room' || kind === 'meal' ? 5 : 27,
        kind,
        provider: provider.id,
        approved: true,
      })
      const offer: Offer = {
        id,
        product: id,
        start,
        discount: ix === 0 ? discount : 0,
        capacity: kind === 'meal' ? 20 : 10,
        deadline: cutoff(start),
        active: true,
        title: name,
        titleEn: translate(name, 'en'),
        terms: normalTerms,
        termsEn: translate(normalTerms, 'en'),
      }
      data.offers.push(offer)
      // Matching inventory for the first, still unpublished, weekend.
      if (i === 0 && ix > 0)
        data.offers.push({
          ...offer,
          id: 'next-' + id,
          start: weekends[0],
          deadline: cutoff(weekends[0]),
        })
      return id
    })
    const trip: Trip = { id: image, items, title, description, image, category, status: 'published' }
    data.trips.push(trip)
  }
  // Spare lunch offers: one local to the cycling weekend and one across the lake from Tihany.
  for (const [provider, week, title, titleEn] of [
    ['bike-1', 1, 'Kerthelyiségi ebéd', 'Lunch in the garden'],
    ['spa-2', 4, 'Ebéd a déli parton', 'Lunch on the south shore'],
  ] as const) {
    const id = provider + '-lunch'
    const start = weekends[week]
    data.products.push({
      id,
      name: title,
      provider,
      kind: 'lunch',
      approved: true,
      price: 6500,
      vatRate: 5,
    })
    data.offers.push({
      id,
      product: id,
      start,
      deadline: cutoff(start),
      discount: 10,
      capacity: 12,
      active: true,
      title,
      titleEn,
      terms: normalTerms,
      termsEn: translate(normalTerms, 'en'),
    })
  }
  data.trips.push({
    ...data.trips[4],
    id: 'tihany-walk',
    title: 'Séta és pihenés Tihanyban',
    items: ['tihany-0', 'tihany-1'],
    description:
      'Töltsetek két éjszakát egy tihanyi vendégházban! A szombati séta során egy helyi vezető mesél a félszigetről.',
    status: 'draft',
  })
  return data
}
export function application(
  id: string,
  name: string,
  company: string,
  town: string,
  region: Region,
  email: string,
  phone: string,
): Provider {
  return {
    id,
    name,
    company,
    town,
    region,
    email,
    phone,
    checked: false,
    area: town === 'Tihany' ? 'Balatonfüred' : town,
  }
}
