import type { CollectionConfig } from 'payload'
import { EVERY_PAGE, revalidateCollection } from '@/hooks/revalidate'

import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'File', plural: 'Media library' },
  admin: {
    group: false, // listed by src/admin/SiteNav
    description:
      'Every uploaded image and video. Pick files from here in the hero background, product images, about page and team photos.',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  // Files can appear anywhere (hero, products, about page), so refresh every page.
  hooks: revalidateCollection([EVERY_PAGE]),
  fields: [
    {
      name: 'alt',
      type: 'text',
    },
    // Videos only: a still shown while the clip loads (and instead of it on
    // slow connections). Captured automatically in the browser by the panel
    // below when a video is saved; the panel can also pick another frame.
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Poster (still from the video)',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        condition: (data) => String(data?.mimeType ?? '').startsWith('video/'),
        description: 'Made automatically from the video. Pick a different frame below, or choose any image.',
      },
    },
    {
      name: 'posterTool',
      type: 'ui',
      admin: {
        condition: (data) => String(data?.mimeType ?? '').startsWith('video/'),
        components: { Field: '@/admin/VideoPoster#VideoPoster' },
      },
    },
  ],
  upload: {
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ],
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}