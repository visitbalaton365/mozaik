import { MapPin } from 'lucide-react'
import { directions, formatAddress } from '@/demo/locations'
import type { ServiceAddress } from '@/demo/model'
import { useI18n, locale } from '@/lib/language'
import type { Language } from '@/lib/messages'

export function DirectionsLink({
  address,
  name,
  language,
}: {
  address: ServiceAddress
  name: string
  language?: Language
}) {
  const { lang } = useI18n()
  const { t } = locale(language ?? lang)
  const url = directions(address)
  if (!url) return null
  return (
    <a
      className="directions-link"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('Navigáció') + ': ' + name + ' · ' + formatAddress(address)}
      title={t('Útvonaltervezés a Google Térképen')}
    >
      <MapPin size={16} aria-hidden />
      {t('Navigáció')}
    </a>
  )
}
