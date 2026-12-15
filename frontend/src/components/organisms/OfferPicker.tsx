import { useState } from 'react'
import { Check, Plus, RotateCcw, X, Search } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { clean } from '@/lib/utils'
import { useDemo } from '@/demo/store'
import { free, linesFor, slots, sum, type Trip } from '@/demo/model'
import { productKinds } from '@/demo/admin'
import { leastUsed } from '@/demo/ranking'
import { UsageLabel } from '@/components/molecules/RankingInfo'
import { availableLines } from '@/demo/picker'
import { Button } from '@/components/atoms/button'
import { Dialog } from '@/components/atoms/dialog'
import { SearchBox } from '@/components/molecules/DataTable'
import { SelectField } from '@/components/molecules/Fields'

const blank = { query: '', kind: '', area: '', date: '', sort: 'usage' }
export function OfferPicker({
  trip,
  add,
  close,
}: {
  trip: Trip
  add: (ids: string[]) => void
  close: () => void
}) {
  const { t, local, weekend, money, lang } = useI18n()
  const { data, now, catalogue } = useDemo()
  const [selected, set] = useState<string[]>([])
  const [filters, filter] = useState(blank)
  const [allAreas, setAllAreas] = useState(!!trip.allowOtherAreas)
  const { usage } = catalogue
  const chosen = linesFor(data, selected)
  const inPackage = linesFor(data, trip.items)
  const combined = [...inPackage, ...chosen]
  const [anchor] = combined
  const locked = anchor && !allAreas
  const available = availableLines(data, combined, now, trip.template, allAreas)
  const dates = [...new Set(available.map((l) => l.offer.start))].sort()
  const areas = [...new Set(available.map((l) => l.provider.area))].sort((a, b) =>
    a.localeCompare(b, lang),
  )
  const list = available.filter(
    ({ product, offer, provider }) =>
      (!filters.kind || product.kind === filters.kind) &&
      (anchor || !filters.date || offer.start === filters.date) &&
      (locked || !filters.area || provider.area === filters.area) &&
      clean(
        [
          product.name,
          offer.title,
          offer.titleEn,
          provider.name,
          provider.serviceAddress.town,
          provider.area,
          t(provider.region),
          t(productKinds[product.kind]),
          t(slots[product.kind]),
        ].join(' '),
      ).includes(clean(filters.query)),
  )
  if (filters.sort === 'usage') list.sort(leastUsed(usage))
  else
    list.sort((a, b) =>
      filters.sort === 'price'
        ? a.amount - b.amount
        : filters.sort === 'provider'
          ? a.provider.name.localeCompare(b.provider.name, lang)
          : a.offer.start.localeCompare(b.offer.start) ||
            a.provider.area.localeCompare(b.provider.area, lang),
    )
  function choose(id: string) {
    set([...selected, id])
    filter({ ...blank, sort: filters.sort })
  }
  return (
    <Dialog nested expanded title={t('Termékek hozzáadása')} onClose={close}>
      <div className="picker-body">
        <div className="picker-scope">
          <p className="muted">
            {anchor
              ? anchor.provider.area +
                ' · ' +
                weekend(anchor.offer.start) +
                ' · ' +
                t(
                  allAreas
                    ? 'Más körzetből is választhatsz erre a hétvégére.'
                    : 'Csak az időpontban és körzetben illeszkedő tételek látszanak.',
                )
              : t('Az első tétel rögzíti a hétvégét. A körzeti szűrést utána feloldhatod.')}
          </p>
          {anchor && (
            <label>
              <input
                type="checkbox"
                checked={allAreas}
                onChange={(e) => {
                  setAllAreas(e.target.checked)
                  filter({ ...filters, area: '' })
                }}
              />
              {t('Más körzetek bevonása')}
            </label>
          )}
        </div>
        <div className="picker-search">
          <SearchBox
            value={filters.query}
            label="Termék, szolgáltató vagy település"
            onChange={(query) => filter({ ...filters, query })}
          />
          <Button
            type="button"
            variant="outline"
            aria-label={t('Szűrők törlése')}
            title={t('Szűrők törlése')}
            size="icon"
            onClick={() => filter(blank)}
          >
            <RotateCcw />
          </Button>
        </div>
        <div className="picker-filters">
          <SelectField
            label={t('Típus')}
            value={filters.kind}
            onChange={(e) => filter({ ...filters, kind: e.target.value })}
          >
            <option value="">{t('Összes')}</option>
            {Object.entries(productKinds).map(([v, name]) => (
              <option key={v} value={v}>
                {t(name)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={t('Körzet')}
            disabled={!!locked}
            value={locked ? anchor.provider.area : filters.area}
            onChange={(e) => filter({ ...filters, area: e.target.value })}
          >
            <option value="">{t('Összes')}</option>
            {(locked ? [anchor.provider.area] : areas).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </SelectField>
          <SelectField
            label={t('Hétvége')}
            disabled={!!anchor}
            value={anchor?.offer.start ?? filters.date}
            onChange={(e) => filter({ ...filters, date: e.target.value })}
          >
            <option value="">{t('Bármikor')}</option>
            {(anchor ? [anchor.offer.start] : dates).map((v) => (
              <option key={v} value={v}>
                {weekend(v)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={t('Rendezés')}
            value={filters.sort}
            onChange={(e) => filter({ ...filters, sort: e.target.value })}
          >
            <option value="usage">{t('Felhasználás')}</option>
            <option value="date">{t('Legkorábbi')}</option>
            <option value="price">{t('Ár szerint növekvő')}</option>
            <option value="provider">{t('Szolgáltató')}</option>
          </SelectField>
        </div>
        {chosen.length > 0 && (
          <div className="choices">
            {chosen.map((l) => (
              <button
                type="button"
                key={l.offer.id}
                onClick={() => set(selected.filter((id) => id !== l.offer.id))}
              >
                <Check size={16} />
                {local(l.offer.title, l.offer.titleEn)}
                <X size={15} />
              </button>
            ))}
          </div>
        )}
        <div className="row picker-info">
          <b role="status">
            {t('Találatok')}: {list.length}
          </b>
          {filters.sort === 'usage' && <span>{t('Elöl a még fel nem használt termékek.')}</span>}
          <span>{t('Teljes ár 2 főre')}</span>
        </div>
        <div className="picker-results" key={JSON.stringify([filters, selected])}>
          {list.map((l) => {
            const title = local(l.offer.title, l.offer.titleEn)
            return (
              <div key={l.offer.id} className="offer-option">
                <div>
                  <b>{title}</b>
                  <small>
                    {l.provider.name} · {l.provider.serviceAddress.town}
                  </small>
                  <UsageLabel offer={l.offer} usage={usage} />
                </div>
                <div>
                  <span>{weekend(l.offer.start)}</span>
                  <small>
                    {t(slots[l.product.kind])} · {free(data, l.offer)} {t('szabad')}
                  </small>
                </div>
                <b className="keep">{money(l.amount)}</b>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  title={t('Hozzáadás:') + ' ' + title}
                  aria-label={t('Hozzáadás:') + ' ' + title}
                  onClick={() => choose(l.offer.id)}
                >
                  <Plus />
                </Button>
              </div>
            )
          })}
          {!list.length && (
            <div className="no-results">
              <Search size={20} />
              {t(
                available.length
                  ? 'Nincs találat a megadott szűrőkkel.'
                  : 'Nincs több illeszkedő tétel. Új választáshoz távolíts el egy kijelölt elemet.',
              )}
            </div>
          )}
        </div>
        <div className="editor-actions row">
          <b>
            {t('Kijelölve')}: {chosen.length} · {money(sum(chosen))}
          </b>
          <div className="actions">
            <Button type="button" variant="ghost" onClick={close}>
              {t('Mégse')}
            </Button>
            <Button type="button" disabled={!selected.length} onClick={() => add(selected)}>
              <Check />
              {t('Hozzáadás a csomaghoz')}
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
