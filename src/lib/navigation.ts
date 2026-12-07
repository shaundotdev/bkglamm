// Server only: the navbar's links, resolved to real URLs. Shared by the navbar
// and the footer so both always point at the same sections.
import { getPayload } from "payload";
import config from "@payload-config";
import {
  DEFAULT_HOME_SECTIONS,
  HOME_SECTIONS,
  NAV_LABELS,
  resolveHomeSections,
  sectionHref,
  type HomeSection,
} from "@/globals/homeSections";

export type RawLink = {
  label?: string | null;
  href?: string | null;
  section?: string | null;
  openInNewTab?: boolean | null;
};
export type NavLink = { label: string; href: string; openInNewTab: boolean };

const isSection = (v: unknown): v is HomeSection => HOME_SECTIONS.includes(v as HomeSection);

// Shown until the Navigation global is saved: a link to every section.
const FALLBACK = {
  logo: "bkglamm",
  links: (["catalog", "booking", "about", "contact"] as const).map((section) => ({
    section,
    label: NAV_LABELS[section],
  })) as RawLink[],
  cta: { section: "booking", label: "Book Now" } as RawLink,
};

// A section link goes to the section on the home page, or to its own page.
export function resolveLink(link: RawLink, onHome: HomeSection[]): NavLink {
  if (isSection(link.section)) {
    return {
      label: link.label || NAV_LABELS[link.section],
      href: sectionHref(link.section, onHome),
      openInNewTab: false,
    };
  }
  return { label: link.label || "", href: link.href || "/", openInNewTab: Boolean(link.openInNewTab) };
}

export async function getNavigation(): Promise<{ logo: string; links: NavLink[]; cta: NavLink }> {
  let logo = FALLBACK.logo;
  let links = FALLBACK.links;
  let cta = FALLBACK.cta;
  let onHome: HomeSection[] = DEFAULT_HOME_SECTIONS;
  try {
    const payload = await getPayload({ config });
    const [nav, home] = await Promise.all([
      payload.findGlobal({ slug: "navigation", depth: 0 }),
      payload.findGlobal({ slug: "home-page", depth: 0 }).catch(() => null),
    ]);
    const saved = Boolean(nav?.updatedAt);
    logo = nav.logo || FALLBACK.logo;
    if (saved && nav.links?.length) links = nav.links as RawLink[];
    if (saved && nav.cta?.label) cta = nav.cta as RawLink;
    onHome = resolveHomeSections(home?.sections);
  } catch (err) {
    // If Payload isn't ready yet (e.g. first boot), use the fallback.
    console.warn("[navigation] Could not fetch navigation global, using fallback.", err);
  }
  return {
    logo,
    links: links.map((l) => resolveLink(l, onHome)).filter((l) => l.label),
    cta: resolveLink(cta, onHome),
  };
}
