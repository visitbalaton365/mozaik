import { free, linesFor, type Demo, type Line, type Trip } from './model'

// A partial package need not contain a room yet. Only offer conflict-free next items.
export function availableLines(
  data: Demo,
  selected: Line[],
  now: number,
  template?: Trip['template'],
  allowOtherAreas = false,
) {
  const [first] = selected
  const kinds = new Set(selected.map((line) => line.product.kind))
  const products = new Map(data.products.map((p) => [p.id, p]))
  const offers = data.offers.filter(
    (o) => o.active && o.deadline > now && products.get(o.product)?.approved,
  )
  return linesFor(
    data,
    offers.map((o) => o.id),
  ).filter(({ offer, provider, product, quantity }) => {
    if (
      first &&
      (offer.start !== first.offer.start ||
        (!allowOtherAreas &&
          (provider.area !== first.provider.area || provider.region !== first.provider.region)))
    )
      return false
    if (template === 'gastro-bike' && !['room', 'meal', 'bike'].includes(product.kind)) return false
    if (kinds.has(product.kind) || selected.some((l) => l.offer.id === offer.id)) return false
    if (
      (product.kind === 'activity' && kinds.has('bike')) ||
      (product.kind === 'bike' && kinds.has('activity'))
    )
      return false
    return free(data, offer) >= quantity
  })
}
