import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import "./globals.css";

// This is the website's root layout. The admin under (payload) has its own root
// layout from Payload, so the two never nest <html> inside each other and the
// site's Tailwind styles don't leak into the admin.

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const body = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-body",
  display: "swap",
});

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
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="antialiased bg-[#0e0b08] text-[#f0e6d3]">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
