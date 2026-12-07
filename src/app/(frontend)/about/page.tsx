import type { Metadata } from "next";
import AboutSection from "@/components/sections/AboutSection";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return { title: "About", description: "Learn about bkglamm and what we stand for." };
}

export default function AboutPage() {
  return (
    <main className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <AboutSection standalone />
    </main>
  );
}
