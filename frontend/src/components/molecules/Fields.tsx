import type { ComponentProps, ReactNode } from 'react'
import { Input } from '@/components/atoms/input'
import { Info } from 'lucide-react'
export function Field({ label, ...props }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="field">
      {label}
      <Input {...props} />
    </label>
  )
}
export function SelectField({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & ComponentProps<'select'>) {
  return (
    <label className="field">
      {label}
      <select {...props}>{children}</select>
    </label>
  )
}
export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <div className={error ? 'notice error' : 'notice'} role={error ? 'alert' : 'status'}>
      <Info size={19} />
      <div>{children}</div>
    </div>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="panel text-center py-12 space-y-4">{children}</div>
}
