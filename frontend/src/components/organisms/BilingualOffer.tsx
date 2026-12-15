import { useEffect, useRef, useState } from 'react'
import { Languages } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { translate, type Language } from '@/lib/messages'
import { normalTerms } from '@/demo/seed'
import { translateOffer, localCopy } from '@/demo/translate'
import type { Product } from '@/demo/model'
import { LanguageTabs } from '@/components/molecules/LanguageTabs'
import { Field } from '@/components/molecules/Fields'
import { Button } from '@/components/atoms/button'

interface Copy {
  title: string
  terms: string
}
type FieldName = keyof Copy
const incomplete = 'A fordítás nem teljes. Egészítsd ki kézzel a másik nyelvi változatot.'
const other = (lang: Language) => (lang === 'en' ? 'hu' : 'en')
function defaults(product: Product) {
  const en = localCopy(product.name, 'hu')
  return {
    hu: { title: product.name, terms: normalTerms },
    en: { title: en ?? '', terms: translate(normalTerms, 'en') },
  }
}
export function BilingualOffer({ product }: { product: Product }) {
  const { lang, t } = useI18n()
  const [tab, setTab] = useState(lang)
  const [copy, setCopy] = useState(() => defaults(product))
  const [status, setStatus] = useState('')
  const [confirm, setConfirm] = useState(false)
  const edited = useRef({ hu: new Set<FieldName>(), en: new Set<FieldName>() })
  const timers = useRef<Partial<Record<FieldName, number>>>({})
  const revision = useRef({ title: 0, terms: 0 })
  const target = other(tab)
  const manual = edited.current[target]
  const productId = useRef(product.id)

  function invalidate(key: FieldName) {
    window.clearTimeout(timers.current[key])
    return ++revision.current[key]
  }
  useEffect(
    () => () => {
      invalidate('title')
      invalidate('terms')
    },
    [],
  )
  useEffect(() => {
    const names = defaults(product)
    if (product.id !== productId.current) {
      productId.current = product.id
      invalidate('title')
      edited.current.hu.delete('title')
      edited.current.en.delete('title')
      setCopy((prev) => ({
        hu: { ...prev.hu, title: names.hu.title },
        en: { ...prev.en, title: names.en.title },
      }))
      setStatus('')
      setConfirm(false)
    }
    if (!names.en.title && !edited.current.en.has('title') && !edited.current.hu.has('title')) {
      const version = invalidate('title')
      void translateOffer('hu', product.name).then((result) => {
        if (revision.current.title === version && result && result.length <= 90)
          setCopy((prev) => ({ ...prev, en: { ...prev.en, title: result } }))
      })
    }
  }, [product.id, product.name])

  async function suggest(key: FieldName, value: string, force: boolean) {
    const version = invalidate(key)
    const result = await translateOffer(tab, value)
    if (revision.current[key] !== version) return false
    if (result === null || result.length > (key === 'title' ? 90 : 400)) {
      setStatus(incomplete)
      return false
    }
    if (force) manual.delete(key)
    setCopy((prev) => ({ ...prev, [target]: { ...prev[target], [key]: result } }))
    return true
  }
  function edit(key: FieldName, value: string) {
    const version = invalidate(key)
    edited.current[tab].add(key)
    setConfirm(false)
    const keep = manual.has(key)
    setCopy((prev) => ({
      ...prev,
      [tab]: { ...prev[tab], [key]: value },
      [target]: keep ? prev[target] : { ...prev[target], [key]: '' },
    }))
    if (keep) {
      setStatus('Kézi módosítás megőrizve. Újrafordításhoz használd a fordítás gombot.')
      return
    }
    setStatus('Fordítás folyamatban…')
    timers.current[key] = window.setTimeout(async () => {
      if (revision.current[key] !== version) return
      if (await suggest(key, value, false)) setStatus('Ellenőrizd a fordítást a másik nyelvi fülön.')
    }, 350)
  }
  async function request() {
    if (manual.size && !confirm) {
      setConfirm(true)
      return
    }
    setConfirm(false)
    setStatus('Fordítás folyamatban…')
    const result = await Promise.all(
      (['terms', 'title'] as const).map((key) => suggest(key, copy[tab][key], true)),
    )
    if (result.every(Boolean)) {
      setTab(target)
      setStatus('Fordítás ellenőrzése')
    }
  }
  const missing = !copy[target].title.trim() || !copy[target].terms.trim()
  return (
    <div className="offer-translation">
      <div className="row">
        <LanguageTabs
          lang={tab}
          onChange={(next) => {
            setConfirm(false)
            setTab(next)
            setStatus('')
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!copy[tab].title.trim() || !copy[tab].terms.trim()}
          onClick={request}
        >
          <Languages />
          {t(tab === 'hu' ? 'Fordítás angolra' : 'Fordítás magyarra')}
        </Button>
      </div>
      {confirm && (
        <div className="actions">
          <span>{t('A másik nyelv kézzel szerkesztett szövegét lecseréled?')}</span>
          <Button type="button" size="sm" onClick={request}>
            {t('Igen, lecserélem')}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setConfirm(false)}>
            {t('Mégse')}
          </Button>
        </div>
      )}
      <Field
        label={t('Ajánlat címe')}
        lang={tab}
        value={copy[tab].title}
        maxLength={90}
        required
        onChange={(e) => edit('title', e.target.value)}
      />
      <label className="field">
        {t('Feltételek')}
        <textarea
          lang={tab}
          maxLength={400}
          required
          value={copy[tab].terms}
          onChange={(e) => edit('terms', e.target.value)}
        />
      </label>
      <input type="hidden" name="title" value={copy.hu.title} />
      <input type="hidden" name="titleEn" value={copy.en.title} />
      <input type="hidden" name="terms" value={copy.hu.terms} />
      <input type="hidden" name="termsEn" value={copy.en.terms} />
      <small role="status" className={missing ? 'translation-warning' : 'muted'}>
        {t(
          status === 'Fordítás folyamatban…' || status === incomplete
            ? status
            : missing
              ? 'Mindkét nyelven töltsd ki a címet és a feltételeket!'
              : status || 'Automatikus fordítás helyben. Próbáld ki: „20% előleg szükséges.”',
        )}
      </small>
    </div>
  )
}
