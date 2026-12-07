// The sections the home page can show, set in the admin under
// Home page → Sections. Each one is edited in its own place in the admin.
export const HOME_SECTIONS = ['hero', 'catalog', 'booking', 'about', 'contact'] as const

export type HomeSection = (typeof HOME_SECTIONS)[number]

export const HOME_SECTION_LABELS: Record<HomeSection, string> = {
  hero: 'Hero',
  catalog: 'Catalog (product grid)',
  booking: 'Appointment booking',
  about: 'About',
  contact: 'Contact',
}

/** Shown until Home page · Sections is saved, and if its list is empty. */
export const DEFAULT_HOME_SECTIONS: HomeSection[] = ['hero', 'catalog', 'booking']

/**
 * The sections to render, top to bottom: the saved list without repeats or
 * unknown values. An empty or missing list falls back to the default, so the
 * home page is never blank.
 */
export function resolveHomeSections(saved: unknown): HomeSection[] {
  const rows = Array.isArray(saved) ? saved : []
  const picked: HomeSection[] = []
  for (const row of rows) {
    const s = (row as { section?: unknown })?.section as HomeSection
    if (HOME_SECTIONS.includes(s) && !picked.includes(s)) picked.push(s)
  }
  return picked.length > 0 ? picked : DEFAULT_HOME_SECTIONS
}

// ── Linking to a section (navbar) ────────────────────────────

/** The id each section has on the page, for /#id links. */
export const SECTION_ANCHORS: Record<HomeSection, string> = {
  hero: '',
  catalog: 'catalog',
  booking: 'book',
  about: 'about',
  contact: 'contact',
}

/** The page that shows each section on its own. */
export const SECTION_PAGES: Record<HomeSection, string> = {
  hero: '/',
  catalog: '/shop',
  booking: '/book',
  about: '/about',
  contact: '/contact',
}

/** Default link text for each section in the navbar. */
export const NAV_LABELS: Record<HomeSection, string> = {
  hero: 'Home',
  catalog: 'Catalog',
  booking: 'Book',
  about: 'About',
  contact: 'Contact',
}

/**
 * Where a link to a section should go: to the section on the home page if it
 * is shown there, otherwise to its own page. So links keep working however
 * the home page is arranged.
 */
export function sectionHref(section: HomeSection, onHome: HomeSection[]): string {
  if (section === 'hero') return '/'
  return onHome.includes(section) ? `/#${SECTION_ANCHORS[section]}` : SECTION_PAGES[section]
}
