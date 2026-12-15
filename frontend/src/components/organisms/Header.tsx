import { useI18n } from '@/lib/language'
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
  Moon,
  Sun,
  Shield,
  UserPlus,
  PackageCheck,
} from 'lucide-react'
import { useDemo } from '@/demo/store'
import { hasNew, reviewPages } from '@/demo/admin'
import { byId } from '@/demo/model'
import { Dialog } from '@/components/atoms/dialog'
import { Flag } from '@/components/atoms/Flag'
import { Button } from '@/components/atoms/button'

export function Brand() {
  const { t: tr } = useI18n()

  return (
    <a className="brand" href="#/" aria-label={tr('Mozaik kezdőlap')}>
      <img src="/icons/mozaik.svg" width="65" height="48" alt="" />
      <span>
        <strong>Mozaik</strong>
        <small>VisitBalaton365</small>
      </span>
    </a>
  )
}

export function Header() {
  const { t: tr, lang, theme, switchLanguage, switchTheme } = useI18n()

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
  const unread = new Set(
    role === 'admin'
      ? reviewPages.filter((page) => hasNew(data, page)).map((page) => 'admin/' + page)
      : [],
  )
  const guestNav = [
    ['', 'Élménycsomagok', Compass],
    ['kedvencek', 'Kedvencek', Heart],
    ['foglalasok', 'Foglalásaim', CalendarDays],
  ] as const
  const providerLink = 'szolgaltato/' + providerId + (path[2] === 'segitseg' ? '/segitseg' : '')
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
            ['admin/jelentkezesek', 'Jelentkezések', UserPlus],
            ['admin/termekek', 'Termékellenőrzések', PackageCheck],
            ['admin/szolgaltatok', 'Szolgáltatók', Building2],
          ] as const)
  const current = path.join('/')
  const nav = links.map(([href, title, Icon]) => (
    <a
      key={href}
      aria-description={unread.has(href) ? tr('Új bejegyzés') : undefined}
      onClick={() => setPhoneMenu(false)}
      href={'#/' + href}
      aria-current={current === href || (!href && path[0] === 'csomag') ? 'page' : undefined}
    >
      <Icon size={18} />
      {tr(title)}
      {unread.has(href) && (
        <span className="new-indicator" title={tr('Új bejegyzés')} aria-hidden="true" />
      )}
    </a>
  ))
  const partners = (
    <a href="#/partnereknek" className="partner-link" onClick={() => setPhoneMenu(false)}>
      <Store size={18} />
      {tr('Szolgáltatóknak')}
    </a>
  )
  return (
    <header className={role === 'admin' ? 'top admin-top' : 'top'}>
      <div className="wrap top-inner">
        <Brand />
        <nav className="desktop-nav" aria-label={tr('Főmenü')}>
          {nav}
        </nav>
        <div className="top-tools">
          {role === 'guest' && <div className="partner-nav">{partners}</div>}
          <div className="preferences">
            <button
              className="lang-button"
              lang={lang === 'hu' ? 'en' : 'hu'}
              aria-label={lang === 'hu' ? 'Switch to English' : 'Váltás magyarra'}
              title={lang === 'hu' ? 'English' : 'Magyar'}
              onClick={switchLanguage}
            >
              <Flag lang={lang === 'hu' ? 'en' : 'hu'} />
              <span>{lang === 'hu' ? 'EN' : 'HU'}</span>
            </button>
            <button
              className="theme-button"
              onClick={switchTheme}
              title={theme === 'dark' ? tr('Világos mód') : tr('Sötét mód')}
              aria-label={theme === 'dark' ? tr('Világos mód') : tr('Sötét mód')}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={19} />}
            </button>
          </div>
          <Menu.Root>
            <Menu.Trigger className="profile" aria-label={tr('Profilváltás:') + ' ' + tr(active.label)}>
              <span className="avatar">{tr('MA')}</span>
              <span className="profile-text">
                <strong>Minta Anna</strong>
                <small>{tr(active.label)}</small>
              </span>
              <ChevronDown size={16} />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Content align="end" sideOffset={12} collisionPadding={12} className="profile-menu">
                <Menu.Label className="eyebrow px-3 py-2">{tr('Demóprofil váltása')}</Menu.Label>
                {scopes.map((s) => (
                  <Menu.Item className="menu-item" key={s.role} onSelect={() => go(s.link)}>
                    <s.icon size={18} />
                    {tr(s.label)}
                    {role === s.role && <Check size={18} className="ml-auto" />}
                  </Menu.Item>
                ))}
                <Menu.Separator className="my-2 border-t border-input" />
                <Menu.Item className="menu-item" onSelect={() => go('partnereknek')}>
                  <Building2 size={18} />
                  {tr('Szolgáltatói regisztráció')}
                </Menu.Item>
                <Menu.Item className="menu-item" onSelect={() => go('adatvedelem')}>
                  <Shield size={18} />
                  {tr('Adatvédelem')}
                </Menu.Item>
                <Menu.Item className="menu-item" onSelect={() => setConfirm(true)}>
                  <RotateCcw size={18} />
                  {tr('Demó alaphelyzetbe')}
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu.Root>
          <button
            className="nav-toggle icon-btn"
            aria-label={tr('Menü')}
            onClick={() => setPhoneMenu(true)}
          >
            <MenuIcon />
            {unread.size > 0 && <span className="new-indicator" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {phoneMenu && (
        <Dialog title={tr('Menü')} onClose={() => setPhoneMenu(false)}>
          <nav className="mobile-nav">
            {nav}
            {role === 'guest' && partners}
          </nav>
        </Dialog>
      )}
      {confirm && (
        <Dialog title={tr('Demó visszaállítása')} onClose={() => setConfirm(false)}>
          <p>
            {tr(
              'Az ebben a böngészőfülben létrehozott foglalások, felajánlások és módosítások törlődnek.',
            )}
          </p>
          <div className="actions mt-6">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              {tr('Mégse')}
            </Button>
            <Button
              onClick={() => {
                reset()
                setConfirm(false)
              }}
            >
              {tr('Visszaállítás')}
            </Button>
          </div>
        </Dialog>
      )}
    </header>
  )
}
