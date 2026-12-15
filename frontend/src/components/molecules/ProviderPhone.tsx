import { Phone } from 'lucide-react'
import { useId } from 'react'
import { useI18n } from '@/lib/language'
import { Input } from '@/components/atoms/input'
import type { Provider } from '@/demo/model'

export function ProviderPhone({ value, update }: { value: string; update: (n: string) => void }) {
  const { t } = useI18n()
  const hint = useId()
  const label = t('Kapcsolattartó telefonszáma')
  return (
    <label className="field">
      {label}
      <span className="phone-input">
        <span>+36</span>
        <Input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required
          pattern="[1-9][0-9]{7,8}"
          title={t('Az előtag után 8 vagy 9 számjegyet adj meg.')}
          aria-label={label}
          aria-describedby={hint}
          placeholder="20 555 0119"
          value={value}
          onChange={(e) => {
            const raw = e.target.value.replace(/[\s().-]/g, '')
            update(raw.replace(/^(?:\+36|0036|06|36(?=\d{8,9}$))/, ''))
          }}
        />
      </span>
      <span className="muted" id={hint}>
        {t('Az előtag után 8 vagy 9 számjegyet adj meg.')}
      </span>
    </label>
  )
}

export function PhoneLink({ provider }: { provider: Provider }) {
  const { t } = useI18n()
  const { name, phone } = provider
  if (!phone || !/^\+36[1-9]\d{7,8}$/.test(phone)) return null
  const display = phone.replace(/^(\+36)(\d{1,2})(\d{3})(\d{4})$/, '$1 $2 $3 $4')
  return (
    <a
      className="phone-link"
      href={'tel:' + phone}
      aria-label={t('Hívás') + ': ' + name + ' ' + display}
    >
      <Phone size={15} aria-hidden />
      {display}
    </a>
  )
}
