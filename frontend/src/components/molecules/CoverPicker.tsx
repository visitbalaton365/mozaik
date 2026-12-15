import { useRef, useState } from 'react'
import { Check, ImagePlus, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/atoms/button'
import { cover, covers } from '@/lib/covers'
import { readCover } from '@/lib/upload'
import { useI18n } from '@/lib/language'

interface Props {
  value: string
  uploaded?: string
  onChoose: (id: string, image?: string) => void
  busy: boolean
  setBusy: (next: boolean) => void
}
export function CoverPicker({ value, uploaded, onChoose, busy, setBusy }: Props) {
  const { t } = useI18n()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState(false)
  async function upload(file?: File) {
    if (!file) return
    setError(false)
    setBusy(true)
    try {
      const image = await readCover(file)
      onChoose('upload-' + crypto.randomUUID(), image)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="cover-picker">
      <div className="row">
        <h3>{t('Borítókép')}</h3>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
          {t('Kép feltöltése')}
        </Button>
        <input
          hidden
          ref={input}
          aria-label={t('Saját borítókép')}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            void upload(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      <img className="editor-cover" src={uploaded ?? cover(value)} alt={t('Borítókép előnézete')} />
      <div className="thumbnails">
        {Object.entries(covers).map(([id, item]) => (
          <button
            type="button"
            key={id}
            disabled={busy}
            aria-pressed={id === value}
            aria-label={t(item.title)}
            title={t(item.title)}
            onClick={() => {
              onChoose(id)
              setError(false)
            }}
          >
            <img src={item.src} alt="" />
            {id === value && <Check size={18} />}
          </button>
        ))}
      </div>
      <small className={error ? 'text-error' : 'muted'} role={error ? 'alert' : 'status'}>
        {t(
          error
            ? 'A kép nem tölthető be. Válassz érvényes JPG-, PNG- vagy WebP-képet, legfeljebb 8 MB méretben.'
            : 'JPG, PNG, WebP · legfeljebb 8 MB',
        )}
      </small>
    </div>
  )
}
