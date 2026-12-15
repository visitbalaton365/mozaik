import { useI18n, locale } from '@/lib/language'
import type { Language } from '@/lib/messages'
import { BedDouble, Bike, Utensils, Compass } from 'lucide-react'
import { DirectionsLink } from './DirectionsLink'
import { formatAddress } from '@/demo/locations'
import { Price } from './Price'
import { slots, sum, type Line } from '@/demo/model'

const icons = { room: BedDouble, bike: Bike, meal: Utensils, lunch: Utensils, activity: Compass }
export function Itinerary({
  lines,
  details = false,
  language,
  navigate = details,
}: {
  lines: Line[]
  details?: boolean
  navigate?: boolean
  language?: Language
}) {
  const { lang } = useI18n()
  const { t: tr, money, local } = locale(language ?? lang)

  return (
    <div className="lines">
      {lines.map((line) => {
        const { offer, product, provider } = line
        const Icon = icons[product.kind]
        return (
          <div key={offer.id} className="line">
            <Icon size={22} />
            <div>
              <b>{local(offer.title, offer.titleEn)}</b>
              <small>{provider.name}</small>
              <small>{tr(slots[product.kind])}</small>
              <Price language={language} gross={line.amount} rate={product.vatRate} />
              {details && <small>{local(offer.terms, offer.termsEn)}</small>}
            </div>
            <div className="right">
              <b>{money(line.amount)}</b>
              {offer.discount > 0 && <small className="discount">−{offer.discount}%</small>}
            </div>
            {navigate && (
              <div className="itinerary-address">
                <span>{formatAddress(provider.serviceAddress)}</span>
                <DirectionsLink
                  address={provider.serviceAddress}
                  name={provider.name}
                  language={language}
                />
              </div>
            )}
          </div>
        )
      })}
      <div className="row total">
        <b>{tr('Összesen')}</b>
        <strong>{money(sum(lines))}</strong>
      </div>
    </div>
  )
}
