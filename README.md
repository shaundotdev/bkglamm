# bkglamm

> A beauty salon website and catalog platform built with Next.js, Payload CMS, and Tailwind CSS.

Live storefront with a WhatsApp booking flow, a CMS-driven product catalog, and a full admin panel — all managed from one codebase.

---

## Overview

**bkglamm** is the digital home of BKGlamm Beauty, a beauty salon based in Gaborone, Botswana. The site is built to be fully content-managed — every page, product, navigation link, and hero section is editable from the Payload admin panel with no code changes required.

### Key features

- **CMS-driven everything** — navbar, hero, product catalog, about page, contact page and footer are all controlled from the admin panel
- **Admin laid out like the site** — the admin sidebar and dashboard follow the website from top to bottom, so it's clear which part of the site each edit changes
- **WhatsApp booking** — "Book Now" on every product page opens WhatsApp with a pre-filled message containing the product name, price, and link
- **Instant updates** — saving in the admin refreshes the affected pages right away, no redeploy needed
- **Video / image hero** — background media is swappable from the admin with overlay intensity control

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| CMS | Payload CMS 3 |
| Database | SQLite file (local) / Turso (production) |
| Media storage | Vercel Blob |
| Styling | Tailwind CSS v4 |
| Fonts | Cormorant Garamond + Outfit (Google Fonts) |
| Language | TypeScript |
| Deployment | Vercel |

---

## Project structure

```
src/
├── app/
│   ├── (frontend)/             # The website
│   │   ├── layout.tsx          # Site root layout (fonts, navbar, footer, globals.css)
│   │   ├── page.tsx            # Home (hero + product grid)
│   │   ├── shop/               # Catalog page + [slug] product page
│   │   ├── about/              # About page
│   │   ├── contact/            # Contact page + message form
│   │   └── not-found.tsx       # 404 page
│   └── (payload)/              # The admin (Payload's own root layout)
├── admin/
│   ├── siteMap.ts              # The site, top to bottom: drives the admin sidebar + dashboard
│   ├── SiteNav.tsx             # Admin sidebar
│   └── SiteMapDashboard.tsx    # Admin dashboard
├── collections/                # Products, Categories, Media, Users
├── globals/                    # One per page or shared part of the site
│   ├── Navigation.ts           # Navbar (every page)
│   ├── HomepageHero.ts         # Home page hero
│   ├── AboutPage.ts            # About page sections
│   ├── ContactPage.ts          # Contact page
│   ├── SiteFooter.ts           # Footer (every page)
│   └── SiteSettings.ts         # WhatsApp number for the Book Now buttons
├── hooks/
│   └── revalidate.ts           # Refreshes affected pages when content is saved
├── migrations/                 # Database schema changes, applied with `npm run migrate`
└── components/                 # Navbar, footer, hero, product grid, Book Now button
```

---

## Getting started

### Prerequisites

- Node.js 20.9+
- Git Bash (Windows) or any Unix terminal

### 1. Clone the repo

```bash
git clone https://github.com/shaundotdev/bkglamm.git
cd bkglamm
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env
```

Then fill in `.env`. For local development you only need a `PAYLOAD_SECRET`: the
database is a local SQLite file (`DATABASE_URL=file:./database.db`) that is created
automatically. `.env` is ignored by git — never commit real secrets.

### 4. Run the dev server

```bash
npm run dev
```

- Website → http://localhost:3000
- Admin panel → http://localhost:3000/admin

Create your first admin user when prompted on the admin's first run.

---

## CMS usage

The admin sidebar and dashboard are arranged like the website: header, each page
in turn, then the footer. Every editor says where its content appears, and its
tabs follow the page from top to bottom. The **↗** button opens that page on the site.

| To change | Go to |
|---|---|
| Logo text, menu links, navbar button | **Header → Navigation bar** |
| Home page hero (text, buttons, background) | **Home page → Hero** |
| Products (grid on Home and Shop, product pages) | **Shop & product pages → Products** — set **Status → Published** to show one |
| Category labels on products | **Shop & product pages → Categories** |
| WhatsApp number for Book Now | **Shop & product pages → Book Now button** (country code + number, no `+` or spaces, e.g. `26771234567`) |
| About page | **About page** |
| Contact details, map, message form | **Contact page** |
| Footer | **Footer** |
| Images and videos | **Files & accounts → Media library** |

**Contact form:** the message form needs a free [Web3Forms](https://web3forms.com)
access key (Contact page → Message form). Until one is set, a WhatsApp button is
shown instead.

**Adding a page or section to the site?** Add it to `src/admin/siteMap.ts` so it
shows up in the admin sidebar and dashboard.

---

## Changing the database schema

The schema is defined by the collections and globals in code. How it reaches a
database depends on which database it is:

- **Local SQLite file:** in `npm run dev`, Payload updates the schema automatically
  ("push"). Nothing to do. If push fails with "index … already exists" (it can when a
  field's default value changes), stop the server, rename `database.db` as a backup,
  run `npm run migrate` to rebuild it, and start again.
- **Turso (production) or any remote database:** push is disabled (see
  `push` in `src/payload.config.ts`), so the dev server can never change it by
  accident. Remote databases change only through migrations.

After changing fields, collections or globals:

```bash
npm run migrate:create my_change   # writes src/migrations/<date>_my_change.ts
```

Read the generated file before using it. **Vercel runs `payload migrate` on every
deploy** (the build command is `npm run payload migrate && npm run build`), so pushing
a migration applies it to production. If a migration rebuilds tables (SQLite drops a
column by copying the table), it must run as one script with foreign keys off: on
Turso each `db.run()` is a separate HTTP request, so a `PRAGMA foreign_keys=OFF` in
its own `db.run()` does not apply to the next statement, and rebuilding a table can
then clear rows that reference it. Copy the `runAtomically` pattern from
`20261204_120859_remove_unused_features.ts`. Test a migration against a copy of the
production database (Turso → Download SQLite File) with
`DATABASE_URL=file:./copy.db npm run migrate` before pushing it. If the command stops to ask whether a
table was renamed, split the change into two migrations (removals first, then
additions). Commit the migration with the code change.

To check or run migrations by hand, point `DATABASE_URL` and `DATABASE_AUTH_TOKEN`
at the database in your shell (not in a committed file) and run:

```bash
npm run migrate:status   # what has run, what is pending
npm run migrate          # run the pending ones
```

---

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

Set these in the Vercel dashboard under **Settings → Environment Variables**:
`DATABASE_URL`, `DATABASE_AUTH_TOKEN`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`,
`BLOB_READ_WRITE_TOKEN`. See `.env.example` for what each one is.

---

## Design system

All colours are defined in `src/app/(frontend)/globals.css`, as CSS custom
properties and as Tailwind theme tokens (`bg-surface`, `text-gold`, …):

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0e0b08` | Page backgrounds |
| `--surface` | `#1a1510` | Cards, panels |
| `--border` | `#2e2419` | Dividers, card borders |
| `--gold` | `#c9a96e` | Headlines, prices, CTAs |
| `--gold-muted` | `#8a6e3e` | Tags, section labels |
| `--text` | `#f0e6d3` | Primary text |
| `--text-muted` | `#9a8470` | Descriptions, secondary copy |
| `--text-faint` | `#5a4e42` | Timestamps, back links |

---

## Scripts

```bash
npm run dev               # Start development server
npm run build             # Production build
npm run start             # Start production server
npm run lint              # Run ESLint
npm run migrate:create    # Create a migration from schema changes
npm run migrate:status    # Show which migrations have run
npm run migrate           # Run pending migrations
npm run generate:types    # Regenerate src/payload-types.ts after schema changes
```

---

## License

MIT — feel free to fork and adapt for your own projects.

---

Built by [Shaun Lefika](https://github.com/shaundotdev) · Gaborone, Botswana 🇧🇼
