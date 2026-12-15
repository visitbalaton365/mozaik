import { createContext, useContext } from 'react'

const accessKey = 'mozaik:demo-open'
export const LockDemo = createContext<() => void>(() => {})
export const useLockDemo = () => useContext(LockDemo)

// A convenience gate for a public, offline-capable preview, not production authentication.
export function isOpen() {
  try {
    return sessionStorage.getItem(accessKey) === '1'
  } catch {
    return false
  }
}
export function rememberAccess(open: boolean) {
  try {
    if (open) sessionStorage.setItem(accessKey, '1')
    else sessionStorage.removeItem(accessKey)
  } catch {
    /* The React state still works when storage is disabled. */
  }
}
