/**
 * One description of the website, top to bottom, used by both the admin sidebar
 * (SiteNav) and the dashboard (SiteMapDashboard). When a page or section is added
 * to the frontend, add it here so editors can find where to change it.
 *
 * `edit` is an admin path (under /admin). `view` is a path on the live site.
 */

export type SiteBlock = {
  label: string
  hint?: string
  edit?: string
}

export type SitePage = {
  id: string
  label: string
  view?: string
  /** Shown in the sidebar, in this order. */
  nav: { label: string; edit: string }[]
  /** Shown on the dashboard as a mock of the page, top to bottom. */
  blocks: SiteBlock[]
  note?: string
}

const NAVIGATION = '/globals/navigation'
const HOME = '/globals/home-page'
const HERO = '/globals/homepage-hero'
const PRODUCTS = '/collections/products'
const CATEGORIES = '/collections/categories'
const BOOKING = '/globals/site-settings'
const ABOUT = '/globals/about-page'
const CONTACT = '/globals/contact-page'
const FOOTER = '/globals/site-footer'
const SERVICES = '/collections/services'
const BOOKINGS = '/collections/bookings'
const BOOKING_SETTINGS = '/globals/booking-settings'

export const header: SitePage = {
  id: 'header',
  label: 'Header · every page',
  nav: [{ label: 'Navigation bar', edit: NAVIGATION }],
  blocks: [{ label: 'Navigation bar', hint: 'Logo text, menu links, button', edit: NAVIGATION }],
}

export const pages: SitePage[] = [
  {
    id: 'home',
    label: 'Home page',
    view: '/',
    nav: [
      { label: 'Sections & order', edit: HOME },
      { label: 'Hero', edit: HERO },
      { label: 'Product grid', edit: PRODUCTS },
    ],
    blocks: [
      { label: 'Sections & order', hint: 'Which sections show, top to bottom', edit: HOME },
      { label: 'Hero', hint: 'Background, headline, subtext, buttons', edit: HERO },
      { label: 'Product grid', hint: 'Published products, featured first', edit: PRODUCTS },
      { label: 'Appointment booking', hint: 'Services, hours, deposit', edit: SERVICES },
      { label: 'About, Contact', hint: 'Optional; edited on their own pages', edit: HOME },
    ],
  },
  {
    id: 'shop',
    label: 'Shop & product pages',
    view: '/shop',
    nav: [
      { label: 'Products', edit: PRODUCTS },
      { label: 'Categories', edit: CATEGORIES },
      { label: 'Book Now button', edit: BOOKING },
    ],
    blocks: [
      { label: 'Product grid', hint: 'Same grid as the home page', edit: PRODUCTS },
      { label: 'Product page', hint: 'Images, price, description, stock, tags', edit: PRODUCTS },
      { label: 'Category label', hint: 'Shown on each product', edit: CATEGORIES },
      { label: 'Book Now button', hint: 'WhatsApp number it opens', edit: BOOKING },
    ],
  },
  {
    id: 'about',
    label: 'About page',
    view: '/about',
    nav: [{ label: 'About page', edit: ABOUT }],
    blocks: [
      { label: 'Hero', edit: ABOUT },
      { label: 'Stats', edit: ABOUT },
      { label: 'Mission', edit: ABOUT },
      { label: 'Team', edit: ABOUT },
      { label: 'Bottom call to action', edit: ABOUT },
    ],
  },
  {
    id: 'appointments',
    label: 'Appointments',
    view: '/book',
    nav: [
      { label: 'Bookings', edit: BOOKINGS },
      { label: 'Services & prices', edit: SERVICES },
      { label: 'Hours & settings', edit: BOOKING_SETTINGS },
    ],
    blocks: [
      { label: 'Service list', hint: 'Price list, grouped by heading', edit: SERVICES },
      { label: 'Date & time', hint: 'Open days, hours, closed days', edit: BOOKING_SETTINGS },
      { label: 'Customer details', hint: 'Bookings arrive as Pending', edit: BOOKINGS },
      { label: 'Deposit & confirmation', hint: 'Deposit %, WhatsApp hand-off', edit: BOOKING_SETTINGS },
    ],
  },
  {
    id: 'contact',
    label: 'Contact page',
    view: '/contact',
    nav: [{ label: 'Contact page', edit: CONTACT }],
    blocks: [
      { label: 'Heading', edit: CONTACT },
      { label: 'Contact details', hint: 'Email, phone, social links', edit: CONTACT },
      { label: 'Map', hint: 'Location shown on the map', edit: CONTACT },
      { label: 'Message form', hint: 'Or a WhatsApp button until set up', edit: CONTACT },
    ],
  },
]

export const footer: SitePage = {
  id: 'footer',
  label: 'Footer · every page',
  nav: [{ label: 'Footer', edit: FOOTER }],
  blocks: [{ label: 'Footer', hint: 'Brand, socials, link columns, bottom bar', edit: FOOTER }],
}

export const library: SitePage = {
  id: 'library',
  label: 'Files & accounts',
  nav: [
    { label: 'Media library', edit: '/collections/media' },
    { label: 'Admin users', edit: '/collections/users' },
  ],
  blocks: [],
}

/** Sidebar order: the site from top to bottom, then files and accounts. */
export const navSections: SitePage[] = [header, ...pages, footer, library]
