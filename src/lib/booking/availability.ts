// Scheduling rules for appointments. Pure functions with no database or
// framework imports, so the booking form (browser) and the server actions
// share exactly the same logic, and tests/int can check it directly.
//
// Dates are "YYYY-MM-DD" and times "HH:MM", always in the studio's own time
// zone (Gaborone, UTC+2, no daylight saving), so a slot means the same thing
// to the customer, the server and the admin.

export const TIME_ZONE = 'Africa/Gaborone'

export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
export type Weekday = (typeof WEEKDAYS)[number]

export interface HoursSettings {
  openDays: Weekday[]
  openingTime: string // "HH:MM"
  closingTime: string // "HH:MM"
  /** Minutes between possible start times. */
  slotInterval: number
  /** Minutes kept free before and after each appointment. */
  bufferMinutes: number
  /** How long before an appointment it must be booked. */
  minNoticeHours: number
  /** How far ahead appointments can be booked. */
  maxDaysAhead: number
  /** "YYYY-MM-DD" days the studio is closed. */
  closedDates: string[]
}

export interface ServiceTiming {
  durationMinutes: number
  /** If set, the service can only start in this window ("HH:MM"), even outside opening hours. */
  availableFrom?: string | null
  availableUntil?: string | null
}

/** An existing appointment on the same day. */
export interface Booked {
  time: string
  durationMinutes: number
}

export interface Now {
  date: string
  minutes: number
}

export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export function fromMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function toUTC(date: string): Date {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function isValidDate(date: string): boolean {
  if (!DATE_RE.test(date)) return false
  const d = toUTC(date)
  return d.toISOString().slice(0, 10) === date
}

export function addDays(date: string, days: number): string {
  const d = toUTC(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to).getTime() - toUTC(from).getTime()) / 86_400_000)
}

export function weekdayOf(date: string): Weekday {
  return WEEKDAYS[toUTC(date).getUTCDay()]
}

/** The current date and time in the studio's time zone. */
export function nowInStudio(at: Date = new Date()): Now {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

/** A stored date (ISO timestamp or "YYYY-MM-DD") as the studio's calendar day. */
export function toStudioDate(value: string): string {
  if (DATE_RE.test(value)) return value
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : nowInStudio(d).date
}

/** Whether customers can book anything on this day at all. */
export function isDayOpen(date: string, hours: HoursSettings, now: Now): boolean {
  if (!isValidDate(date)) return false
  const ahead = daysBetween(now.date, date)
  if (ahead < 0 || ahead > hours.maxDaysAhead) return false
  if (!hours.openDays.includes(weekdayOf(date))) return false
  return !hours.closedDates.includes(date)
}

/** Start times still free for a service on a day, earliest first. */
export function availableSlots(
  date: string,
  service: ServiceTiming,
  hours: HoursSettings,
  booked: Booked[],
  now: Now,
): string[] {
  if (!isDayOpen(date, hours, now)) return []
  const duration = service.durationMinutes
  if (!(duration > 0)) return []

  const hasWindow = Boolean(service.availableFrom && service.availableUntil)
  const first = toMinutes(hasWindow ? service.availableFrom! : hours.openingTime)
  const last = hasWindow
    ? toMinutes(service.availableUntil!)
    : toMinutes(hours.closingTime) - duration

  // Minutes from now until each start must be at least the notice period.
  const offset = daysBetween(now.date, date) * 1440
  const earliest = now.minutes + hours.minNoticeHours * 60
  const step = Math.max(5, hours.slotInterval)
  const buffer = Math.max(0, hours.bufferMinutes)

  const taken = booked.map((b) => {
    const start = toMinutes(b.time)
    return { start, end: start + b.durationMinutes }
  })

  const slots: string[] = []
  for (let t = first; t <= last; t += step) {
    if (offset + t < earliest) continue
    if (t + duration > 24 * 60) break
    const clash = taken.some((b) => t < b.end + buffer && t + duration + buffer > b.start)
    if (!clash) slots.push(fromMinutes(t))
  }
  return slots
}

export function formatPrice(price: number): string {
  return `P${Number.isInteger(price) ? price : price.toFixed(2)}`
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}

/** "Saturday, 12 December 2026" */
export function formatLongDate(date: string): string {
  return toUTC(date).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
