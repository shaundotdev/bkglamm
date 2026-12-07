import { describe, expect, it } from 'vitest'

import {
  availableSlots,
  isDayOpen,
  nowInStudio,
  toStudioDate,
  type HoursSettings,
} from '@/lib/booking/availability'

const hours: HoursSettings = {
  openDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  openingTime: '08:00',
  closingTime: '12:00',
  slotInterval: 60,
  bufferMinutes: 0,
  minNoticeHours: 0,
  maxDaysAhead: 30,
  closedDates: ['2026-12-25'],
}

// Monday 7 December 2026, 06:00 in Gaborone.
const now = { date: '2026-12-07', minutes: 6 * 60 }
const glam = { durationMinutes: 60 }

describe('isDayOpen', () => {
  it('follows open weekdays, closed dates and the booking window', () => {
    expect(isDayOpen('2026-12-08', hours, now)).toBe(true) // Tuesday
    expect(isDayOpen('2026-12-13', hours, now)).toBe(false) // Sunday
    expect(isDayOpen('2026-12-25', hours, now)).toBe(false) // closed date
    expect(isDayOpen('2026-12-06', hours, now)).toBe(false) // yesterday
    expect(isDayOpen('2027-01-07', hours, now)).toBe(false) // beyond 30 days
    expect(isDayOpen('2026-02-30', hours, now)).toBe(false) // not a date
  })
})

describe('availableSlots', () => {
  it('lists every start that fits before closing', () => {
    expect(availableSlots('2026-12-08', glam, hours, [], now)).toEqual([
      '08:00',
      '09:00',
      '10:00',
      '11:00',
    ])
    expect(availableSlots('2026-12-08', { durationMinutes: 150 }, hours, [], now)).toEqual([
      '08:00',
      '09:00',
    ])
  })

  it('skips times that overlap an existing appointment', () => {
    const booked = [{ time: '09:00', durationMinutes: 90 }] // 09:00-10:30
    expect(availableSlots('2026-12-08', glam, hours, booked, now)).toEqual(['08:00', '11:00'])
  })

  it('keeps the buffer free around appointments', () => {
    const booked = [{ time: '10:00', durationMinutes: 60 }]
    const withBuffer = { ...hours, slotInterval: 30, bufferMinutes: 30 }
    expect(availableSlots('2026-12-08', glam, withBuffer, booked, now)).toEqual(['08:00', '08:30'])
  })

  it('needs the notice period from now', () => {
    const today = { date: '2026-12-08', minutes: 8 * 60 + 30 }
    expect(availableSlots('2026-12-08', glam, { ...hours, minNoticeHours: 2 }, [], today)).toEqual([
      '11:00',
    ])
  })

  it('uses a service window instead of opening hours', () => {
    const gradGlam = { durationMinutes: 60, availableFrom: '04:00', availableUntil: '06:00' }
    expect(availableSlots('2026-12-08', gradGlam, hours, [], now)).toEqual([
      '04:00',
      '05:00',
      '06:00',
    ])
  })

  it('offers nothing on a closed day', () => {
    expect(availableSlots('2026-12-13', glam, hours, [], now)).toEqual([])
  })
})

describe('time zone helpers', () => {
  it('reads the clock in Gaborone (UTC+2)', () => {
    expect(nowInStudio(new Date('2026-12-07T22:30:00Z'))).toEqual({
      date: '2026-12-08',
      minutes: 30,
    })
  })

  it('turns a stored timestamp into the studio day', () => {
    expect(toStudioDate('2026-12-24T22:00:00.000Z')).toBe('2026-12-25')
    expect(toStudioDate('2026-12-25')).toBe('2026-12-25')
  })
})
