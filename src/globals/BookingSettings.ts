import type { GlobalConfig } from 'payload'
import { revalidateGlobal } from '@/hooks/revalidate'
import { TIME_RE, WEEKDAYS } from '@/lib/booking/availability'

const time = (v: unknown) => TIME_RE.test(String(v ?? '')) || 'Use 24-hour time, e.g. 08:00'

const DAY_LABELS: Record<(typeof WEEKDAYS)[number], string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

// Opening hours and rules for the appointment booking section. Tabs are
// unnamed, so they only arrange the form.
const BookingSettings: GlobalConfig = {
  slug: 'booking-settings',
  label: 'Appointments · Settings',
  admin: {
    group: false, // listed by src/admin/SiteNav
    description:
      'When customers can book, and the text of the booking section. Times are Gaborone time.',
    preview: () => '/book',
  },
  hooks: {
    afterChange: [revalidateGlobal('/', '/book')],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hours',
          fields: [
            {
              name: 'openDays',
              type: 'select',
              hasMany: true,
              label: 'Open days',
              required: true,
              defaultValue: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
              options: (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((value) => ({
                value,
                label: DAY_LABELS[value],
              })),
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'openingTime',
                  type: 'text',
                  label: 'Opening time',
                  required: true,
                  defaultValue: '08:00',
                  validate: time,
                  admin: { width: '50%' },
                },
                {
                  name: 'closingTime',
                  type: 'text',
                  label: 'Closing time',
                  required: true,
                  defaultValue: '18:00',
                  validate: time,
                  admin: {
                    width: '50%',
                    description: 'Appointments must finish by this time.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'slotInterval',
                  type: 'select',
                  label: 'Start times every',
                  required: true,
                  defaultValue: '30',
                  options: [
                    { label: '15 minutes', value: '15' },
                    { label: '30 minutes', value: '30' },
                    { label: '1 hour', value: '60' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'bufferMinutes',
                  type: 'number',
                  label: 'Break between appointments (minutes)',
                  min: 0,
                  defaultValue: 15,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'minNoticeHours',
                  type: 'number',
                  label: 'Minimum notice (hours)',
                  min: 0,
                  defaultValue: 12,
                  admin: { width: '50%', description: 'How long in advance a booking must be made.' },
                },
                {
                  name: 'maxDaysAhead',
                  type: 'number',
                  label: 'Book up to (days ahead)',
                  min: 1,
                  defaultValue: 60,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'closedDates',
              type: 'array',
              label: 'Closed days',
              labels: { singular: 'Closed day', plural: 'Closed days' },
              admin: {
                description: 'Holidays or days off. Nothing can be booked on these days.',
                initCollapsed: true,
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'date',
                      type: 'date',
                      label: 'Date',
                      required: true,
                      admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } },
                    },
                    {
                      name: 'reason',
                      type: 'text',
                      label: 'Note (only shown here)',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Deposit',
          fields: [
            {
              name: 'depositPercent',
              type: 'number',
              label: 'Deposit (%)',
              min: 0,
              max: 100,
              defaultValue: 50,
              admin: { description: 'Set to 0 if no deposit is needed.' },
            },
            {
              name: 'depositNote',
              type: 'textarea',
              label: 'Deposit note',
              defaultValue: 'A 50% deposit is required to secure your slot.',
              admin: { rows: 2, description: 'Shown before booking and on the confirmation.' },
            },
          ],
        },
        {
          label: 'Section text',
          fields: [
            {
              name: 'eyebrow',
              type: 'text',
              label: 'Eyebrow',
              defaultValue: '2026 price list',
            },
            {
              name: 'heading',
              type: 'text',
              label: 'Heading',
              defaultValue: 'Book an appointment',
            },
            {
              name: 'subtext',
              type: 'textarea',
              label: 'Subtext',
              defaultValue: 'Choose your look, pick a time that suits you, and we will see you soon.',
              admin: { rows: 2 },
            },
            {
              name: 'confirmationMessage',
              type: 'textarea',
              label: 'Confirmation message',
              defaultValue:
                "Your slot is held. Send us a WhatsApp message to pay the deposit and we'll confirm your booking.",
              admin: { rows: 2, description: 'Shown after a customer books.' },
            },
          ],
        },
      ],
    },
  ],
}

export default BookingSettings
