import type { GlobalConfig } from 'payload'
import { EVERY_PAGE, revalidateGlobal } from '@/hooks/revalidate'
import { DEFAULT_HOME_SECTIONS, HOME_SECTIONS, HOME_SECTION_LABELS } from './homeSections'

// Which sections the home page shows, and in what order. The content of each
// section is edited in its own global (hero, about, contact) or in Products.
const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page · Sections',
  admin: {
    group: false, // listed by src/admin/SiteNav
    description:
      'The sections of the home page, top to bottom. Drag the rows to rearrange them, add a row to show another section, or remove a row to leave it off the home page. About and Contact keep their own pages either way.',
    preview: () => '/',
  },
  hooks: {
    // Every page: navbar links point at sections on the home page or at their own pages.
    afterChange: [revalidateGlobal(EVERY_PAGE)],
  },
  fields: [
    {
      name: 'sections',
      type: 'array',
      label: 'Sections',
      labels: { singular: 'Section', plural: 'Sections' },
      minRows: 1,
      maxRows: HOME_SECTIONS.length,
      defaultValue: DEFAULT_HOME_SECTIONS.map((section) => ({ section })),
      admin: {
        components: { RowLabel: '@/admin/HomeSectionRowLabel#HomeSectionRowLabel' },
      },
      validate: (value: unknown) => {
        const picked = (Array.isArray(value) ? value : []).map((r: any) => r?.section).filter(Boolean)
        if (picked.length === 0) return 'Add at least one section.'
        return new Set(picked).size === picked.length || 'Each section can only be listed once.'
      },
      fields: [
        {
          name: 'section',
          type: 'select',
          label: 'Section',
          required: true,
          options: HOME_SECTIONS.map((value) => ({ value, label: HOME_SECTION_LABELS[value] })),
        },
      ],
    },
  ],
}

export default HomePage
