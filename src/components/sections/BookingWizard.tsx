'use client'

import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent } from 'react'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Clock, MessageCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  addDays,
  formatDuration,
  formatLongDate,
  formatPrice,
  isDayOpen,
  nowInStudio,
  type HoursSettings,
} from '@/lib/booking/availability'
import { createBooking, getSlots, type BookingConfirmation } from '@/lib/booking/actions'

interface Service {
  id: string
  name: string
  group: string
  price: number
  durationMinutes: number
  description: string
  availableFrom: string | null
  availableUntil: string | null
}

interface Props {
  services: Service[]
  hours: HoursSettings
  depositPercent: number
  depositNote: string
  confirmationMessage: string
}

type Step = 1 | 2 | 3

const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: 'Service' },
  { n: 2, label: 'Date & time' },
  { n: 3, label: 'Your details' },
]

export default function BookingWizard({
  services,
  hours,
  depositPercent,
  depositNote,
  confirmationMessage,
}: Props) {
  const [step, setStep] = useState<Step>(1)
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [done, setDone] = useState<BookingConfirmation | null>(null)
  // Shown above the times when the chosen one was taken in the meantime.
  const [notice, setNotice] = useState('')

  // Bring the top of the form back into view when the step changes, if it
  // scrolled away (long service list, phones).
  const topRef = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const el = topRef.current
    if (el && el.getBoundingClientRect().top < 80)
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step, done])

  const service = services.find((s) => s.id === serviceId) ?? null
  const deposit = service ? Math.round((service.price * depositPercent) / 100) : 0

  // Services grouped under their headings, in admin order.
  const groups = useMemo(() => {
    const map = new Map<string, Service[]>()
    for (const s of services) map.set(s.group, [...(map.get(s.group) ?? []), s])
    return [...map.entries()]
  }, [services])

  const chooseService = (id: string) => {
    if (id !== serviceId) {
      setServiceId(id)
      setTime(null)
    }
    setStep(2)
  }

  const reset = () => {
    setDone(null)
    setServiceId(null)
    setDate(null)
    setTime(null)
    setStep(1)
  }

  if (done) {
    return (
      <Card topRef={topRef}>
        <Confirmation
          booking={done}
          depositNote={depositNote}
          message={confirmationMessage}
          onAgain={reset}
        />
      </Card>
    )
  }

  return (
    <Card topRef={topRef}>
      <Stepper
        step={step}
        canGo={(n) => n === 1 || (n === 2 && !!service) || (n === 3 && !!time)}
        onGo={setStep}
      />

      <div className="mt-6">
        <div className="min-w-0">
          {step === 1 && (
            <div className="space-y-5">
              {groups.map(([group, items]) => (
                <div key={group} className="space-y-2">
                  <h3
                    className="font-body text-[0.65rem] font-semibold tracking-[0.16em] uppercase px-1"
                    style={{ color: 'var(--gold-muted)' }}
                  >
                    {group}
                  </h3>
                  <div className="rounded-2xl border border-border divide-y divide-border overflow-hidden">
                    {items.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => chooseService(s.id)}
                        className={cn(
                          'w-full text-left px-4 py-2.5 flex items-center gap-4 transition-colors',
                          s.id === serviceId ? 'bg-gold-subtle' : 'bg-bg hover:bg-surface',
                        )}
                      >
                        <span className="flex-1 min-w-0">
                          <span className="block font-body text-sm text-text">{s.name}</span>
                          {s.description && (
                            <span className="block font-body text-[0.7rem] leading-snug mt-0.5 text-text-muted">
                              {s.description}
                            </span>
                          )}
                          <span className="mt-0.5 flex items-center gap-1.5 font-body text-[0.7rem] text-text-faint">
                            <Clock size={12} aria-hidden />
                            {formatDuration(s.durationMinutes)}
                            {s.availableFrom && s.availableUntil && (
                              <>
                                {' '}
                                · starts {s.availableFrom}–{s.availableUntil}
                              </>
                            )}
                          </span>
                        </span>
                        <span className="font-display text-lg text-gold shrink-0">
                          {formatPrice(s.price)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 2 && service && (
            <DateTimeStep
              service={service}
              hours={hours}
              date={date}
              time={time}
              notice={notice}
              onDate={(d) => {
                setDate(d)
                setTime(null)
                setNotice('')
              }}
              onTime={(t) => {
                setTime(t)
                setNotice('')
              }}
              onBack={() => setStep(1)}
              onNext={() => setStep(3)}
            />
          )}

          {step === 3 && service && date && time && (
            <DetailsStep
              serviceId={service.id}
              date={date}
              time={time}
              depositNote={depositNote}
              onBack={() => setStep(2)}
              onTaken={(message) => {
                setNotice(message)
                setTime(null)
                setStep(2)
              }}
              onDone={setDone}
            />
          )}
        </div>
      </div>

      {service && <Summary service={service} date={date} time={time} deposit={deposit} />}
    </Card>
  )
}

function Card({
  children,
  topRef,
}: {
  children: React.ReactNode
  topRef: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <div
      ref={topRef}
      className="scroll-mt-28 mx-auto w-full max-w-xl rounded-[28px] p-5 sm:p-7"
      style={{
        background: 'var(--bg)',
        // A visible edge, then layered shadows: a faint gold halo ring, a
        // tight contact shadow, and a wide soft lift below the card.
        border: '1px solid var(--border-light)',
        boxShadow: [
          '0 0 0 6px color-mix(in srgb, var(--gold-bright) 10%, transparent)',
          '0 2px 4px rgba(58,38,24,0.08)',
          '0 14px 30px -10px rgba(58,38,24,0.22)',
          '0 44px 90px -30px rgba(58,38,24,0.40)',
        ].join(', '),
      }}
    >
      {children}
    </div>
  )
}

function Stepper({
  step,
  canGo,
  onGo,
}: {
  step: Step
  canGo: (n: Step) => boolean
  onGo: (n: Step) => void
}) {
  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-3">
      {STEPS.map(({ n, label }, i) => {
        const active = n === step
        const complete = n < step
        return (
          <li key={n} className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              disabled={!canGo(n) || active}
              onClick={() => onGo(n)}
              className="flex items-center gap-2 min-w-0 disabled:cursor-default"
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={cn(
                  'w-6 h-6 shrink-0 rounded-full flex items-center justify-center font-body text-xs font-semibold transition-colors',
                  active && 'bg-brown text-on-brown',
                  complete && 'bg-gold-subtle text-gold',
                  !active && !complete && 'border border-border-light text-text-faint',
                )}
              >
                {complete ? <Check size={12} /> : n}
              </span>
              <span
                className={cn(
                  'font-body text-xs truncate',
                  active ? 'text-text' : 'text-text-muted',
                  !active && 'hidden sm:inline',
                )}
              >
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && <span className="w-5 sm:w-8 h-px bg-border-light shrink-0" />}
          </li>
        )
      })}
    </ol>
  )
}

// Slim strip along the bottom of the card: what's chosen so far and the price.
function Summary({
  service,
  date,
  time,
  deposit,
}: {
  service: Service
  date: string | null
  time: string | null
  deposit: number
}) {
  const when = [date ? formatShortDate(date) : null, time].filter(Boolean).join(' · ')
  return (
    <div
      className="mt-6 -mx-5 sm:-mx-7 -mb-5 sm:-mb-7 px-5 sm:px-7 py-4 rounded-b-[28px] flex items-center justify-between gap-4"
      style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}
      aria-label="Your booking"
    >
      <div className="min-w-0">
        <p className="font-body text-sm text-text truncate">{service.name}</p>
        <p className="font-body text-xs text-text-muted truncate">
          {when || formatDuration(service.durationMinutes)}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-display text-xl text-gold leading-none">{formatPrice(service.price)}</p>
        {deposit > 0 && (
          <p className="font-body text-[0.7rem] text-text-faint mt-1">
            {formatPrice(deposit)} deposit
          </p>
        )}
      </div>
    </div>
  )
}

/** "Tue 8 Dec" */
function formatShortDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-text-muted">{label}</dt>
      <dd className={cn('text-right', strong ? 'text-gold font-medium' : 'text-text')}>{value}</dd>
    </div>
  )
}

function DateTimeStep({
  service,
  hours,
  date,
  time,
  notice,
  onDate,
  onTime,
  onBack,
  onNext,
}: {
  service: Service
  hours: HoursSettings
  date: string | null
  time: string | null
  notice: string
  onDate: (d: string) => void
  onTime: (t: string) => void
  onBack: () => void
  onNext: () => void
}) {
  // The answer for the last day asked about. Times shown only belong to the
  // day and service on screen; anything else means they're still loading.
  const key = date ? `${service.id}|${date}` : ''
  const [result, setResult] = useState<{ key: string; slots?: string[]; error?: string }>({
    key: '',
  })
  const [, startLoading] = useTransition()

  useEffect(() => {
    if (!date) return
    startLoading(async () => {
      const res = await getSlots(service.id, date)
      setResult('error' in res ? { key, error: res.error } : { key, slots: res.slots })
    })
  }, [service.id, date, key])

  const current = result.key === key ? result : null
  const loading = Boolean(date) && !current
  const slots = current?.slots ?? null
  const error = current?.error ?? ''

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-[1fr_11rem] gap-6">
        <Calendar hours={hours} selected={date} onSelect={onDate} />

        <div className="space-y-2.5 sm:border-l sm:border-border sm:pl-5">
          <p className="font-body text-xs text-text-muted">
            {date ? formatShortDate(date) : 'Pick a day to see the times.'}
          </p>
          {date && loading && <p className="font-body text-sm text-text-muted">Checking times…</p>}
          {notice && <p className="font-body text-sm text-error">{notice}</p>}
          {error && <p className="font-body text-sm text-error">{error}</p>}
          {date && !loading && slots && slots.length === 0 && (
            <p className="font-body text-sm text-text-muted">
              No times left on this day for {service.name}. Please try another day.
            </p>
          )}
          {slots && slots.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-2 gap-1.5 sm:max-h-[17rem] sm:overflow-y-auto sm:pr-1">
              {slots.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onTime(t)}
                  className={cn(
                    'rounded-lg py-2 font-body text-sm border transition-colors',
                    t === time
                      ? 'bg-brown border-brown text-on-brown'
                      : 'border-border bg-bg text-text hover:border-gold',
                  )}
                  aria-pressed={t === time}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <StepNav onBack={onBack} backLabel="Change service">
        <button
          type="button"
          onClick={onNext}
          disabled={!time}
          className="rounded-full px-6 py-2.5 font-body text-[0.7rem] tracking-[0.1em] uppercase font-medium bg-brown hover:bg-brown-dark text-on-brown transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </StepNav>
    </div>
  )
}

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function Calendar({
  hours,
  selected,
  onSelect,
}: {
  hours: HoursSettings
  selected: string | null
  onSelect: (d: string) => void
}) {
  // Only rendered after the customer picks a service, so this runs in the browser.
  const now = useMemo(() => nowInStudio(), [])
  const firstMonth = now.date.slice(0, 7)
  const lastMonth = addDays(now.date, hours.maxDaysAhead).slice(0, 7)
  const [month, setMonth] = useState((selected ?? now.date).slice(0, 7))

  const days = useMemo(() => {
    const first = `${month}-01`
    const [y, m] = month.split('-').map(Number)
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate()
    const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7 // Monday first
    return [
      ...Array.from({ length: lead }, () => null),
      ...Array.from({ length: count }, (_, i) => addDays(first, i)),
    ]
  }, [month])

  const shift = (by: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(Date.UTC(y, m - 1 + by, 1))
    setMonth(d.toISOString().slice(0, 7))
  }
  const monthLabel = new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={month <= firstMonth}
          className="p-2 rounded-full text-text-muted hover:text-text disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft size={18} />
        </button>
        <p className="font-display text-base text-text">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shift(1)}
          disabled={month >= lastMonth}
          className="p-2 rounded-full text-text-muted hover:text-text disabled:opacity-30"
          aria-label="Next month"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEK.map((d) => (
          <span key={d} className="font-body text-[0.7rem] text-text-faint py-1">
            {d}
          </span>
        ))}
        {days.map((d, i) => {
          if (!d) return <span key={`pad-${i}`} />
          const open = isDayOpen(d, hours, now)
          const isSelected = d === selected
          return (
            <button
              key={d}
              type="button"
              disabled={!open}
              onClick={() => onSelect(d)}
              className={cn(
                'h-9 w-9 mx-auto rounded-full font-body text-[0.8rem] transition-colors',
                isSelected && 'bg-brown text-on-brown',
                !isSelected && open && 'text-text hover:bg-gold-subtle',
                !open && 'text-text-faint/50 cursor-not-allowed',
                d === now.date && !isSelected && 'ring-1 ring-gold/50',
              )}
              aria-pressed={isSelected}
              aria-label={formatLongDate(d)}
            >
              {Number(d.slice(8))}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DetailsStep({
  serviceId,
  date,
  time,
  depositNote,
  onBack,
  onTaken,
  onDone,
}: {
  serviceId: string
  date: string
  time: string
  depositNote: string
  onBack: () => void
  onTaken: (message: string) => void
  onDone: (b: BookingConfirmation) => void
}) {
  const [error, setError] = useState<{ message: string; field?: string } | null>(null)
  const [saving, startSaving] = useTransition()

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setError(null)
    startSaving(async () => {
      const res = await createBooking({
        serviceId,
        date,
        time,
        name: String(f.get('name') ?? ''),
        phone: String(f.get('phone') ?? ''),
        email: String(f.get('email') ?? ''),
        notes: String(f.get('notes') ?? ''),
        website: String(f.get('website') ?? ''),
      })
      if (res.ok) onDone(res.booking)
      else if (res.field === 'time') onTaken(res.error)
      else setError({ message: res.error, field: res.field })
    })
  }

  const input =
    'w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 font-body text-sm text-text placeholder:text-text-faint focus:outline-none focus:border-gold'

  return (
    <form onSubmit={submit} className="space-y-3.5" noValidate>
      <div className="grid sm:grid-cols-2 gap-3.5">
        <Field label="Full name" error={error?.field === 'name' ? error.message : ''}>
          <input name="name" required autoComplete="name" className={input} />
        </Field>
        <Field label="Phone / WhatsApp" error={error?.field === 'phone' ? error.message : ''}>
          <input
            name="phone"
            required
            type="tel"
            autoComplete="tel"
            placeholder="7xxxxxxx"
            className={input}
          />
        </Field>
      </div>
      <Field label="Email (optional)" error={error?.field === 'email' ? error.message : ''}>
        <input name="email" type="email" autoComplete="email" className={input} />
      </Field>
      <Field label="Anything we should know? (optional)">
        <textarea
          name="notes"
          rows={2}
          placeholder="e.g. the look you're going for, skin concerns, the event"
          className={cn(input, 'resize-y')}
        />
      </Field>
      {/* Spam trap: hidden from people, often filled in by bots. */}
      <div className="hidden" aria-hidden>
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {depositNote && (
        <p
          className="rounded-lg px-3.5 py-2.5 font-body text-xs text-text"
          style={{ background: 'var(--gold-subtle)' }}
        >
          {depositNote}
        </p>
      )}
      {error && !error.field && <p className="font-body text-sm text-error">{error.message}</p>}

      <StepNav onBack={onBack} backLabel="Change time">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full px-6 py-2.5 font-body text-[0.7rem] tracking-[0.1em] uppercase font-medium bg-brown hover:bg-brown-dark text-on-brown transition-colors disabled:opacity-50"
        >
          {saving ? 'Booking…' : 'Book appointment'}
        </button>
      </StepNav>
    </form>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <label className="block space-y-1.5">
      <span className="font-body text-xs text-text-muted">{label}</span>
      {children}
      {error && <span className="block font-body text-xs text-error">{error}</span>}
    </label>
  )
}

function StepNav({
  onBack,
  backLabel,
  children,
}: {
  onBack: () => void
  backLabel: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 font-body text-sm text-text-muted hover:text-text transition-colors"
      >
        <ArrowLeft size={14} /> {backLabel}
      </button>
      {children}
    </div>
  )
}

function Confirmation({
  booking,
  depositNote,
  message,
  onAgain,
}: {
  booking: BookingConfirmation
  depositNote: string
  message: string
  onAgain: () => void
}) {
  return (
    <div className="text-center space-y-5 py-2" role="status">
      <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center bg-gold-subtle text-gold">
        <Check size={26} />
      </div>
      <div className="space-y-2">
        <h3 className="font-display text-2xl text-text">You&rsquo;re booked in</h3>
        <p className="font-body text-sm text-text-muted">{message}</p>
      </div>
      <dl
        className="rounded-2xl px-4 py-3.5 text-left space-y-1.5 font-body text-sm"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <Row label="Reference" value={booking.reference} strong />
        <Row label="Service" value={booking.serviceName} />
        <Row label="Date" value={booking.dateLabel} />
        <Row label="Time" value={booking.time} />
        <Row label="Price" value={formatPrice(booking.price)} />
        {booking.deposit > 0 && <Row label="Deposit to pay" value={formatPrice(booking.deposit)} />}
      </dl>
      {depositNote && <p className="font-body text-xs text-text-muted">{depositNote}</p>}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        {booking.whatsappUrl && (
          <a
            href={booking.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-body text-[0.7rem] tracking-[0.1em] uppercase font-medium bg-[#25D366] hover:bg-[#20bc5a] text-white transition-colors"
          >
            <MessageCircle size={16} /> Pay deposit on WhatsApp
          </a>
        )}
        <button type="button" onClick={onAgain} className="btn-gold-outline">
          Book another
        </button>
      </div>
    </div>
  )
}
