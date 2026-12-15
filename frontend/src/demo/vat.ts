export const rates = [27, 18, 5, 0, 'AAM'] as const
export type VatRate = (typeof rates)[number]
export const rateLabel = (rate: VatRate) => (rate === 'AAM' ? rate : rate + '%')

/** One rounding step per HUF price or discounted line, with gross = net + VAT. */
export function priceBreakdown(amount: number, rate: VatRate, source: 'gross' | 'net' = 'gross') {
  if (!Number.isSafeInteger(amount) || amount < 0 || amount > 1_000_000_000 || !rates.includes(rate))
    throw Error('Invalid HUF price or VAT rate')
  const factor = 100 + (rate === 'AAM' ? 0 : rate)
  const gross = source === 'gross' ? amount : Math.round((amount * factor) / 100)
  const net = source === 'net' ? amount : Math.round((amount * 100) / factor)
  return { gross, net, tax: gross - net }
}
