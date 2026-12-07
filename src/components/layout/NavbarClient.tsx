"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavLink {
  label: string;
  href: string;
  openInNewTab?: boolean;
}

interface NavbarClientProps {
  logo: string;
  links: NavLink[];
  cta: { label: string; href: string };
}

export default function NavbarClient({ logo, links, cta }: NavbarClientProps) {
  const [open, setOpen]       = useState(false);
  const [visible, setVisible] = useState(true);
  const [lastY, setLastY]     = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y < lastY || y < 80);
      setLastY(y);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastY]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 flex justify-center px-4 md:px-8 pt-5 md:pt-7 transition-all duration-500",
          visible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
        )}
      >
        {/*
          Pill nav — warm dark glass with gold border,
          matching the navbar visible in the screenshot
        */}
        <nav
          className="w-full max-w-5xl flex items-center justify-between px-6 md:px-8 py-3 md:py-3.5 rounded-full"
          style={{
            background: "color-mix(in srgb, var(--bg) 80%, transparent)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid color-mix(in srgb, var(--gold) 25%, transparent)",
          }}
        >
          {/* Brand */}
          <Link
            href="/"
            className="font-display text-[1.05rem] md:text-[1.1rem] font-semibold tracking-wide transition-colors"
            style={{ color: "var(--gold)" }}
          >
            {logo}
          </Link>

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-9">
            {links.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <Link
                  href={link.href}
                  target={link.openInNewTab ? "_blank" : undefined}
                  rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                  className="text-[0.72rem] font-body font-normal tracking-[0.1em] uppercase transition-colors"
                  style={{ color: "color-mix(in srgb, var(--text) 75%, transparent)" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--gold)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "color-mix(in srgb, var(--text) 75%, transparent)")}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop CTA — gold outlined pill matching screenshot */}
          <Link
            href={cta.href}
            className="hidden md:inline-flex items-center font-body text-[0.72rem] font-semibold tracking-[0.1em] uppercase px-5 py-2.5 rounded-full transition-all"
            style={{
              color: "var(--gold)",
              border: "1px solid color-mix(in srgb, var(--gold) 50%, transparent)",
              background: "transparent",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = "color-mix(in srgb, var(--gold) 10%, transparent)";
              (e.currentTarget as HTMLElement).style.borderColor = "color-mix(in srgb, var(--gold) 80%, transparent)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
              (e.currentTarget as HTMLElement).style.borderColor = "color-mix(in srgb, var(--gold) 50%, transparent)";
            }}
          >
            {cta.label}
          </Link>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-1 transition-colors"
            style={{ color: "var(--gold)" }}
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 flex flex-col pt-24 px-8 gap-6 md:hidden transition-all duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        style={{ background: "color-mix(in srgb, var(--bg) 97%, transparent)", backdropFilter: "blur(24px)" }}
      >
        {links.map((link, i) => (
          <Link
            key={`${link.href}-${i}`}
            href={link.href}
            className="font-display text-3xl font-light transition-colors"
            style={{
              color: "color-mix(in srgb, var(--text) 85%, transparent)",
              transitionDelay: open ? `${i * 40}ms` : "0ms",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--gold)")}
            onMouseLeave={e => (e.currentTarget.style.color = "color-mix(in srgb, var(--text) 85%, transparent)")}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <Link
          href={cta.href}
          className="mt-4 inline-flex self-start font-body text-sm tracking-widest uppercase font-medium px-6 py-3 rounded-full"
          style={{
            color: "var(--gold)",
            border: "1px solid color-mix(in srgb, var(--gold) 40%, transparent)",
          }}
          onClick={() => setOpen(false)}
        >
          {cta.label}
        </Link>
      </div>
    </>
  );
}