import { cover } from '@/lib/covers'
import { useState } from 'react'
import { Plus, Check, ArrowRight } from 'lucide-react'
import { useDemo } from '@/demo/store'
import { destination, byId, linesFor, sum, validate, type Trip } from '@/demo/model'
import { money, weekend } from '@/lib/utils'
import { Button } from '@/components/atoms/button'
import { Orders } from '@/components/organisms/Orders'
import { Editor } from '@/components/organisms/Editor'
import { Empty } from '@/components/molecules/Fields'

function Partners() {
  const { data, change } = useDemo()
  const review = data.products.filter((p) => !p.approved)
  return (
    <>
      <h1>Partnerek és termékek</h1>
      <h2>Jelentkezések ({data.applications.length})</h2>
      {data.applications.map((p) => (
        <article key={p.id} className="row panel">
          <div>
            <b>{p.name}</b>
            <small>
              {p.company} · {p.town} · {p.email}
            </small>
          </div>
          <Button
            onClick={() =>
              change((d) => {
                d.providers.unshift(p)
                d.applications = d.applications.filter((a) => a.id !== p.id)
              })
            }
          >
            <Check />
            Partner jóváhagyása
          </Button>
        </article>
      ))}
      {!data.applications.length && <p>Jelenleg nincs függő jelentkezés.</p>}
      <h2>Termékellenőrzés ({review.length})</h2>
      {review.map((p) => (
        <div key={p.id} className="row panel">
          <div>
            <b>{p.name}</b>
            <small>
              {byId(data.providers, p.provider).name} · {money(p.price)}
            </small>
          </div>
          <Button
            onClick={() =>
              change((d) => {
                byId(d.products, p.id).approved = true
              })
            }
          >
            Termék jóváhagyása
          </Button>
        </div>
      ))}
      <h2>Szolgáltatók ({data.providers.length})</h2>
      <div className="panel">
        {data.providers.map((p) => (
          <div className="row editing" key={p.id}>
            <div>
              <b>{p.name}</b>
              <small>
                {p.company} · {p.town}
              </small>
            </div>
            <a className="link" href={'#/szolgaltato/' + p.id}>
              Szolgáltatói nézet <ArrowRight size={16} />
            </a>
          </div>
        ))}
      </div>
    </>
  )
}
const stateNames = { draft: 'Javaslat', published: 'Közzétéve', paused: 'Szünetel' }
export function Admin() {
  const { data, path, change, now } = useDemo()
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
      {path[1] === 'rendelesek' ? (
        <Orders />
      ) : path[1] === 'partnerek' ? (
        <Partners />
      ) : (
        <>
          <div className="headline">
            <h1>Csomagkezelés</h1>
            <Button onClick={create}>
              <Plus />
              Új csomag
            </Button>
          </div>
          <div className="stats">
            <button onClick={() => setFilter('draft')}>
              <strong>{data.trips.filter((t) => t.status === 'draft').length}</strong>Javaslat
            </button>
            <button onClick={() => setFilter('published')}>
              <strong>{data.trips.filter((t) => t.status === 'published').length}</strong>Közzétett
              csomag
            </button>
            <a href="#/admin/rendelesek">
              <strong>{data.orders.length}</strong>Megrendelés
            </a>
          </div>
          <div className="tabs">
            {['', ...Object.keys(stateNames)].map((s) => (
              <button key={s} onClick={() => setFilter(s)} aria-pressed={s === filter}>
                {s ? stateNames[s as Trip['status']] : 'Összes'}
              </button>
            ))}
          </div>
          {!list.length && <Empty>Nincs ilyen állapotú csomag.</Empty>}
          {list.map((t) => {
            const lines = linesFor(data, t.items)
            const issue = validate(data, t.items, now, t.template)
            return (
              <article className="package-row panel" key={t.id}>
                <img src={cover(t.image)} alt="" />
                <div className="grow">
                  <span className={'status ' + t.status}>{stateNames[t.status]}</span>
                  <h3>{t.title}</h3>
                  <small>
                    {destination(lines).provider.town} · {weekend(lines[0].offer.start)} ·{' '}
                    {money(sum(lines))}
                  </small>
                  {issue && <small>{issue}</small>}
                </div>
                {t.status === 'published' ? (
                  <div className="actions">
                    <Button asChild variant="outline">
                      <a href={'#/csomag/' + t.id}>Vendégnézet</a>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        change((d) => {
                          byId(d.trips, t.id).status = 'paused'
                        })
                      }
                    >
                      Szüneteltetés
                    </Button>
                  </div>
                ) : (
                  <Button onClick={() => setEditor(t)}>
                    {t.status === 'draft' ? 'Javaslat ellenőrzése' : 'Újraellenőrzés'}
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
        </>
      )}
    </div>
  )
}
