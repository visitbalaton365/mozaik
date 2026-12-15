import { useI18n } from '@/lib/language'
import { Partners } from './Partners'
import { BookingTable } from './BookingTable'
import { reviewPages } from '@/demo/admin'
import { cover } from '@/lib/covers'
import { useState } from 'react'
import { Plus, ArrowRight, PackagePlus } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, byId, linesFor, sum, validateTrip, type Trip } from '@/demo/model'

import { Button } from '@/components/atoms/button'
import { Dialog } from '@/components/atoms/dialog'
import { RankingInfo, UsageLabel } from '@/components/molecules/RankingInfo'
import { leastUsed } from '@/demo/ranking'
import { availableLines } from '@/demo/picker'
import { Editor } from '@/components/organisms/Editor'
import { Empty } from '@/components/molecules/Fields'

const stateNames = { draft: 'Javaslat', published: 'Közzétéve', paused: 'Szünetel' }
export function Admin() {
  const { path } = useDemo()
  const section =
    reviewPages.find((page) => page === path[1]) ??
    (path[1] === 'partnerek' ? 'jelentkezesek' : undefined)
  if (path[1] === 'rendelesek') return <BookingTable />
  if (section) return <Partners key={section} section={section} />
  return <PackageList />
}

function PackageList() {
  const { t: tr, money, weekend, local, lang } = useI18n()

  const { data, change, now, catalogue } = useDemo()
  const [editor, setEditor] = useState<Trip>()
  const [filter, setFilter] = useState('')
  const [pause, setPause] = useState<Trip>()
  const [showUnused, setShowUnused] = useState(false)
  const { scores, usage } = catalogue
  const unused = availableLines(data, [], now)
    .filter((l) => !usage.offers.has(l.offer.id))
    .sort(leastUsed(usage))
  const list = data.trips
    .filter((t) => !filter || t.status === filter)
    .sort((a, b) => Number(b.status === 'draft') - Number(a.status === 'draft'))
  function create(offerId?: string) {
    setShowUnused(false)
    setEditor({
      id: crypto.randomUUID(),
      title: '',
      description: '',
      category: 'Aktív',
      image: 'bike',
      items: offerId ? [offerId] : [],
      status: 'draft',
    })
  }
  return (
    <div className="wrap page">
      <div className="headline">
        <div className="sort-group">
          <h1>{tr('Csomagkezelés')}</h1>
          <RankingInfo />
        </div>
        <Button onClick={() => create()}>
          <Plus />
          {tr('Új csomag')}
        </Button>
      </div>
      <div className="stats">
        <button onClick={() => setFilter('draft')}>
          <strong>{data.trips.filter((t) => t.status === 'draft').length}</strong>
          {tr('Javaslat')}
        </button>
        <button onClick={() => setFilter('published')}>
          <strong>{data.trips.filter((t) => t.status === 'published').length}</strong>
          {tr('Közzétett csomag')}
        </button>
        <a href="#/admin/rendelesek">
          <strong>{data.orders.length}</strong>
          {tr('Megrendelés')}
        </a>
      </div>
      {unused.length > 0 && (
        <aside className="unused-box">
          <PackagePlus aria-hidden />
          <div className="grow">
            <h3>
              {tr('Fel nem használt felajánlások')}: {unused.length}
            </h3>
            <p>
              {tr('Ezekre még van szabad kapacitás, de egyik rendelhető csomag sem tartalmazza őket.')}
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowUnused(true)}>
            {tr('Felajánlások áttekintése')}
            <ArrowRight />
          </Button>
        </aside>
      )}
      <div className="tabs">
        {['', ...Object.keys(stateNames)].map((s) => (
          <button key={s} onClick={() => setFilter(s)} aria-pressed={s === filter}>
            {tr(s ? stateNames[s as Trip['status']] : 'Összes')}
          </button>
        ))}
      </div>
      {!list.length && <Empty>{tr('Nincs ilyen állapotú csomag.')}</Empty>}
      {list.map((t) => {
        const lines = linesFor(data, t.items)
        const issue = validateTrip(data, t, now)
        return (
          <article className="package-row panel" key={t.id}>
            <img src={cover(t.image, data.uploads)} alt="" />
            <div className="grow">
              <span className={'status ' + t.status}>{tr(stateNames[t.status])}</span>
              <h3>{local(t.title, t.titleEn)}</h3>
              <small>
                {destination(lines).provider.serviceAddress.town} · {weekend(lines[0].offer.start)} ·{' '}
                {money(sum(lines))}
              </small>
              {scores.has(t.id) && (
                <small className="rank-value">
                  {tr('Ajánlási pontszám')}:{' '}
                  {scores
                    .get(t.id)!
                    .toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </small>
              )}
              {issue && <small>{tr(issue)}</small>}
            </div>
            {t.status === 'published' ? (
              <div className="actions">
                <Button asChild variant="outline">
                  <a href={'#/csomag/' + t.id}>{tr('Vendégnézet')}</a>
                </Button>
                <Button variant="outline" onClick={() => setPause(t)}>
                  {tr('Szüneteltetés')}
                </Button>
              </div>
            ) : (
              <Button onClick={() => setEditor(t)}>
                {tr(t.status === 'draft' ? 'Javaslat ellenőrzése' : 'Újraellenőrzés')}
                <ArrowRight />
              </Button>
            )}
          </article>
        )
      })}
      {pause && (
        <Dialog title={tr('Biztosan szünetelteted a csomagot?')} onClose={() => setPause(undefined)}>
          <div className="stack confirm-body">
            <b>{local(pause.title, pause.titleEn)}</b>
            <p>
              {tr('A csomag eltűnik az ajánlatok közül. A már leadott rendelések érvényben maradnak.')}
            </p>
            <div className="actions">
              <Button variant="outline" onClick={() => setPause(undefined)}>
                {tr('Mégse')}
              </Button>
              <Button
                onClick={() => {
                  change((d) => {
                    byId(d.trips, pause.id).status = 'paused'
                  })
                  setPause(undefined)
                }}
              >
                {tr('Szüneteltetés megerősítése')}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
      {showUnused && (
        <Dialog wide title={tr('Fel nem használt felajánlások')} onClose={() => setShowUnused(false)}>
          <p className="muted">
            {tr(
              'Válassz kezdő tételt az új csomaghoz. Elöl láthatók az aktív csomagokban még nem szereplő termékek.',
            )}
          </p>
          {unused.map(({ offer, provider, amount }) => (
            <div className="unused-line" key={offer.id}>
              <div className="grow">
                <b>{local(offer.title, offer.titleEn)}</b>
                <small>
                  {provider.name} · {provider.serviceAddress.town}
                </small>
                <small>
                  {weekend(offer.start)} · {money(amount)} {tr('2 főre')}
                </small>
                <UsageLabel offer={offer} usage={usage} />
              </div>
              <Button size="sm" variant="outline" onClick={() => create(offer.id)}>
                <Plus />
                {tr('Csomag indítása')}
              </Button>
            </div>
          ))}
          {!unused.length && <Empty>{tr('Nincs több szabad felajánlás.')}</Empty>}
        </Dialog>
      )}
      {editor && (
        <Editor
          initial={editor}
          close={() => {
            setEditor(undefined)
            setFilter('')
          }}
        />
      )}
    </div>
  )
}
