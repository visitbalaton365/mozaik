import { useI18n } from '@/lib/language'
import { Dialog as Primitive } from 'radix-ui'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
export function Dialog({
  title,
  children,
  onClose,
  wide = false,
  cover,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  wide?: boolean
  cover?: string
}) {
  const { t: tr } = useI18n()

  return (
    <Primitive.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-40 bg-[#122752]/55 backdrop-blur-xs" />
        <Primitive.Content
          aria-describedby={undefined}
          className={cn(
            'modal fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-background shadow-2xl outline-none',
            wide ? 'max-w-3xl' : 'max-w-lg',
          )}
        >
          {cover && <img className="modal-cover" src={cover} alt="" />}
          <div className="p-6 sm:p-8">
            <Primitive.Title className="pr-8 text-2xl font-bold text-primary">{title}</Primitive.Title>
            <div className="mt-4">{children}</div>
          </div>
          <Primitive.Close
            className="icon-btn absolute top-3 right-3 bg-background shadow-sm"
            aria-label={tr('Bezárás')}
          >
            <X size={20} />
          </Primitive.Close>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
