import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import { translate, type Language } from './messages'
import { formatters } from './utils'

export const preferenceKey = 'mozaik:preferences'
type Theme = 'light' | 'dark'
interface Preferences {
  lang: Language
  theme: Theme
}
function initial(): Preferences {
  let saved: Partial<Preferences> = {}
  try {
    saved = JSON.parse(localStorage.getItem(preferenceKey) ?? '{}') ?? {}
  } catch {
    /* Use the browser default. */
  }
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
  return {
    lang: saved.lang === 'en' ? 'en' : 'hu',
    theme: saved.theme === 'dark' || saved.theme === 'light' ? saved.theme : dark ? 'dark' : 'light',
  }
}
export function locale(lang: Language) {
  return {
    lang,
    local: (hu: string, en?: string) => (lang === 'en' && en?.trim() ? en : translate(hu, lang)),
    t: (key: string) => translate(key, lang),
    ...formatters(lang),
  }
}
interface Controls {
  theme: Theme
  switchTheme: () => void
  switchLanguage: () => void
  clearPreferences: () => void
}
const Display = createContext<(ReturnType<typeof locale> & Controls) | null>(null)
export function useI18n() {
  const ctx = useContext(Display)
  if (!ctx) throw Error('Missing display preferences')
  return ctx
}
export function DisplayProvider({ children }: { children: ReactNode }) {
  const [{ lang, theme }, set] = useState(initial)
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute('content', theme === 'light' ? 'only light' : 'dark')
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0c172d' : '#263d8d')
  }, [lang, theme])
  function save(next: Preferences) {
    set(next)
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(next))
    } catch {
      /* Settings remain available in memory. */
    }
  }
  function clearPreferences() {
    try {
      localStorage.removeItem(preferenceKey)
    } catch {
      /* Storage is disabled. */
    }
    set({
      lang: 'hu',
      theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    })
  }
  return (
    <Display.Provider
      value={{
        ...locale(lang),
        theme,
        clearPreferences,
        switchTheme: () => save({ lang, theme: theme === 'dark' ? 'light' : 'dark' }),
        switchLanguage: () => save({ theme, lang: lang === 'hu' ? 'en' : 'hu' }),
      }}
    >
      {children}
    </Display.Provider>
  )
}
