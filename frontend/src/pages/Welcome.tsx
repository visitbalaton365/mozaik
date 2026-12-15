import { useState, type ReactNode } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { isOpen, LockDemo, rememberAccess } from '@/lib/demoAccess'
import { useI18n } from '@/lib/language'
import { Wave } from '@/components/atoms/Wave'
import { Input } from '@/components/atoms/input'
import { Button } from '@/components/atoms/button'
import { DisplayControls } from '@/components/molecules/DisplayControls'
import { Brand } from '@/components/organisms/Header'

export function DemoAccess({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(isOpen)
  function lock() {
    rememberAccess(false)
    setOpen(false)
    location.hash = '/'
    window.scrollTo(0, 0)
  }
  if (!open)
    return (
      <Welcome
        enter={() => {
          rememberAccess(true)
          setOpen(true)
        }}
      />
    )
  return <LockDemo.Provider value={lock}>{children}</LockDemo.Provider>
}

function Welcome({ enter }: { enter: () => void }) {
  const { t } = useI18n()
  const [visible, toggle] = useState(false)
  const [error, setError] = useState(false)
  return (
    <main className="welcome">
      <div className="welcome-bar">
        <Brand staticLogo />
        <DisplayControls />
      </div>
      <div className="welcome-lake">
        <p>
          {t('Balatoni élmények,')}
          <br />
          {t('egy csomagban.')}
        </p>
        <Wave />
      </div>
      <form
        className="welcome-form"
        onSubmit={(e) => {
          e.preventDefault()
          const field = e.currentTarget.elements.namedItem('password') as HTMLInputElement
          if (field.value === 'demo') return enter()
          setError(true)
          field.focus()
          field.select()
        }}
      >
        <span className="preview-tag">
          <LockKeyhole size={15} aria-hidden />
          {t('Zártkörű bemutató')}
        </span>
        <h1>{t('Belépés a demóba')}</h1>
        <p>{t('A Mozaik kipróbálásához add meg a bemutató jelszavát.')}</p>
        <label htmlFor="demo-password">{t('Jelszó')}</label>
        <div className="welcome-input">
          <Input
            id="demo-password"
            name="password"
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            type={visible ? 'text' : 'password'}
            required
            aria-invalid={error}
            aria-describedby={error ? 'access-error' : undefined}
            onChange={() => setError(false)}
          />
          <button
            type="button"
            className="icon-btn"
            onClick={() => toggle(!visible)}
            aria-label={t(visible ? 'Jelszó elrejtése' : 'Jelszó megjelenítése')}
          >
            {visible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {error && (
          <span id="access-error" role="alert">
            {t('Hibás jelszó. Próbáld újra!')}
          </span>
        )}
        <Button type="submit" size="lg">
          {t('Belépés')}
          <ArrowRight />
        </Button>
      </form>
      <small className="welcome-note">{t('Demó · Nincs valódi foglalás')}</small>
    </main>
  )
}
