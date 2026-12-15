import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import { seed } from './seed'
import { expire } from './actions'
import { type Demo, type Role } from './model'

const dataKey = 'mozaik:v1'
function restore() {
  try {
    const raw = sessionStorage.getItem(dataKey)
    if (raw) {
      const data: Demo = JSON.parse(raw)
      if (data.offers.some((o) => o.deadline > Date.now())) {
        expire(data, Date.now())
        return data
      }
    }
  } catch {
    /* Private browsing may disable storage. */
  }
  return seed()
}

interface AppContext {
  data: Demo
  change: (update: (draft: Demo) => void) => void
  path: string[]
  go: (route: string) => void
  role: Role
  providerId: string
  now: number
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
    expire(next, Date.now())
    update(next)
    persist(next)
  }
  function reset() {
    persist(seed())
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
    <DemoContext.Provider value={{ data, change, path, go, role, providerId, now, reset }}>
      {children}
    </DemoContext.Provider>
  )
}
