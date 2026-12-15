import { useEffect, useState } from 'react'
import { ArrowRight, Building2, Check, RotateCcw } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { clean } from '@/lib/utils'
import { useDemo } from '@/demo/store'
import { byId, free, regions, units, type Provider } from '@/demo/model'
import { hasNew, markSeen, productKinds, type ReviewPage } from '@/demo/admin'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'
import { SelectField, Notice, Empty } from '@/components/molecules/Fields'
import { DataTable, SearchBox, type Column } from '@/components/molecules/DataTable'
import { DirectionsLink } from '@/components/molecules/DirectionsLink'
import { formatAddress } from '@/demo/locations'
import { PhoneLink } from '@/components/molecules/ProviderPhone'
import { Price } from '@/components/molecules/Price'

const headings = {
  jelentkezesek: 'Jelentkezések',
  termekek: 'Termékellenőrzések',
  szolgaltatok: 'Szolgáltatók',
}

export function Partners({ section }: { section: ReviewPage }) {
  const { t } = useI18n()
  const { data, change } = useDemo()
  const [approved, finish] = useState('')
  const unread = hasNew(data, section)
  useEffect(() => {
    if (unread) change((d) => markSeen(d, section))
  }, [section, unread, change])
  const review = data.products.filter((p) => !p.approved)
  return (
    <div className="wrap page admin-list">
      <h1>{t(headings[section])}</h1>
      {approved && (
        <Notice>
          {approved} · {t('Jóváhagyva')}{' '}
          {section === 'jelentkezesek' && (
            <a className="link" href="#/admin/szolgaltatok">
              {t('Szolgáltatók')} <ArrowRight size={16} />
            </a>
          )}
        </Notice>
      )}
      {section === 'jelentkezesek' && (
        <>
          {!data.applications.length && <Empty>{t('Jelenleg nincs függő jelentkezés.')}</Empty>}
          {data.applications.map((p) => (
            <article key={p.id} className="row panel">
              <div>
                <h3>{p.name}</h3>
                <small>
                  {p.company} · {p.serviceAddress.town} · {t(p.region)}
                </small>
                <small>
                  {t('Szolgáltatási cím')}: {formatAddress(p.serviceAddress)}
                </small>
                <small>
                  {t('Céges cím (székhely)')}: {formatAddress(p.companyAddress)}
                </small>
                <small>{p.email}</small>
                <div className="contact-links">
                  <PhoneLink provider={p} />
                  <DirectionsLink address={p.serviceAddress} name={p.name} />
                </div>
              </div>
              <Button
                onClick={() => {
                  change((d) => {
                    d.providers.unshift(p)
                    d.applications = d.applications.filter((a) => a.id !== p.id)
                  })
                  finish(p.name)
                }}
              >
                <Check />
                {t('Partner jóváhagyása')}
              </Button>
            </article>
          ))}
        </>
      )}
      {section === 'termekek' && (
        <>
          {!review.length && <Empty>{t('Minden terméket ellenőriztél.')}</Empty>}
          {review.map((p) => (
            <article key={p.id} className="row panel">
              <div>
                <h3>{t(p.name)}</h3>
                <small>
                  {byId(data.providers, p.provider).name} · {t(productKinds[p.kind])} ·{' '}
                  {t(units[p.kind])}
                </small>
                <Price gross={p.price} rate={p.vatRate} />
              </div>
              <Button
                onClick={() => {
                  change((d) => {
                    byId(d.products, p.id).approved = true
                  })
                  finish(t(p.name))
                }}
              >
                <Check />
                {t('Termék jóváhagyása')}
              </Button>
            </article>
          ))}
        </>
      )}
      {section === 'szolgaltatok' && <Directory />}
    </div>
  )
}

const blank = { query: '', region: '', check: '' }
function Directory() {
  const { t } = useI18n()
  const { data, now } = useDemo()
  const [filters, set] = useState(blank)
  const [selected, open] = useState<string>()
  const current = data.providers.find((p) => p.id === selected)
  const index = new Map(data.products.map((p) => [p.id, p]))
  const active = new Map<string, number>()
  for (const offer of data.offers) {
    const product = index.get(offer.product)
    if (product?.approved && offer.active && offer.deadline > now)
      active.set(product.provider, (active.get(product.provider) ?? 0) + 1)
  }
  const list = data.providers.filter(
    (p) =>
      (!filters.check || filters.check === (p.checked ? 'yes' : 'no')) &&
      (!filters.region || p.region === filters.region) &&
      clean(
        [
          p.name,
          p.company,
          formatAddress(p.serviceAddress),
          formatAddress(p.companyAddress),
          p.email,
          p.phone,
          p.id,
          p.area,
          t(p.region),
        ].join(' '),
      ).includes(clean(filters.query)),
  )
  const columns: Column<Provider>[] = [
    {
      id: 'name',
      title: 'Szolgáltató',
      sortBy: (p) => p.name,
      cell: (p) => (
        <>
          <b>{p.name}</b>
          <small>{p.email}</small>
        </>
      ),
    },
    {
      id: 'company',
      title: 'Cég',
      sortBy: (p) => p.company,
      cell: (p) => (
        <>
          {p.company}
          {filters.query.trim() &&
            clean(formatAddress(p.companyAddress)).includes(clean(filters.query)) && (
              <small>{formatAddress(p.companyAddress)}</small>
            )}
        </>
      ),
    },
    {
      id: 'town',
      title: 'Település',
      sortBy: (p) => p.serviceAddress.town,
      cell: (p) => (
        <>
          {p.serviceAddress.town}
          <small>{p.serviceAddress.street}</small>
        </>
      ),
    },
    { id: 'region', title: 'Régió', sortBy: (p) => t(p.region), cell: (p) => t(p.region) },
    {
      id: 'offers',
      title: 'Aktív felajánlás',
      sortBy: (p) => active.get(p.id) ?? 0,
      cell: (p) => active.get(p.id) ?? 0,
      align: 'right',
    },
    {
      id: 'checked',
      title: 'Adatellenőrzés',
      sortBy: (p) => Number(p.checked),
      cell: (p) => <Verification checked={p.checked} />,
    },
  ]
  return (
    <>
      <div className="admin-filters">
        <SearchBox
          label="Név, cég, cím vagy e-mail"
          value={filters.query}
          onChange={(query) => set({ ...filters, query })}
        />
        <SelectField
          label={t('Régió')}
          value={filters.region}
          onChange={(e) => set({ ...filters, region: e.target.value })}
        >
          <option value="">{t('Összes')}</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {t(r)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('Adatellenőrzés')}
          value={filters.check}
          onChange={(e) => set({ ...filters, check: e.target.value })}
        >
          <option value="">{t('Összes')}</option>
          <option value="yes">{t('Megerősítve')}</option>
          <option value="no">{t('Megerősítésre vár')}</option>
        </SelectField>
        <Button
          variant="outline"
          aria-label={t('Szűrők törlése')}
          title={t('Szűrők törlése')}
          size="icon"
          onClick={() => set(blank)}
        >
          <RotateCcw />
        </Button>
      </div>
      <DataTable
        caption="Szolgáltatók"
        columns={columns}
        items={list}
        initialSort={{ key: 'name', desc: false }}
        filterKey={JSON.stringify(filters)}
        open={(item) => open(item.id)}
        detailLabel={(item) => t('Szolgáltató részletei') + ': ' + item.name}
      />
      {current && <ProviderCard provider={current} close={() => open(undefined)} />}
    </>
  )
}

function Verification({ checked }: { checked: boolean }) {
  const { t } = useI18n()
  return (
    <span className={checked ? 'status confirmed' : 'status waiting'}>
      {t(checked ? 'Megerősítve' : 'Megerősítésre vár')}
    </span>
  )
}

function ProviderCard({ provider: p, close }: { provider: Provider; close: () => void }) {
  const { t, money, weekend, local } = useI18n()
  const { data, now } = useDemo()
  const products = data.products.filter((product) => product.provider === p.id)
  const ids = new Set(products.map((product) => product.id))
  const offers = data.offers.filter((o) => ids.has(o.product) && o.active && o.deadline > now)
  const orders = data.orders.filter((order) => order.answers[p.id])
  const facts = [
    ['Cég', p.company],
    ['Értesítési e-mail', p.email],
    ['Szolgáltatási cím', formatAddress(p.serviceAddress)],
    ['Céges cím (székhely)', formatAddress(p.companyAddress) || '–'],
    [
      'GPS-koordináták',
      p.serviceAddress.coordinates
        ? p.serviceAddress.coordinates.lat + ', ' + p.serviceAddress.coordinates.lng
        : t('Cím alapján'),
    ],
    ['Régió', t(p.region)],
    ['Körzet', p.area],
    ['Azonosító', p.id],
    ['Rendelések', orders.length],
    ['Válaszra vár', orders.filter((o) => o.answers[p.id] === 'pending').length],
  ]
  return (
    <Dialog wide title={p.name} onClose={close}>
      <div className="stack provider-card">
        <div className="row">
          <Verification checked={p.checked} />
          <div className="contact-links">
            <PhoneLink provider={p} />
            <DirectionsLink address={p.serviceAddress} name={p.name} />
          </div>
          <Button asChild>
            <a href={'#/szolgaltato/' + p.id + '/segitseg'}>
              <Building2 />
              {t('Szolgáltatói nézet')}
              <ArrowRight />
            </a>
          </Button>
        </div>
        <dl>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{t(String(name))}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <section>
          <h3>
            {t('Termékek')} ({products.length})
          </h3>
          {products.map((product) => (
            <div key={product.id} className="row editing">
              <div>
                <b>{t(product.name)}</b>
                <small>
                  {t(productKinds[product.kind])} · {money(product.price)} / {t(units[product.kind])}
                </small>
                <Price gross={product.price} rate={product.vatRate} />
              </div>
              <span className={product.approved ? 'status confirmed' : 'status waiting'}>
                {t(product.approved ? 'Jóváhagyva' : 'Admin jóváhagyására vár')}
              </span>
            </div>
          ))}
        </section>
        <section>
          <h3>
            {t('Aktív felajánlások')} ({offers.length})
          </h3>
          {offers.map((o) => (
            <div key={o.id} className="row editing">
              <b>{local(o.title, o.titleEn)}</b>
              <span>
                {weekend(o.start)} · {free(data, o)} / {o.capacity} {t('szabad')}
              </span>
            </div>
          ))}
        </section>
      </div>
    </Dialog>
  )
}
