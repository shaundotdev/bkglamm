import { getPayload } from "payload";
import config from "@payload-config";
import Link from "next/link";
import { getNavigation } from "@/lib/navigation";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  twitter: "X",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

type FooterLink = { label: string; href: string; openInNewTab?: boolean | null };

const FALLBACK = {
  brandName: "bkglamm", tagline: "get glamm'd up.",
  copyrightText: "All rights reserved.",
  columns: [] as { links?: FooterLink[] | null }[],
  socials: [
    { platform: "instagram", url: "https://www.instagram.com/bkglamm/" },
    { platform: "tiktok",    url: "https://www.tiktok.com/@bkglamm" },
  ],
  bottomLinks: [],
};

async function getFooterData() {
  try {
    const payload = await getPayload({ config });
    const data    = await payload.findGlobal({ slug: "site-footer" });
    return {
      brandName:     data.brandName     || FALLBACK.brandName,
      tagline:       data.tagline       || FALLBACK.tagline,
      copyrightText: data.copyrightText || FALLBACK.copyrightText,
      columns:       ((data.columns     as any[])?.length > 0) ? data.columns     : FALLBACK.columns,
      socials:       ((data.socials     as any[])?.length > 0) ? data.socials     : FALLBACK.socials,
      bottomLinks:   ((data.bottomLinks as any[])?.length > 0) ? data.bottomLinks : FALLBACK.bottomLinks,
    };
  } catch { return FALLBACK; }
}

/**
 * One slim bar: brand on the left, links in a row on the right, copyright
 * underneath. The links are the footer's own (Footer → Link columns) if any
 * are set, otherwise the navbar's, followed by the bottom-bar links and the
 * social profiles.
 */
export default async function Footer() {
  const [{ brandName, tagline, columns, socials, copyrightText, bottomLinks }, nav] =
    await Promise.all([getFooterData(), getNavigation()]);

  const own = (columns as { links?: FooterLink[] | null }[]).flatMap((c) => c.links ?? []);
  const links: FooterLink[] = [
    ...(own.length > 0 ? own : nav.links),
    ...(bottomLinks as FooterLink[]),
    ...(socials as { platform: string; url: string }[]).map((s) => ({
      label: SOCIAL_LABELS[s.platform] ?? s.platform,
      href: s.url,
      openInNewTab: true,
    })),
  ].filter((l) => l.label && l.href);

  return (
    <footer className="theme-brown" style={{ background: "var(--bg)", borderTop: "1px solid var(--border)" }}>
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16 space-y-14">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div>
            <Link
              href="/"
              className="font-display text-xl uppercase tracking-[0.22em]"
              style={{ color: "var(--text)" }}
            >
              {brandName}
            </Link>
            {tagline && (
              <p className="mt-1 text-xs font-body" style={{ color: "var(--text-faint)" }}>
                {tagline}
              </p>
            )}
          </div>

          {links.length > 0 && (
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-6 gap-y-3 md:justify-end">
                {links.map((link, i) => (
                  <li key={`${link.href}-${i}`}>
                    <Link
                      href={link.href}
                      target={link.openInNewTab ? "_blank" : undefined}
                      rel={link.openInNewTab ? "noopener noreferrer" : undefined}
                      className="text-sm font-body hover-gold-muted"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className="pt-8" style={{ borderTop: "1px solid var(--border)" }}>
          <p className="text-center text-xs font-body" style={{ color: "var(--text-faint)" }}>
            © {new Date().getFullYear()} {brandName}. {copyrightText}
          </p>
        </div>
      </div>
    </footer>
  );
}
