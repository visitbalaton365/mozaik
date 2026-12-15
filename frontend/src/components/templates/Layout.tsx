import { useI18n } from '@/lib/language'
import { Wave } from '@/components/atoms/Wave'
import type { ReactNode } from 'react'
import { Header, Brand } from '@/components/organisms/Header'
import { Install } from '@/components/molecules/Install'
export function Layout({ children }: { children: ReactNode }) {
  const { t: tr } = useI18n()

  return (
    <>
      <a
        className="sr-only focus:not-sr-only"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        {tr('Ugrás a tartalomra')}
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <Wave />
        <div className="wrap foot">
          <Brand />
          <a href="#/partnereknek">{tr('Szolgáltatói regisztráció')}</a>
          <a href="#/adatvedelem">{tr('Adatvédelem')}</a>
          <Install />
          <small>{tr('Demó · Nincs valódi foglalás')}</small>
        </div>
      </footer>
    </>
  )
}
