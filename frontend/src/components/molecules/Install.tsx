import { useI18n } from '@/lib/language'
import { useEffect, useState } from 'react'
import { Download, Share } from 'lucide-react'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'

interface InstallPrompt extends Event {
  prompt: () => Promise<{ outcome: string }>
}
let pending: InstallPrompt | undefined
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  pending = e as InstallPrompt
})
export function Install() {
  const { t: tr } = useI18n()

  const [help, setHelp] = useState(false)
  const [installed, setInstalled] = useState(window.matchMedia('(display-mode: standalone)').matches)
  useEffect(() => {
    const done = () => setInstalled(true)
    window.addEventListener('appinstalled', done)
    return () => window.removeEventListener('appinstalled', done)
  }, [])
  async function start() {
    if (!pending) return setHelp(true)
    const event = pending
    pending = undefined
    try {
      await event.prompt()
    } catch {
      setHelp(true)
    }
  }
  if (installed || location.protocol === 'file:') return null
  return (
    <>
      <button className="flex items-center gap-2 font-semibold" onClick={start}>
        <Download size={18} />
        {tr('Alkalmazás telepítése')}
      </button>
      {help && (
        <Dialog title={tr('Mozaik telepítése')} onClose={() => setHelp(false)}>
          <div className="stack">
            <p>
              <b>{tr('iPhone és iPad:')}</b> {tr('a Safariban koppints a')}{' '}
              <Share size={16} className="inline" />{' '}
              {tr('Megosztás ikonra, majd válaszd a „Főképernyőhöz adás” lehetőséget.')}
            </p>
            <p>
              <b>{tr('Android és asztali gép:')}</b>{' '}
              {tr(
                'a böngésző menüjében keresd az „Alkalmazás telepítése” vagy a „Hozzáadás a kezdőképernyőhöz” pontot.',
              )}
            </p>
            <p>
              {tr(
                'Ha egyik sem látható, nyisd meg a Mozaikot egy támogatott böngészőben, biztonságos kapcsolaton.',
              )}
            </p>
            <Button onClick={() => setHelp(false)}>{tr('Rendben')}</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
