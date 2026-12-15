import { useI18n } from '@/lib/language'
import { Partners } from './Partners'
import { BookingTable } from './BookingTable'
import { reviewPages } from '@/demo/admin'
import { cover } from '@/lib/covers'
import { useState } from 'react'
import { Plus, ArrowRight } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, byId, linesFor, sum, validate, type Trip } from '@/demo/model'

import { Button } from '@/components/atoms/button'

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
  const { t: tr, money, weekend, local } = useI18n()

  const { data, change, now } = useDemo()
  const [editor, setEditor] = useState<Trip>()
  const [filter, setFilter] = useState('')
  const list = data.trips
    .filter((t) => !filter || t.status === filter)
    .sort((a, b) => Number(b.status === 'draft') - Number(a.status === 'draft'))
  function create() {
    setEditor({
      id: crypto.randomUUID(),
      title: '',
      description: '',
      category: 'Aktív',
      image: 'bike',
      items: [],
      status: 'draft',
    })
  }
  return (
    <div className="wrap page">
      <div className="headline">
        <h1>{tr('Csomagkezelés')}</h1>
        <Button onClick={create}>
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
        const issue = validate(data, t.items, now, t.template)
        return (
          <article className="package-row panel" key={t.id}>
            <img src={cover(t.image, data.uploads)} alt="" />
            <div className="grow">
              <span className={'status ' + t.status}>{tr(stateNames[t.status])}</span>
              <h3>{local(t.title, t.titleEn)}</h3>
              <small>
                {destination(lines).provider.town} · {weekend(lines[0].offer.start)} ·{' '}
                {money(sum(lines))}
              </small>
              {issue && <small>{tr(issue)}</small>}
            </div>
            {t.status === 'published' ? (
              <div className="actions">
                <Button asChild variant="outline">
                  <a href={'#/csomag/' + t.id}>{tr('Vendégnézet')}</a>
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    change((d) => {
                      byId(d.trips, t.id).status = 'paused'
                    })
                  }
                >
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
