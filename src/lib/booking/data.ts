// Server only: reads the database. Imported by server components and server actions.
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

import {
  WEEKDAYS,
  toStudioDate,
  type Booked,
  type HoursSettings,
  type Weekday,
} from './availability'

export interface BookingService {
  id: number | string
  name: string
  group: string
  price: number
  durationMinutes: number
  description: string
  availableFrom: string | null
  availableUntil: string | null
}

export interface BookingContent {
  eyebrow: string
  heading: string
  subtext: string
  confirmationMessage: string
  depositPercent: number
  depositNote: string
}

// Used until "Appointments · Settings" is saved in the admin. Matches the
// defaults there.
const DEFAULT_HOURS: HoursSettings = {
  openDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  openingTime: '08:00',
  closingTime: '18:00',
  slotInterval: 30,
  bufferMinutes: 15,
  minNoticeHours: 12,
  maxDaysAhead: 60,
  closedDates: [],
}

const DEFAULT_CONTENT: BookingContent = {
  eyebrow: '2026 price list',
  heading: 'Book an appointment',
  subtext: 'Choose your look, pick a time that suits you, and we will see you soon.',
  confirmationMessage:
    "Your slot is held. Send us a WhatsApp message to pay the deposit and we'll confirm your booking.",
  depositPercent: 50,
  depositNote: 'A 50% deposit is required to secure your slot.',
}

export async function payloadClient(): Promise<Payload> {
  return getPayload({ config })
}

export async function loadSettings(payload: Payload): Promise<{
  hours: HoursSettings
  content: BookingContent
}> {
  const s = await payload.findGlobal({ slug: 'booking-settings', depth: 0 }).catch(() => null)
  if (!s?.updatedAt) return { hours: DEFAULT_HOURS, content: DEFAULT_CONTENT }

  const num = (v: unknown, fallback: number) => (typeof v === 'number' && v >= 0 ? v : fallback)
  return {
    hours: {
      openDays: ((s.openDays ?? []) as string[]).filter((d): d is Weekday =>
        (WEEKDAYS as readonly string[]).includes(d),
      ),
      openingTime: s.openingTime || DEFAULT_HOURS.openingTime,
      closingTime: s.closingTime || DEFAULT_HOURS.closingTime,
      slotInterval: Number(s.slotInterval) || DEFAULT_HOURS.slotInterval,
      bufferMinutes: num(s.bufferMinutes, DEFAULT_HOURS.bufferMinutes),
      minNoticeHours: num(s.minNoticeHours, DEFAULT_HOURS.minNoticeHours),
      maxDaysAhead: num(s.maxDaysAhead, DEFAULT_HOURS.maxDaysAhead) || DEFAULT_HOURS.maxDaysAhead,
      closedDates: (s.closedDates ?? [])
        .map((row) => (row?.date ? toStudioDate(String(row.date)) : ''))
        .filter(Boolean),
    },
    content: {
      eyebrow: s.eyebrow ?? '',
      heading: s.heading ?? '',
      subtext: s.subtext ?? '',
      confirmationMessage: s.confirmationMessage || DEFAULT_CONTENT.confirmationMessage,
      depositPercent: num(s.depositPercent, DEFAULT_CONTENT.depositPercent),
      depositNote: s.depositNote ?? '',
    },
  }
}

export async function loadServices(payload: Payload): Promise<BookingService[]> {
  const res = await payload
    .find({
      collection: 'services',
      where: { active: { equals: true } },
      sort: '_order',
      limit: 100,
      depth: 0,
      overrideAccess: false,
    })
    .catch(() => null)
  return (res?.docs ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    group: s.group,
    price: s.price,
    durationMinutes: s.durationMinutes,
    description: s.description ?? '',
    availableFrom: s.availableFrom || null,
    availableUntil: s.availableUntil || null,
  }))
}

/** Appointments that still hold their time on a day (anything not cancelled). */
export async function loadBooked(payload: Payload, date: string): Promise<Booked[]> {
  const res = await payload.find({
    collection: 'bookings',
    where: { and: [{ date: { equals: date } }, { status: { not_equals: 'cancelled' } }] },
    limit: 200,
    depth: 0,
    pagination: false,
    select: { time: true, durationMinutes: true },
  })
  return res.docs
    .filter((b) => b.time && b.durationMinutes)
    .map((b) => ({ time: b.time, durationMinutes: Number(b.durationMinutes) }))
}

export async function loadWhatsAppNumber(payload: Payload): Promise<string> {
  const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 }).catch(() => null)
  return (s?.whatsappNumber ?? '').replace(/\D/g, '')
}
