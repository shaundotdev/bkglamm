import type { ReactNode } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import Hero from "@/components/sections/Hero";
import CatalogGrid from "@/components/sections/CatalogGrid";
import AboutSection from "@/components/sections/AboutSection";
import ContactSection from "@/components/sections/ContactSection";
import BookingSection from "@/components/sections/BookingSection";
import {
  DEFAULT_HOME_SECTIONS,
  resolveHomeSections,
  type HomeSection,
} from "@/globals/homeSections";

export const revalidate = 60;

// Sections chosen and ordered in the admin under Home page · Sections.
async function getSections(): Promise<HomeSection[]> {
  try {
    const payload = await getPayload({ config });
    const data = await payload.findGlobal({ slug: "home-page", depth: 0 });
    return resolveHomeSections(data?.sections);
  } catch (err) {
    console.warn("[Home] Could not fetch home-page global, using the default sections.", err);
    return DEFAULT_HOME_SECTIONS;
  }
}

const SECTIONS: Record<HomeSection, () => ReactNode> = {
  hero: () => <Hero />,
  catalog: () => <CatalogGrid />,
  booking: () => <BookingSection />,
  about: () => <AboutSection />,
  contact: () => <ContactSection />,
};

export default async function HomePage() {
  const sections = await getSections();
  return (
    <main>
      {sections.map((key) => (
        <div key={key}>{SECTIONS[key]()}</div>
      ))}
    </main>
  );
}
