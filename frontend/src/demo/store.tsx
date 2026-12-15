import { createContext, useContext, useState, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { demoWithOrders } from './examples'
import { restoreAddresses } from './locations'
import { ranking } from './ranking'
import { expire } from './actions'
import { type Demo, type Role } from './model'

const dataKey = 'mozaik:v2'
function restore() {
  try {
    sessionStorage.removeItem('mozaik:v1')
    const raw = sessionStorage.getItem(dataKey)
    if (raw) {
      const data: Demo = JSON.parse(raw)
      if (data.offers.some((o) => o.deadline > Date.now())) {
        data.providers.forEach(restoreAddresses)
        data.applications.forEach(restoreAddresses)
        for (const order of data.orders) for (const line of order.lines) restoreAddresses(line.provider)
        expire(data, Date.now())
        return data
      }
    }
  } catch {
    /* Private browsing may disable storage. */
  }
  return demoWithOrders()
}

interface AppContext {
  data: Demo
  change: (update: (draft: Demo) => void) => void
  path: string[]
  go: (route: string) => void
  role: Role
  providerId: string
  now: number
  catalogue: ReturnType<typeof ranking>
  reset: () => void
}
const DemoContext = createContext<AppContext | null>(null)
export function useDemo() {
  const ctx = useContext(DemoContext)
  if (!ctx) throw Error('Missing demo context')
  return ctx
}

export function DemoStore({ children }: { children: ReactNode }) {
  const [data, setData] = useState(restore)
  const current = useRef(data)
  const [now, setNow] = useState(Date.now)
  const catalogue = useMemo(() => ranking(data, now), [data, now])
  const [hash, setHash] = useState(location.hash)
  const path = hash.slice(1).split('/').filter(Boolean)
  const role: Role = path[0] === 'admin' ? 'admin' : path[0] === 'szolgaltato' ? 'provider' : 'guest'
  const providerId = data.providers.find((p) => p.id === path[1])?.id ?? data.providers[0].id
  function go(route: string) {
    location.hash = '/' + route
  }
  function persist(next: Demo) {
    current.current = next
    setData(next)
    try {
      sessionStorage.setItem(dataKey, JSON.stringify(next))
    } catch {
      /* In-memory fallback. */
    }
  }
  function change(update: (draft: Demo) => void) {
    const next = structuredClone(current.current)
    const time = Date.now()
    expire(next, time)
    update(next)
    setNow(time)
    persist(next)
  }
  function reset() {
    const next = demoWithOrders()
    current.current = next
    setData(next)
    try {
      sessionStorage.removeItem(dataKey)
      sessionStorage.removeItem('mozaik:v1')
    } catch {
      /* In-memory state was cleared. */
    }
    go('')
  }
  useEffect(() => {
    function sync() {
      setHash(location.hash)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', sync)
    const refresh = () => {
      const time = Date.now()
      setNow(time)
      if (current.current.orders.some((o) => o.status === 'waiting' && o.deadline <= time))
        change(() => {})
    }
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('focus', refresh)
      clearInterval(timer)
    }
  }, [])
  return (
    <DemoContext.Provider value={{ data, change, path, go, role, providerId, now, catalogue, reset }}>
      {children}
    </DemoContext.Provider>
  )
}
