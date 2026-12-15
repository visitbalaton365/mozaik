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
import { destination, categories, linesFor, regions, sum, validate } from '@/demo/model'
import { Button } from '@/components/atoms/button'
import { TripCard } from '@/components/molecules/TripCard'
import { clean, weekend } from '@/lib/utils'
import { Empty } from '@/components/molecules/Fields'

const blank = { query: '', area: '', date: '' }
export function Discover() {
  const { data, path, now } = useDemo()
  const saved = path[0] === 'kedvencek'
  const [form, setForm] = useState(blank)
  const [filters, setFilters] = useState(blank)
  const [sort, setSort] = useState('Ajánlott')
  const [category, setCategory] = useState('')
  const target = useRef<HTMLElement>(null)
  const trips = data.trips.filter((t) => {
    if (
      t.status !== 'published' ||
      validate(data, t.items, now, t.template) ||
      (saved && !data.favorites.includes(t.id))
    )
      return false
    const lines = linesFor(data, t.items)
    const { offer, provider } = destination(lines)
    const haystack = clean(
      [
        t.title,
        t.description,
        t.category,
        ...lines.flatMap((l) => [l.product.name, l.provider.name, l.provider.town, l.provider.region]),
      ].join(' '),
    )
    return (
      (!filters.area || provider.region === filters.area) &&
      (!filters.date || offer.start === filters.date) &&
      (!category || category === t.category) &&
      haystack.includes(clean(filters.query))
    )
  })
  if (sort === 'Ár szerint növekvő')
    trips.sort((a, b) => sum(linesFor(data, a.items)) - sum(linesFor(data, b.items)))
  if (sort === 'Legkorábbi')
    trips.sort((a, b) =>
      linesFor(data, a.items)[0].offer.start.localeCompare(linesFor(data, b.items)[0].offer.start),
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
        <section className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <h1>
                Balatoni élmények,
                <br />
                egy csomagban.
              </h1>
              <p>Szállás, helyi ízek és programok egyetlen foglalással.</p>
            </div>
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
                  Mit keresel?
                  <input
                    placeholder="Csomag, élmény vagy település"
                    value={form.query}
                    onChange={(e) => setForm({ ...form, query: e.target.value })}
                  />
                </span>
              </label>
              <label>
                <MapPin />
                <span>
                  Régió
                  <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                    <option value="">Teljes Balaton</option>
                    {regions.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </span>
                <ChevronDown />
              </label>
              <label>
                <CalendarDays />
                <span>
                  Időpont
                  <select value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}>
                    <option value="">Bármikor</option>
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
                Keresés
              </Button>
            </form>
          </div>
        </section>
      )}
      <section className={'wrap catalogue ' + (saved ? 'saved-list' : '')} ref={target}>
        <div className="headline">
          <div>
            {saved ? <h1>Kedvencek</h1> : <h2>{filtered ? 'Találatok' : 'Kiemelt csomagok'}</h2>}
          </div>
          <div className="sort">
            <SlidersHorizontal size={17} />
            <select aria-label="Rendezés" value={sort} onChange={(e) => setSort(e.target.value)}>
              {['Ajánlott', 'Legkorábbi', 'Ár szerint növekvő'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <ChevronDown size={16} />
          </div>
        </div>
        <div className="tabs">
          {['', ...categories].map((cat) => (
            <button key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}>
              {cat || 'Összes'}
            </button>
          ))}
          {filtered && (
            <button className="clear" onClick={clear}>
              Szűrők törlése
            </button>
          )}
        </div>
        <div className="sr-only" aria-live="polite">
          {trips.length} csomag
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
                <p>Még nincs elérhető kedvenced. A szív ikonnal menthetsz csomagokat.</p>
                <Button asChild>
                  <a href="#/">Csomagok böngészése</a>
                </Button>
              </>
            ) : (
              <>
                <p>Ilyen csomagot most nem találtunk.</p>
                <Button onClick={clear}>Szűrők törlése</Button>
              </>
            )}
          </Empty>
        )}
        {!saved && (
          <aside className="partner-strip">
            <div>
              <h2>Maradt szabad kapacitásod?</h2>
              <p>Ajánld fel a szabad szobáidat vagy programjaidat egy balatoni csomaghoz.</p>
            </div>
            <Button asChild variant="outline">
              <a href="#/partnereknek">
                Csatlakozom szolgáltatóként <ArrowRight />
              </a>
            </Button>
          </aside>
        )}
      </section>
    </>
  )
}
