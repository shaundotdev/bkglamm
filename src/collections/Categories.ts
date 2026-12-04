import type { CollectionConfig } from 'payload'
import { ALL_PRODUCT_PAGES, revalidateCollection } from '@/hooks/revalidate'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: false, // listed by src/admin/SiteNav
    useAsTitle: 'title',
    description:
      'Each product belongs to one category. Its title is shown as a small label on the product card and on the product page.',
  },
  // Refresh the pages that show these as soon as one is saved or deleted.
  hooks: revalidateCollection(['/', '/shop', ALL_PRODUCT_PAGES]),
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
