import { BedDouble, Bike, Utensils, Compass } from 'lucide-react'
import { slots, sum, type Line } from '@/demo/model'
import { money } from '@/lib/utils'
const icons = { room: BedDouble, bike: Bike, meal: Utensils, lunch: Utensils, activity: Compass }
export function Itinerary({ lines, details = false }: { lines: Line[]; details?: boolean }) {
  return (
    <div className="lines">
      {lines.map((line) => {
        const { offer, product, provider } = line
        const Icon = icons[product.kind]
        return (
          <div key={offer.id} className="line">
            <Icon size={22} />
            <div>
              <b>{product.name}</b>
              <small>{provider.name}</small>
              <small>{slots[product.kind]}</small>
              {details && <small>{offer.terms}</small>}
            </div>
            <div className="right">
              <b>{money(line.amount)}</b>
              {offer.discount > 0 && <small className="discount">−{offer.discount}%</small>}
            </div>
          </div>
        )
      })}
      <div className="row total">
        <b>Összesen</b>
        <strong>{money(sum(lines))}</strong>
      </div>
    </div>
  )
}
