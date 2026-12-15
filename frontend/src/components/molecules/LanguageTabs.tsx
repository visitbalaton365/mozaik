import { Tabs } from 'radix-ui'
import { Flag } from '@/components/atoms/Flag'
import type { Language } from '@/lib/messages'

export function LanguageTabs({
  lang,
  onChange,
}: {
  lang: Language
  onChange: (next: Language) => void
}) {
  return (
    <Tabs.Root value={lang} onValueChange={(value) => onChange(value === 'en' ? 'en' : 'hu')}>
      <Tabs.List className="language-tabs" aria-label="Magyar / English">
        {(['hu', 'en'] as const).map((code) => (
          <Tabs.Trigger key={code} value={code} lang={code} className="lang-button">
            <Flag lang={code} />
            {code === 'hu' ? 'Magyar' : 'English'}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs.Root>
  )
}
