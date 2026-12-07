import type { Metadata } from "next";
import ContactSection from "@/components/sections/ContactSection";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with BKGlamm.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <ContactSection standalone />
    </main>
  );
}
