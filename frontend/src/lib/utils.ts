import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const money = (value: number) =>
  new Intl.NumberFormat('hu-HU', { minimumIntegerDigits: 1 }).format(value) + ' Ft'
export const clean = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
export const dateTime = (ts: number) =>
  new Date(ts).toLocaleString('hu-HU', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
export const weekend = (date: string) => {
  const start = new Date(date + 'T12:00:00')
  const end = new Date(start)
  end.setDate(end.getDate() + 2)
  return new Intl.DateTimeFormat('hu-HU', { month: 'short', day: 'numeric' }).formatRange(start, end)
}
