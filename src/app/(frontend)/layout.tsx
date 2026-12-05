import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import "./globals.css";

// This is the website's root layout. The admin under (payload) has its own root
// layout from Payload, so the two never nest <html> inside each other and the
// site's Tailwind styles don't leak into the admin.

// Fonts load from Google Fonts in the page, not with next/font: next/font/google
// fetches them during the build, and that fails in Turbopack builds on Vercel.
// The family names are used in globals.css (--font-display, --font-body).
const GOOGLE_FONTS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Outfit:wght@300;400;500&family=Kalnia:wght@400&display=swap";

export const metadata: Metadata = {
  title: {
    template: "%s | bkglamm",
    default:  "bkglamm",
  },
  description: "get glamm'd up",
  openGraph: {
    siteName: "bkglamm",
    type: "website",
  },
};

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS} />
      </head>
      <body className="antialiased bg-[#0e0b08] text-[#f0e6d3]">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
