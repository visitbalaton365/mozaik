import { useI18n } from '@/lib/language'
import { RankingInfo } from '@/components/molecules/RankingInfo'
import { Wave } from '@/components/atoms/Wave'
import { useRef, useState } from 'react'
import {
  Search,
  MapPin,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  SlidersHorizontal,
  Heart,
} from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, categories, regions, sum } from '@/demo/model'
import { Button } from '@/components/atoms/button'
import { TripCard } from '@/components/molecules/TripCard'
import { clean } from '@/lib/utils'
import { Empty } from '@/components/molecules/Fields'

const blank = { query: '', area: '', date: '' }
export function Discover() {
  const { t: tr, weekend, local } = useI18n()

  const { data, path, catalogue } = useDemo()
  const saved = path[0] === 'kedvencek'
  const [form, setForm] = useState(blank)
  const [filters, setFilters] = useState(blank)
  const [sort, setSort] = useState('Ajánlott')
  const [category, setCategory] = useState('')
  const target = useRef<HTMLElement>(null)
  const { active, recommended } = catalogue
  const trips = data.trips.filter((t) => {
    const lines = active.get(t.id)
    if (!lines || (saved && !data.favorites.includes(t.id))) return false
    const { offer, provider } = destination(lines)
    const haystack = clean(
      [
        t.title,
        local(t.title, t.titleEn),
        local(t.description, t.descriptionEn),
        tr(t.category),
        t.description,
        t.category,
        ...lines.flatMap((l) => [
          l.offer.title,
          l.offer.titleEn,
          l.product.name,
          l.provider.name,
          l.provider.serviceAddress.town,
          l.provider.region,
          tr(l.provider.region),
        ]),
      ].join(' '),
    )
    return (
      (!filters.area || provider.region === filters.area) &&
      (!filters.date || offer.start === filters.date) &&
      (!category || category === t.category) &&
      haystack.includes(clean(filters.query))
    )
  })
  if (sort === 'Ajánlott') trips.sort(recommended)
  if (sort === 'Ár szerint növekvő')
    trips.sort((a, b) => sum(active.get(a.id)!) - sum(active.get(b.id)!))
  if (sort === 'Legkorábbi')
    trips.sort((a, b) =>
      active.get(a.id)![0].offer.start.localeCompare(active.get(b.id)![0].offer.start),
    )
  const filtered = category || filters.area || filters.query || filters.date
  function clear() {
    setCategory('')
    setFilters(blank)
    setForm(blank)
    setSort('Ajánlott')
  }
  return (
    <>
      {!saved && (
        <>
          <section className="hero">
            <Wave />
            <div className="wrap">
              <div className="hero-copy">
                <h1>
                  {tr('Balatoni élmények,')}
                  <br />
                  {tr('egy csomagban.')}
                </h1>
                <p>{tr('Szállás, helyi ízek és programok egyetlen foglalással.')}</p>
              </div>
            </div>
          </section>
          <div className="wrap">
            <form
              role="search"
              className="finder"
              onSubmit={(e) => {
                e.preventDefault()
                setFilters(form)
                target.current?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <label>
                <Search />
                <span>
                  {tr('Mit keresel?')}
                  <input
                    placeholder={tr('Csomag, élmény vagy település')}
                    value={form.query}
                    onChange={(e) => setForm({ ...form, query: e.target.value })}
                  />
                </span>
              </label>
              <label>
                <MapPin />
                <span>
                  {tr('Régió')}
                  <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                    <option value="">{tr('Teljes Balaton')}</option>
                    {regions.map((r) => (
                      <option key={r} value={r}>
                        {tr(r)}
                      </option>
                    ))}
                  </select>
                </span>
                <ChevronDown />
              </label>
              <label>
                <CalendarDays />
                <span>
                  {tr('Időpont')}
                  <select value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}>
                    <option value="">{tr('Bármikor')}</option>
                    {data.weekends.map((d) => (
                      <option value={d} key={d}>
                        {weekend(d)}
                      </option>
                    ))}
                  </select>
                </span>
                <ChevronDown />
              </label>
              <Button type="submit" size="lg">
                <Search size={19} />
                {tr('Keresés')}
              </Button>
            </form>
          </div>
        </>
      )}
      <section className={'wrap catalogue ' + (saved ? 'saved-list' : '')} ref={target}>
        <div className="headline">
          <div>
            {saved ? (
              <h1>{tr('Kedvencek')}</h1>
            ) : (
              <h2>{tr(filtered ? 'Találatok' : 'Kiemelt csomagok')}</h2>
            )}
          </div>
          <div className="sort-group">
            <div className="sort">
              <SlidersHorizontal size={17} />
              <select aria-label={tr('Rendezés')} value={sort} onChange={(e) => setSort(e.target.value)}>
                {['Ajánlott', 'Legkorábbi', 'Ár szerint növekvő'].map((v) => (
                  <option key={v} value={v}>
                    {tr(v)}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
            <RankingInfo />
          </div>
        </div>
        <div className="tabs">
          {['', ...categories].map((cat) => (
            <button key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}>
              {tr(cat || 'Összes')}
            </button>
          ))}
          {filtered && (
            <button className="clear" onClick={clear}>
              {tr('Szűrők törlése')}
            </button>
          )}
        </div>
        <div className="sr-only" aria-live="polite">
          {trips.length} {tr('csomag')}
        </div>
        {trips.length ? (
          <div className="travel-grid">
            {trips.map((t) => (
              <TripCard trip={t} key={t.id} />
            ))}
          </div>
        ) : (
          <Empty>
            {saved && !filtered ? (
              <>
                <Heart className="mx-auto text-primary" />
                <p>{tr('Még nincs elérhető kedvenced. A szív ikonnal menthetsz csomagokat.')}</p>
                <Button asChild>
                  <a href="#/">{tr('Csomagok böngészése')}</a>
                </Button>
              </>
            ) : (
              <>
                <p>{tr('Ilyen csomagot most nem találtunk.')}</p>
                <Button onClick={clear}>{tr('Szűrők törlése')}</Button>
              </>
            )}
          </Empty>
        )}
        {!saved && (
          <aside className="partner-strip">
            <div>
              <h2>{tr('Maradt szabad kapacitásod?')}</h2>
              <p>{tr('Ajánld fel a szabad szobáidat vagy programjaidat egy balatoni csomaghoz.')}</p>
            </div>
            <Button asChild variant="outline">
              <a href="#/partnereknek">
                {tr('Csatlakozom szolgáltatóként')} <ArrowRight />
              </a>
            </Button>
          </aside>
        )}
      </section>
    </>
  )
}
