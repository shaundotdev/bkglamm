'use server'

import {
  availableSlots,
  formatLongDate,
  formatPrice,
  isValidDate,
  nowInStudio,
  TIME_RE,
} from './availability'
import { loadBooked, loadServices, loadSettings, loadWhatsAppNumber, payloadClient } from './data'

// Server actions behind the booking form. Every rule is checked again here,
// whatever the browser sent.

export async function getSlots(
  serviceId: string | number,
  date: string,
): Promise<{ slots: string[] } | { error: string }> {
  try {
    if (!isValidDate(date)) return { error: 'Choose a valid date.' }
    const payload = await payloadClient()
    const [{ hours }, services] = await Promise.all([loadSettings(payload), loadServices(payload)])
    const service = services.find((s) => String(s.id) === String(serviceId))
    if (!service) return { error: 'That service is no longer available.' }
    const booked = await loadBooked(payload, date)
    return { slots: availableSlots(date, service, hours, booked, nowInStudio()) }
  } catch (err) {
    console.error('[booking] getSlots failed', err)
    return { error: 'Could not load times. Please try again.' }
  }
}

export interface BookingInput {
  serviceId: string | number
  date: string
  time: string
  name: string
  phone: string
  email?: string
  notes?: string
  /** Hidden field: people never fill it in, spam bots often do. */
  website?: string
}

export interface BookingConfirmation {
  reference: string
  serviceName: string
  price: number
  date: string
  time: string
  dateLabel: string
  deposit: number
  whatsappUrl: string | null
}

export type BookingResult =
  | { ok: true; booking: BookingConfirmation }
  | { ok: false; error: string; field?: 'time' | 'name' | 'phone' | 'email' | 'service' }

const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)

export async function createBooking(input: BookingInput): Promise<BookingResult> {
  const name = clean(input.name, 80)
  const phone = clean(input.phone, 30)
  const email = clean(input.email, 120)
  const notes = clean(input.notes, 1000)
  const date = clean(input.date, 10)
  const time = clean(input.time, 5)

  if (input.website) return { ok: false, error: 'Something went wrong. Please try again.' }
  if (name.length < 2) return { ok: false, error: 'Please enter your name.', field: 'name' }
  if (!/^\+?[\d\s()-]{7,20}$/.test(phone) || phone.replace(/\D/g, '').length < 7)
    return { ok: false, error: 'Please enter a valid phone number.', field: 'phone' }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { ok: false, error: 'Please check your email address.', field: 'email' }
  if (!isValidDate(date) || !TIME_RE.test(time))
    return { ok: false, error: 'Please choose a date and time.', field: 'time' }

  try {
    const payload = await payloadClient()
    const [{ hours, content }, services, whatsapp] = await Promise.all([
      loadSettings(payload),
      loadServices(payload),
      loadWhatsAppNumber(payload),
    ])
    const service = services.find((s) => String(s.id) === String(input.serviceId))
    if (!service) return { ok: false, error: 'That service is no longer available.', field: 'service' }

    const taken = 'Sorry, that time was just taken. Please choose another.'
    const free = availableSlots(date, service, hours, await loadBooked(payload, date), nowInStudio())
    if (!free.includes(time)) return { ok: false, error: taken, field: 'time' }

    const created = await payload.create({
      collection: 'bookings',
      data: {
        service: service.id as number,
        serviceName: service.name,
        price: service.price,
        durationMinutes: service.durationMinutes,
        date,
        time,
        customerName: name,
        phone,
        email: email || undefined,
        notes: notes || undefined,
        status: 'pending',
      },
      depth: 0,
    })

    // Two people can submit the same time at the same moment. Re-check against
    // the bookings made before this one; if the time no longer fits, the
    // earlier booking keeps it.
    const others = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          { date: { equals: date } },
          { status: { not_equals: 'cancelled' } },
          { id: { less_than: created.id } },
        ],
      },
      limit: 200,
      depth: 0,
      pagination: false,
      select: { time: true, durationMinutes: true },
    })
    const stillFree = availableSlots(
      date,
      service,
      hours,
      others.docs.map((b) => ({ time: b.time, durationMinutes: Number(b.durationMinutes) })),
      nowInStudio(),
    )
    if (!stillFree.includes(time)) {
      await payload.delete({ collection: 'bookings', id: created.id })
      return { ok: false, error: taken, field: 'time' }
    }

    const deposit = Math.round((service.price * content.depositPercent) / 100)
    const dateLabel = formatLongDate(date)
    const message = [
      `Hi bkglamm! I've just booked ${service.name} (${formatPrice(service.price)}) on ${dateLabel} at ${time}.`,
      `Reference: ${created.reference}. Name: ${name}.`,
      deposit > 0 ? `I'd like to pay the ${formatPrice(deposit)} deposit to secure my slot.` : '',
    ]
      .filter(Boolean)
      .join(' ')

    return {
      ok: true,
      booking: {
        reference: String(created.reference),
        serviceName: service.name,
        price: service.price,
        date,
        time,
        dateLabel,
        deposit,
        whatsappUrl: whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` : null,
      },
    }
  } catch (err) {
    console.error('[booking] createBooking failed', err)
    return { ok: false, error: 'Could not save your booking. Please try again.' }
  }
}
