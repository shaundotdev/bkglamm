import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import sharp from 'sharp'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { Bookings } from './collections/Bookings'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Products } from './collections/Products'
import { Services } from './collections/Services'
import { Users } from './collections/Users'
import Navigation from './globals/Navigation'
import HomePage from './globals/HomePage'
import HomepageHero from './globals/HomepageHero'
import AboutPage from './globals/AboutPage'
import ContactPage from './globals/ContactPage'
import SiteFooter from './globals/SiteFooter'
import SiteSettings from './globals/SiteSettings'
import BookingSettings from './globals/BookingSettings'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    // The sidebar and dashboard follow the website's layout (see src/admin/siteMap.ts).
    // Collections and globals set `admin.group: false` so they aren't listed twice.
    components: {
      beforeNavLinks: ['@/admin/SiteNav'],
    },
    // Show the site map instead of Payload's default collection cards.
    // (Payload marks the dashboard widgets API as experimental.)
    dashboard: {
      widgets: [
        {
          slug: 'site-map',
          label: 'Your website',
          Component: '@/admin/SiteMapDashboard',
          minWidth: 'full',
        },
      ],
      defaultLayout: [{ widgetSlug: 'site-map', width: 'full' }],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
  },
  editor: defaultLexical,
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
      authToken: process.env.DATABASE_AUTH_TOKEN,
    },
    // In dev, Payload rewrites the database to match the config ("push"). Only allow
    // that for a local SQLite file, never for a remote database such as Turso:
    // those change only through migrations (`npm run migrate`, see README).
    push: (process.env.DATABASE_URL || '').startsWith('file:'),
  }),
  collections: [Products, Categories, Services, Bookings, Media, Users],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Navigation, HomePage, HomepageHero, AboutPage, ContactPage, SiteFooter, SiteSettings, BookingSettings],
  plugins: [
    vercelBlobStorage({
      enabled: true,
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
