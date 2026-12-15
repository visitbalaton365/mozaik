import type { ReactNode } from 'react'
import { Header, Brand } from '@/components/organisms/Header'
import { Install } from '@/components/molecules/Install'
export function Layout({ children }: { children: ReactNode }) {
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
        Ugrás a tartalomra
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <div className="wrap foot">
          <Brand />
          <a href="#/partnereknek">Szolgáltatói regisztráció</a>
          <Install />
          <small>Demó · Nincs valódi foglalás</small>
        </div>
      </footer>
    </>
  )
}
