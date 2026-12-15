import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const clean = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
export function formatters(lang: 'hu' | 'en') {
  const locale = lang === 'hu' ? 'hu-HU' : 'en-GB'
  const money = (value: number) =>
    new Intl.NumberFormat(locale).format(value) + (lang === 'hu' ? ' Ft' : ' HUF')
  const dateTime = (ts: number) =>
    new Date(ts).toLocaleString(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  const weekend = (date: string) => {
    const start = new Date(date + 'T12:00:00')
    const end = new Date(start)
    end.setDate(end.getDate() + 2)
    return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).formatRange(start, end)
  }

  return { money, weekend, dateTime }
}
