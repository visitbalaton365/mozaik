import { useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { Button } from '@/components/atoms/button'

export interface Column<T> {
  id: string
  title: string
  sortBy: (item: T) => string | number
  cell: (item: T) => ReactNode
  align?: 'right'
}

export function SearchBox({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (s: string) => void
  label: string
}) {
  const { t } = useI18n()
  return (
    <label className="search-box">
      <Search size={18} />
      <input
        aria-label={t(label)}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t(label)}
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label={t('Keresés törlése')}>
          <X size={17} />
        </button>
      )}
    </label>
  )
}

export function DataTable<T extends { id: string }>({
  items,
  columns,
  initialSort,
  open,
  caption,
  filterKey,
  action,
  detailLabel,
  manual = false,
}: {
  items: T[]
  columns: Column<T>[]
  initialSort: { key: string; desc: boolean }
  open: (item: T) => void
  caption: string
  filterKey: string
  action?: (items: T[]) => ReactNode
  detailLabel: (item: T) => string
  manual?: boolean
}) {
  const { lang, t } = useI18n()
  const [sort, setSort] = useState(initialSort)
  const [size, resize] = useState(10)
  const [paging, setPage] = useState({ key: filterKey, index: 0 })
  const compare = new Intl.Collator(lang, { numeric: true, sensitivity: 'base' }).compare
  const by = columns.find((c) => c.id === sort.key)!.sortBy
  const sorted = manual
    ? items
    : items.slice().sort((a, b) => {
        const x = by(a),
          y = by(b)
        const result =
          typeof x === 'number' && typeof y === 'number' ? x - y : compare(String(x), String(y))
        return (sort.desc ? -result : result) || compare(a.id, b.id)
      })
  const pages = Math.max(1, Math.ceil(sorted.length / size))
  const page = filterKey === paging.key ? Math.min(paging.index, pages - 1) : 0
  const start = page * size
  const visible = sorted.slice(start, start + size)
  function go(index: number) {
    setPage({ index, key: filterKey })
  }
  function toggle(key: string) {
    setSort({ key, desc: sort.key === key && !sort.desc })
    go(0)
  }
  return (
    <div className="data-view">
      <div className="table-bar">
        <p role="status">
          {t('Találatok')}: <b>{sorted.length}</b>
        </p>
        {action?.(sorted)}
      </div>
      <div className="data-frame">
        <div className="table-scroll" role="region" aria-label={t(caption)} tabIndex={0}>
          <table aria-label={t(caption)}>
            <thead>
              <tr>
                {columns.map((column) => {
                  const active = !manual && sort.key === column.id
                  const Icon = active ? (sort.desc ? ArrowDown : ArrowUp) : ArrowUpDown
                  return (
                    <th
                      scope="col"
                      key={column.id}
                      className={column.align}
                      aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : 'none'}
                    >
                      {manual ? (
                        t(column.title)
                      ) : (
                        <button type="button" onClick={() => toggle(column.id)}>
                          {t(column.title)} <Icon size={15} />
                        </button>
                      )}
                    </th>
                  )
                })}
                <th scope="col">
                  <span className="sr-only">{t('Részletek')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id} onClick={() => open(item)}>
                  {columns.map((column) => (
                    <td key={column.id} className={column.align}>
                      {column.cell(item)}
                    </td>
                  ))}
                  <td className="row-control">
                    <button
                      type="button"
                      aria-label={detailLabel(item)}
                      className="icon-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        open(item)
                      }}
                    >
                      <ChevronRight size={19} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!visible.length && <p className="no-results">{t('Nincs találat a megadott szűrőkkel.')}</p>}
        <div className="table-pager">
          <label>
            {t('Sorok oldalanként')}
            <select
              value={size}
              onChange={(e) => {
                resize(Number(e.target.value))
                go(0)
              }}
            >
              {[5, 10, 25, 50].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <div>
            <span>
              {sorted.length ? start + 1 : 0}–{start + visible.length} / {sorted.length}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!page}
              aria-label={t('Előző oldal')}
              onClick={() => go(page - 1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page + 1 >= pages}
              aria-label={t('Következő oldal')}
              onClick={() => go(page + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
