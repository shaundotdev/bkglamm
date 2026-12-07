import type { CollectionConfig } from 'payload'
import { revalidateCollection } from '@/hooks/revalidate'
import { TIME_RE } from '@/lib/booking/availability'

const optionalTime = (value: unknown) =>
  !value || TIME_RE.test(String(value)) || 'Use 24-hour time, e.g. 05:30'

// The price list customers book from (the appointment booking section).
// Drag rows in the list view to change the order they're shown in.
export const Services: CollectionConfig = {
  slug: 'services',
  orderable: true,
  labels: { singular: 'Service', plural: 'Services' },
  admin: {
    group: false, // listed by src/admin/SiteNav
    useAsTitle: 'name',
    defaultColumns: ['name', 'group', 'price', 'durationMinutes', 'active'],
    description:
      'The options customers can book, grouped under their heading. Drag rows to change the order on the site. Untick Active to hide one without deleting it.',
    preview: () => '/book',
  },
  access: {
    read: ({ req }) => (req.user ? true : { active: { equals: true } }),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: revalidateCollection(['/', '/book']),
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Name',
      required: true,
    },
    {
      name: 'group',
      type: 'text',
      label: 'Heading',
      required: true,
      admin: {
        description:
          'Services with the same heading are listed together, e.g. "Instudio BK babe beat" or "Bridals".',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          label: 'Price (P)',
          required: true,
          min: 0,
          admin: { width: '50%' },
        },
        {
          name: 'durationMinutes',
          type: 'number',
          label: 'Length (minutes)',
          required: true,
          min: 15,
          defaultValue: 90,
          admin: {
            width: '50%',
            description: 'How long the appointment blocks the calendar.',
          },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
      admin: { rows: 2, description: 'Optional short note shown under the name.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'availableFrom',
          type: 'text',
          label: 'Only bookable from',
          validate: optionalTime,
          admin: {
            width: '50%',
            placeholder: '04:00',
            description: 'Optional. Earliest start time, even before opening hours.',
          },
        },
        {
          name: 'availableUntil',
          type: 'text',
          label: 'Latest start',
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
            const format = optionalTime(value)
            if (format !== true) return format
            if (Boolean(value) !== Boolean(siblingData?.availableFrom))
              return 'Fill in both times, or leave both empty to use opening hours.'
            return true
          },
          admin: {
            width: '50%',
            placeholder: '07:00',
            description: 'Optional. Leave both empty to use the opening hours.',
          },
        },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      label: 'Active',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Shown on the site and bookable.' },
    },
  ],
}
