import { useState } from 'react'
import { DropdownMenu as Menu } from 'radix-ui'
import {
  BriefcaseBusiness,
  ChevronDown,
  Check,
  UserRound,
  ShieldCheck,
  Heart,
  Menu as MenuIcon,
  RotateCcw,
  CalendarDays,
  Compass,
  Building2,
  Store,
} from 'lucide-react'
import { useDemo } from '@/demo/store'
import { byId } from '@/demo/model'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'

export function Brand() {
  return (
    <a className="brand" href="#/" aria-label="Mozaik kezdőlap">
      <img src="/icons/mozaik.svg" width="43" height="43" alt="" />
      <span>
        Mozaik<small>VisitBalaton365</small>
      </span>
    </a>
  )
}

export function Header() {
  const { data, role, path, providerId, go, reset } = useDemo()
  const [confirm, setConfirm] = useState(false)
  const [phoneMenu, setPhoneMenu] = useState(false)
  const provider = byId(data.providers, providerId)
  const scopes = [
    { role: 'guest', label: 'Vendég', link: '', icon: UserRound },
    {
      role: 'provider',
      label: 'Szolgáltató',
      link: 'szolgaltato/' + provider.id,
      icon: BriefcaseBusiness,
    },
    { role: 'admin', label: 'Admin', link: 'admin', icon: ShieldCheck },
  ]
  const active = scopes.find((s) => s.role === role)!
  const guestNav = [
    ['', 'Élménycsomagok', Compass],
    ['kedvencek', 'Kedvencek', Heart],
    ['foglalasok', 'Foglalásaim', CalendarDays],
  ] as const
  const providerLink = 'szolgaltato/' + providerId
  const links =
    role === 'guest'
      ? guestNav
      : role === 'provider'
        ? ([
            [providerLink, 'Áttekintés', Compass],
            [providerLink + '/ajanlatok', 'Felajánlások', Store],
            [providerLink + '/rendelesek', 'Rendelések', CalendarDays],
            [providerLink + '/adatok', 'Adatlap', Building2],
          ] as const)
        : ([
            ['admin', 'Csomagok', Compass],
            ['admin/rendelesek', 'Rendelések', CalendarDays],
            ['admin/partnerek', 'Partnerek', Building2],
          ] as const)
  const current = path.join('/')
  const nav = links.map(([href, title, Icon]) => (
    <a
      key={href}
      onClick={() => setPhoneMenu(false)}
      href={'#/' + href}
      aria-current={current === href || (!href && path[0] === 'csomag') ? 'page' : undefined}
    >
      <Icon size={18} />
      {title}
    </a>
  ))
  const partners = (
    <a href="#/partnereknek" className="partner-link" onClick={() => setPhoneMenu(false)}>
      <Store size={18} />
      Szolgáltatóknak
    </a>
  )
  return (
    <header className="top">
      <div className="wrap top-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Főmenü">
          {nav}
        </nav>
        <div className="top-tools">
          {role === 'guest' && <div className="partner-nav">{partners}</div>}
          <Menu.Root>
            <Menu.Trigger className="profile" aria-label={'Profilváltás: ' + active.label}>
              <span className="avatar">MA</span>
              <span className="profile-text">
                <strong>Minta Anna</strong>
                <small>{active.label}</small>
              </span>
              <ChevronDown size={16} />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="end" sideOffset={12} collisionPadding={12} className="profile-menu">
                <Menu.Label className="eyebrow px-3 py-2">Demóprofil váltása</Menu.Label>
                {scopes.map((s) => (
                  <Menu.Item className="menu-item" key={s.role} onSelect={() => go(s.link)}>
                    <s.icon size={18} />
                    {s.label}
                    {role === s.role && <Check size={18} className="ml-auto" />}
                  </Menu.Item>
                ))}
                <Menu.Separator className="my-2 border-t border-input" />
                <Menu.Item className="menu-item" onSelect={() => go('partnereknek')}>
                  <Building2 size={18} />
                  Szolgáltatói regisztráció
                </Menu.Item>
                <Menu.Item className="menu-item" onSelect={() => setConfirm(true)}>
                  <RotateCcw size={18} />
                  Demó alaphelyzetbe
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
          <button className="nav-toggle icon-btn" aria-label="Menü" onClick={() => setPhoneMenu(true)}>
            <MenuIcon />
          </button>
        </div>
      </div>
      {phoneMenu && (
        <Dialog title="Menü" onClose={() => setPhoneMenu(false)}>
          <nav className="mobile-nav">
            {nav}
            {partners}
          </nav>
        </Dialog>
      )}
      {confirm && (
        <Dialog title="Demó visszaállítása" onClose={() => setConfirm(false)}>
          <p>Az ebben a böngészőfülben létrehozott foglalások, felajánlások és módosítások törlődnek.</p>
          <div className="actions mt-6">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Mégse
            </Button>
            <Button
              onClick={() => {
                reset()
                setConfirm(false)
              }}
            >
              Visszaállítás
            </Button>
          </div>
        </Dialog>
      )}
    </header>
  )
}
