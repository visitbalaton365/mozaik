import { Moon, Sun } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { Flag } from '@/components/atoms/Flag'
export function DisplayControls() {
  const { t: tr, lang, theme, switchLanguage, switchTheme } = useI18n()
  return (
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
  )
}
