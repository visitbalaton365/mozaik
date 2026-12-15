import { useState } from 'react'
import { priceBreakdown, rateLabel, rates, type VatRate } from '@/demo/vat'
import { useI18n, locale } from '@/lib/language'
import type { Language } from '@/lib/messages'
import { Field, SelectField } from './Fields'

export function Price({ gross, rate, language }: { gross: number; rate: VatRate; language?: Language }) {
  const { lang } = useI18n()
  const { t, money } = locale(language ?? lang)
  const { net, tax } = priceBreakdown(gross, rate)
  return (
    <small className="price-breakdown">
      {t('Nettó')}: {money(net)} · {t('ÁFA')} ({rateLabel(rate)}): {money(tax)} · {t('Bruttó')}:{' '}
      {money(gross)}
    </small>
  )
}
export function VatSelect({ rate, onChange }: { rate: VatRate; onChange: (rate: VatRate) => void }) {
  const { t } = useI18n()
  return (
    <SelectField
      label={t('Áfakulcs')}
      name="vatRate"
      value={rate}
      onChange={(e) => {
        const value = rates.find((r) => String(r) === e.target.value)
        if (value !== undefined) onChange(value)
      }}
    >
      {rates.map((r) => (
        <option key={r} value={r}>
          {r === 'AAM' ? t('Alanyi adómentes (AAM)') : rateLabel(r)}
        </option>
      ))}
    </SelectField>
  )
}

export function PriceFields() {
  const { t, money } = useI18n()
  const [rate, setRate] = useState<VatRate>(27)
  const [amount, setAmount] = useState('')
  const [basis, setBasis] = useState<'net' | 'gross'>('gross')
  const n = Number(amount)
  const valid = Number.isSafeInteger(n) && n >= 1 && n <= 10000000
  const split = priceBreakdown(valid ? n : 0, rate, basis)
  function input(key: 'net' | 'gross') {
    return (
      <Field
        label={t(key === 'net' ? 'Nettó alapár (Ft)' : 'Bruttó alapár (Ft)')}
        type="number"
        step={1}
        required
        min={1}
        max={10000000}
        value={basis === key ? amount : valid ? split[key] : ''}
        onChange={(e) => {
          setBasis(key)
          setAmount(e.target.value)
        }}
      />
    )
  }
  return (
    <>
      <VatSelect rate={rate} onChange={setRate} />
      <div className="field-grid">
        {input('net')}
        {input('gross')}
      </div>
      <input type="hidden" name="price" value={split.gross} />
      <div className="price-review row" aria-live="polite">
        <span>
          {t('ÁFA')} ({rateLabel(rate)})
        </span>
        <strong>{valid ? money(split.tax) : '–'}</strong>
      </div>
    </>
  )
}
