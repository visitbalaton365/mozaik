import { useState } from 'react'
import { ArrowLeft, Download, Trash2, MailMinus } from 'lucide-react'
import { Button } from '@/components/atoms/button'
import { Dialog } from '@/components/atoms/dialog'
import { PrivacyText } from '@/components/molecules/PrivacyNotice'
import { useDemo } from '@/demo/store'
import { download, guestData, ownOrders, revokeMarketing } from '@/demo/privacy'
import { useI18n } from '@/lib/language'

export function Privacy() {
  const { data, change, reset } = useDemo()
  const { t, clearPreferences } = useI18n()
  const [confirm, setConfirm] = useState(false)
  const granted = ownOrders(data.orders).some((o) => !!o.marketingAt)
  return (
    <div className="wrap page">
      <a href="#/" className="link">
        <ArrowLeft size={17} />
        {t('Vissza a csomagokhoz')}
      </a>
      <div>
        <span className="eyebrow">{t('Helyi demó')}</span>
        <h1>{t('Adatvédelem')}</h1>
      </div>
      <div className="split">
        <PrivacyText />
        <div className="panel stack">
          <h2>{t('Saját adataim')}</h2>
          <Button
            variant="outline"
            onClick={() =>
              download(JSON.stringify(guestData(data), null, 2), 'mozaik-guest.json', 'application/json')
            }
          >
            <Download />
            {t('Vendégadatok letöltése')}
          </Button>
          <p role="status">
            {t(
              granted
                ? 'Engedélyezted a marketingcélú megkeresést.'
                : 'Nincs aktív marketingengedélyed.',
            )}
          </p>
          {granted && (
            <Button variant="outline" onClick={() => change(revokeMarketing)}>
              <MailMinus />
              {t('Hozzájárulás visszavonása')}
            </Button>
          )}
          <Button variant="destructive" onClick={() => setConfirm(true)}>
            <Trash2 />
            {t('Helyi adatok törlése')}
          </Button>
        </div>
      </div>
      {confirm && (
        <Dialog title={t('Helyi adatok törlése')} onClose={() => setConfirm(false)}>
          <div className="stack">
            <p>
              {t(
                'Törlöd a megadott adatokat, foglalásokat és módosításokat ebből a fülből? A nyelv és a téma is alaphelyzetbe kerül. Az eredeti minták megmaradnak.',
              )}
            </p>
            <div className="actions">
              <Button variant="outline" onClick={() => setConfirm(false)}>
                {t('Mégse')}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  reset()
                  clearPreferences()
                  setConfirm(false)
                }}
              >
                {t('Törlés')}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
