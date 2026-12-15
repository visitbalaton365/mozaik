import { linesFor, validateTrip, type Demo, type Line, type Trip } from './model'

export interface Exposure {
  products: Map<string, number>
  offers: Set<string>
}

export function score(lines: Line[], usage: Exposure) {
  // Count each product once. Discounts have two decimals; compare before rounding for display.
  const items = new Map(lines.map((l) => [l.product.id, l.offer.discount]))
  let appearances = 0,
    discountPoints = 0
  for (const [id, discount] of items) {
    appearances += usage.products.get(id) ?? 0
    discountPoints += Math.round(discount * 100)
  }
  return (appearances * 10000 - discountPoints) / (10000 * items.size)
}

// Rebuild from bookable inventory, never from the filtered list or a saved counter.
export function ranking(data: Demo, now: number) {
  const usage: Exposure = { products: new Map(data.products.map((p) => [p.id, 0])), offers: new Set() }
  const active = new Map<string, Line[]>()
  for (const trip of data.trips) {
    if (trip.status !== 'published' || validateTrip(data, trip, now)) continue
    const lines = linesFor(data, trip.items)
    active.set(trip.id, lines)
    for (const line of lines) usage.offers.add(line.offer.id)
    for (const id of new Set(lines.map((l) => l.product.id)))
      usage.products.set(id, (usage.products.get(id) ?? 0) + 1)
  }
  const scores = new Map(Array.from(active, ([id, lines]) => [id, score(lines, usage)]))
  const recommended = (a: Trip, b: Trip) =>
    scores.get(a.id)! - scores.get(b.id)! ||
    active.get(a.id)![0].offer.start.localeCompare(active.get(b.id)![0].offer.start) ||
    a.id.localeCompare(b.id)
  return { usage, active, scores, recommended }
}

export function leastUsed(usage: Exposure) {
  return (a: Line, b: Line) => {
    const countA = usage.products.get(a.product.id) ?? 0
    const countB = usage.products.get(b.product.id) ?? 0
    return (
      Number(countA > 0) - Number(countB > 0) ||
      Number(usage.offers.has(a.offer.id)) - Number(usage.offers.has(b.offer.id)) ||
      countA - countB ||
      a.offer.start.localeCompare(b.offer.start) ||
      a.offer.id.localeCompare(b.offer.id)
    )
  }
}
