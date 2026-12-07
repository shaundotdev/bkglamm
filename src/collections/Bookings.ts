import type { CollectionConfig } from 'payload'
import { DATE_RE, TIME_RE, fromMinutes, toMinutes } from '@/lib/booking/availability'

// Appointments made through the booking section. Customers never read or
// change these directly: the site creates them through a server action that
// checks the time is still free (src/lib/booking/actions.ts). Only signed-in
// admins can see them, as they hold customers' contact details.
export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: { singular: 'Booking', plural: 'Bookings' },
  defaultSort: '-date',
  admin: {
    group: false, // listed by src/admin/SiteNav
    useAsTitle: 'title',
    defaultColumns: ['date', 'time', 'customerName', 'serviceName', 'status', 'depositPaid'],
    listSearchableFields: ['customerName', 'phone', 'reference', 'serviceName'],
    description:
      'Appointments booked on the site. New ones arrive as Pending: confirm them once the deposit is in. Cancelled bookings free their time slot again.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        // Keep the name, price and length of the service as booked, so later
        // price-list changes don't rewrite past appointments.
        const serviceId = data.service ?? originalDoc?.service
        const serviceChanged = data.service && data.service !== originalDoc?.service
        if (serviceId && (serviceChanged || !data.serviceName)) {
          const id = typeof serviceId === 'object' ? serviceId.id : serviceId
          const service = await req.payload
            .findByID({ collection: 'services', id, depth: 0, req })
            .catch(() => null)
          if (service) {
            data.serviceName = service.name
            data.price = service.price
            data.durationMinutes = service.durationMinutes
          }
        }
        if (!data.reference && !originalDoc?.reference) {
          data.reference = newReference()
        }
        const date = data.date ?? originalDoc?.date
        const time = data.time ?? originalDoc?.time
        const minutes = data.durationMinutes ?? originalDoc?.durationMinutes
        if (time && minutes) data.endTime = fromMinutes(toMinutes(time) + Number(minutes))
        const name = data.customerName ?? originalDoc?.customerName
        const serviceName = data.serviceName ?? originalDoc?.serviceName
        data.title = [date, time, name, serviceName].filter(Boolean).join(' · ')
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', admin: { hidden: true } },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending (awaiting deposit)', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'depositPaid',
      type: 'checkbox',
      label: 'Deposit paid',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'reference',
      type: 'text',
      label: 'Reference',
      index: true,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'date',
          type: 'text',
          label: 'Date',
          required: true,
          index: true,
          validate: (v: unknown) => DATE_RE.test(String(v ?? '')) || 'Use YYYY-MM-DD',
          admin: { width: '33%', placeholder: '2026-12-31' },
        },
        {
          name: 'time',
          type: 'text',
          label: 'Start',
          required: true,
          validate: (v: unknown) => TIME_RE.test(String(v ?? '')) || 'Use 24-hour time, e.g. 09:30',
          admin: { width: '33%', placeholder: '09:30' },
        },
        {
          name: 'endTime',
          type: 'text',
          label: 'Ends',
          admin: { width: '33%', readOnly: true },
        },
      ],
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Service',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'serviceName',
          type: 'text',
          label: 'Service as booked',
          admin: { width: '50%', readOnly: true },
        },
        {
          name: 'price',
          type: 'number',
          label: 'Price (P)',
          admin: { width: '25%', readOnly: true },
        },
        {
          name: 'durationMinutes',
          type: 'number',
          label: 'Minutes',
          admin: { width: '25%', readOnly: true },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'customerName', type: 'text', label: 'Name', required: true, admin: { width: '33%' } },
        { name: 'phone', type: 'text', label: 'Phone / WhatsApp', required: true, admin: { width: '33%' } },
        { name: 'email', type: 'email', label: 'Email', admin: { width: '33%' } },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notes from the customer',
      admin: { rows: 3 },
    },
  ],
}

// Short, readable, unambiguous: no 0/O or 1/I.
function newReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return `BK-${out}`
}
