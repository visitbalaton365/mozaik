import { useState } from 'react'
import { Info } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'
import type { Exposure } from '@/demo/ranking'
import type { Offer } from '@/demo/model'

export function UsageLabel({ usage, offer }: { usage: Exposure; offer: Offer }) {
  const { t } = useI18n()
  const count = usage.products.get(offer.product) ?? 0
  return (
    <small className="usage-label">
      {!count ? (
        <strong>{t('Még nem használt termék')}</strong>
      ) : (
        <>
          {!usage.offers.has(offer.id) && <strong>{t('Fel nem használt felajánlás')} · </strong>}
          {t('A termék aktív csomagjai')}: {count}
        </>
      )}
    </small>
  )
}

export function RankingInfo() {
  const { t } = useI18n()
  const [open, set] = useState(false)
  const title = t('Hogyan áll össze az ajánlott sorrend?')
  return (
    <>
      <button
        className="icon-btn ranking-info"
        type="button"
        aria-label={title}
        title={title}
        onClick={() => set(true)}
      >
        <Info size={19} />
      </button>
      {open && (
        <Dialog title={title} onClose={() => set(false)}>
          <div className="stack ranking-guide">
            <p>
              {t(
                'Azok a termékek kapnak több esélyt, amelyek kevesebb csomagban szerepelnek. Minél kisebb a csomag pontszáma, annál előrébb kerül.',
              )}
            </p>
            <div className="ranking-example">
              <b>{t('Példa két termékkel')}</b>
              <p>
                {t(
                  'A szoba egy, a vacsora két aktív csomagban szerepel. Az átlag 1,5. A két kedvezmény 20% és 10%, így az átlag 15%.',
                )}
              </p>
              <strong>{t('1,5 − 0,15 = 1,35 pont')}</strong>
            </div>
            <p>
              {t(
                'Minden terméknél az összes rendelhető csomagot számoljuk, a szűrőktől függetlenül. A szünetelő, lejárt vagy betelt csomagok kiesnek a számításból.',
              )}
            </p>
            <p>
              {t(
                'Az átlagos kedvezmény minden százalékpontja 0,01 pontot von le. Egy teljesen ingyenes csomag 1 pont előnyt kap. Döntetlennél a korábbi hétvége, majd a csomag azonosítója dönt.',
              )}
            </p>
            <Button onClick={() => set(false)}>{t('Értem')}</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
