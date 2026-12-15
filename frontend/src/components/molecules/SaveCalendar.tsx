import { useState } from 'react'
import { CalendarPlus, Download, ExternalLink } from 'lucide-react'
import { type Order } from '@/demo/model'
import { calendarEvent, googleCalendar, iCalendar } from '@/demo/calendar'
import { download } from '@/demo/privacy'
import { useI18n } from '@/lib/language'
import { Dialog } from '@/components/atoms/dialog'
import { Button } from '@/components/atoms/button'

export function SaveCalendar({ order }: { order: Order }) {
  const { lang, t, weekend, local } = useI18n()
  const [open, setOpen] = useState(false)
  const event = open ? calendarEvent(order, lang) : undefined
  if (order.status !== 'confirmed') return null
  return (
    <>
      <Button variant="outline" className="calendar-button" onClick={() => setOpen(true)}>
        <CalendarPlus />
        {t('Naptárba mentés')}
      </Button>
      {event && (
        <Dialog title={t('Naptárba mentés')} onClose={() => setOpen(false)}>
          <div className="stack calendar-choices">
            <div>
              <h3>{local(order.trip.title, order.trip.titleEn)}</h3>
              <span>
                {weekend(order.lines[0].offer.start)} · {event.location}
              </span>
            </div>
            <p>
              {t(
                'A teljes hétvége egy eseményként kerül a naptáradba. A leírásban megtalálod a programok időpontját, címét és a navigációs linkeket.',
              )}
            </p>
            <Button asChild>
              <a href={googleCalendar(event)} target="_blank" rel="noopener noreferrer">
                {t('Google Naptár')}
                <ExternalLink />
              </a>
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                download(iCalendar(event), 'Mozaik-' + order.id + '.ics', 'text/calendar;charset=utf-8')
              }
            >
              <Download />
              {t('Naptárfájl letöltése (.ics)')}
            </Button>
            <small>
              {t('A fájlt az Apple Naptárban, az Outlookban és más naptárakban is megnyithatod.')}
            </small>
          </div>
        </Dialog>
      )}
    </>
  )
}
