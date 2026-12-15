import type { Address, ServiceAddress, Provider, Coordinates } from './model'

// Fictional demonstration venues. Points are examples only, not verified business entrances.
const samples: Record<string, [string, string, string, number, number]> = {
  'bike-0': ['8230', 'Balatonfüred', 'Vitorlás köz 8.', 46.957326, 17.887586],
  'bike-1': ['8230', 'Balatonfüred', 'Hullám sétány 12.', 46.955837, 17.891282],
  'bike-2': ['8230', 'Balatonfüred', 'Kikötő köz 3.', 46.954521, 17.88936],
  'wine-0': ['8261', 'Badacsony', 'Szőlőhegy köz 6.', 46.79519, 17.50491],
  'wine-1': ['8261', 'Badacsony', 'Dűlő sor 15.', 46.79804, 17.50137],
  'wine-2': ['8261', 'Badacsony', 'Bazalt köz 4.', 46.79332, 17.50521],
  'spa-0': ['8600', 'Siófok', 'Tópart sétány 18.', 46.91132, 18.05266],
  'spa-1': ['8600', 'Siófok', 'Napfény köz 5.', 46.91258, 18.0569],
  'spa-2': ['8600', 'Siófok', 'Nádas sétány 11.', 46.91075, 18.05083],
  'kayak-0': ['8360', 'Keszthely', 'Öböl utca 3.', 46.76311, 17.24908],
  'kayak-1': ['8360', 'Keszthely', 'Evezős köz 2.', 46.76134, 17.25188],
  'kayak-2': ['8360', 'Keszthely', 'Kagyló sétány 6.', 46.76389, 17.25106],
  'tihany-0': ['8237', 'Tihany', 'Levendulás köz 9.', 46.91487, 17.88412],
  'tihany-1': ['8237', 'Tihany', 'Apátság köz 1.', 46.91374, 17.88891],
  'hike-0': ['8264', 'Szigliget', 'Várhegy út 17.', 46.80115, 17.43583],
  'hike-1': ['8264', 'Szigliget', 'Túra köz 1.', 46.80343, 17.43516],
  'hike-2': ['8264', 'Szigliget', 'Várkert köz 5.', 46.80196, 17.43476],
  napfeny: ['8638', 'Balatonlelle', 'Napfény sétány 2.', 46.7891, 17.68987],
  terasz: ['8230', 'Balatonfüred', 'Kék terasz köz 5.', 46.96002, 17.8894],
}
export function formatAddress({ postalCode, town, street }: Address) {
  return [[postalCode, town].filter(Boolean).join(' '), street].filter(Boolean).join(', ')
}

export function sampleAddresses(id: string): Pick<Provider, 'serviceAddress' | 'companyAddress'> {
  const [postalCode, town, street, lat, lng] = samples[id]
  const serviceAddress = { postalCode, town, street, coordinates: { lat, lng } }
  const companyAddress = {
    postalCode,
    town,
    street: 'Minta utca ' + (Object.keys(samples).indexOf(id) + 1) + '.',
  }
  return { serviceAddress, companyAddress }
}

export function areaFor(town: string) {
  return town.toLocaleLowerCase('hu') === 'tihany' ? 'Balatonfüred' : town
}

export function validCoordinates(point: Coordinates) {
  return (
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lat) <= 90 &&
    Math.abs(point.lng) <= 180
  )
}

export function directions(address: ServiceAddress) {
  const point = address.coordinates
  const destination =
    point && validCoordinates(point)
      ? point.lat + ',' + point.lng
      : address.town && address.street
        ? formatAddress(address) + ', Hungary'
        : ''
  if (!destination) return
  const query = new URLSearchParams({ api: '1', destination, dir_action: 'navigate' })
  return 'https://www.google.com/maps/dir/?' + query.toString()
}

// Older session data stored a town only. Keep user edits and never invent a custom provider's street.
export function restoreAddresses(provider: Provider & { town?: string }) {
  if (provider.serviceAddress) return
  if (Object.hasOwn(samples, provider.id)) Object.assign(provider, sampleAddresses(provider.id))
  else {
    provider.serviceAddress = { postalCode: '', town: provider.town ?? '', street: '' }
    provider.companyAddress = { postalCode: '', town: '', street: '' }
  }
  delete provider.town
}
