import { useI18n, DisplayProvider } from '@/lib/language'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DemoStore, useDemo } from '@/demo/store'
import { Layout } from '@/components/templates/Layout'
import { Discover } from '@/pages/Discover'
import { Privacy } from '@/pages/Privacy'
import { DemoAccess } from '@/pages/Welcome'
import { Registration } from '@/pages/Registration'
import { Details } from '@/pages/Details'
import { Orders } from '@/components/organisms/Orders'
import { Admin } from '@/pages/Admin'
import { Provider } from '@/pages/Provider'
import './styles.css'
import './theme.css'
import './components/templates/admin.css'
import './components/templates/welcome.css'
import './components/templates/locations.css'

function Screen() {
  const { t: tr } = useI18n()

  const { path, data, role, providerId } = useDemo()
  if (role === 'admin') return <Admin />
  if (role === 'provider') return <Provider key={providerId} />
  if (path[0] === 'adatvedelem') return <Privacy />
  if (path[0] === 'partnereknek') return <Registration />
  if (path[0] === 'foglalasok')
    return (
      <div className="wrap page">
        <Orders />
      </div>
    )
  if (path[0] === 'csomag') {
    const trip = data.trips.find((t) => t.id === path[1] && t.status !== 'draft')
    return trip ? (
      <Details trip={trip} />
    ) : (
      <div className="wrap page">
        <h1>{tr('Ez az ajánlat nem elérhető.')}</h1>
        <a href="#/" className="link">
          {tr('Vissza a csomagokhoz')}
        </a>
      </div>
    )
  }
  return <Discover key={path[0] ?? 'home'} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DisplayProvider>
      <DemoAccess>
        <DemoStore>
          <Layout>
            <Screen />
          </Layout>
        </DemoStore>
      </DemoAccess>
    </DisplayProvider>
  </StrictMode>,
)
