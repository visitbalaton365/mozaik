import type { Demo, Kind } from './model'

export const productKinds: Record<Kind, string> = {
  room: 'Szállás',
  meal: 'Vacsora',
  lunch: 'Ebéd',
  bike: 'Kerékpár',
  activity: 'Program',
}

export const reviewPages = ['jelentkezesek', 'termekek', 'szolgaltatok'] as const
export type ReviewPage = (typeof reviewPages)[number]
export function reviewIds(data: Demo, section: ReviewPage) {
  if (section === 'jelentkezesek') return data.applications.map((a) => a.id)
  if (section === 'termekek') return data.products.filter((p) => !p.approved).map((p) => p.id)
  return data.providers.map((p) => p.id)
}
export function hasNew(data: Demo, section: ReviewPage) {
  const seen = new Set(data.adminSeen?.[section])
  return reviewIds(data, section).some((id) => !seen.has(id))
}
export function markSeen(data: Demo, section: ReviewPage) {
  data.adminSeen = { ...data.adminSeen, [section]: reviewIds(data, section) }
}
