import { cover } from '@/lib/covers'
import { ArrowUpRight, CalendarDays, Heart, MapPin, UsersRound } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, linesFor, sum, type Trip } from '@/demo/model'
import { money, weekend } from '@/lib/utils'
export function Favorite({ trip }: { trip: Trip }) {
  const { data, change } = useDemo()
  const saved = data.favorites.includes(trip.id)
  return (
    <button
      aria-pressed={saved}
      className="icon-btn save"
      aria-label={(saved ? 'Eltávolítás a kedvencekből: ' : 'Kedvencekhez: ') + trip.title}
      onClick={() =>
        change((d) => {
          d.favorites = saved ? d.favorites.filter((id) => id !== trip.id) : [...d.favorites, trip.id]
        })
      }
    >
      <Heart size={20} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
export function TripCard({ trip }: { trip: Trip }) {
  const { data } = useDemo()
  const lines = linesFor(data, trip.items)
  const first = destination(lines)
  const amount = sum(lines)
  const total = lines.reduce((n, l) => n + l.product.price * 2, 0)
  return (
    <article className="travel-card">
      <a href={'#/csomag/' + trip.id} aria-label={trip.title}>
        <div className="card-img">
          <img alt="" src={cover(trip.image)} loading="lazy" />
          <span className="category">{trip.category}</span>
        </div>
        <div className="card-copy">
          <div className="location">
            <MapPin size={16} />
            {first.provider.town} <span>·</span> {first.provider.region}
          </div>
          <h3>{trip.title}</h3>
          <div className="facts">
            <span>
              <CalendarDays />
              {weekend(first.offer.start)}
            </span>
            <span>
              <UsersRound />2 fő, 2 éj
            </span>
          </div>
          <div className="price-line">
            <div>
              <strong>{money(amount)}</strong> {total > amount && <del>{money(total)}</del>}
              <small>Teljes csomagár 2 főre</small>
            </div>
            <span className="icon-btn more">
              <ArrowUpRight size={21} />
            </span>
          </div>
        </div>
      </a>
      <Favorite trip={trip} />
    </article>
  )
}
