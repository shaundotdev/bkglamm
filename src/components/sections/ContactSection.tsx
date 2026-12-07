import { getPayload } from "payload";
import config from "@payload-config";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  Instagram,
  Music2,
  Facebook,
  Twitter,
  Youtube,
  MessageCircle,
} from "lucide-react";
import ContactForm from "./ContactForm";

type Social = { platform: string; url: string };

// Shown until the "Contact page" global is first saved in the admin. Matches the
// defaults there. Email and phone have no default, so they stay hidden until set.
const FALLBACK = {
  heading: "Get in Touch",
  title: "Contact Information",
  intro: "Feel free to reach out to us through any of the channels below. We're here to help!",
  email: "",
  phone: "",
  socials: [
    { platform: "instagram", url: "https://www.instagram.com/bkglamm/" },
    { platform: "tiktok", url: "https://www.tiktok.com/@bkglamm" },
  ] as Social[],
  location: "Gaborone, Botswana",
  formTitle: "Send us a Message",
  accessKey: "",
  emailSubject: "New message from the bkglamm website",
  successMessage: "Thank you! Your message has been sent successfully. We'll get back to you soon.",
  errorMessage: "Oops! Something went wrong. Please try again later or contact us directly via email.",
};

const SOCIAL_META: Record<string, { label: string; Icon: typeof Instagram }> = {
  instagram: { label: "Instagram", Icon: Instagram },
  tiktok: { label: "TikTok", Icon: Music2 },
  facebook: { label: "Facebook", Icon: Facebook },
  twitter: { label: "Twitter / X", Icon: Twitter },
  youtube: { label: "YouTube", Icon: Youtube },
  whatsapp: { label: "WhatsApp", Icon: MessageCircle },
};

async function getContactData() {
  try {
    const payload = await getPayload({ config });
    const [data, settings] = await Promise.all([
      payload.findGlobal({ slug: "contact-page", depth: 0 }),
      payload.findGlobal({ slug: "site-settings", depth: 0 }),
    ]);
    const whatsappNumber = settings?.whatsappNumber ?? "";

    // Never saved in the admin yet: show the defaults.
    if (!data?.updatedAt) return { ...FALLBACK, whatsappNumber };

    // Saved: use exactly what's there, so clearing a field hides it on the page.
    return {
      heading: data.header?.heading ?? "",
      title: data.details?.title ?? "",
      intro: data.details?.intro ?? "",
      email: data.details?.email ?? "",
      phone: data.details?.phone ?? "",
      socials: (data.details?.socials ?? []) as Social[],
      location: data.map?.location ?? "",
      formTitle: data.form?.title ?? "",
      accessKey: data.form?.web3formsAccessKey ?? "",
      emailSubject: data.form?.emailSubject || FALLBACK.emailSubject,
      successMessage: data.form?.successMessage || FALLBACK.successMessage,
      errorMessage: data.form?.errorMessage || FALLBACK.errorMessage,
      whatsappNumber,
    };
  } catch (err) {
    console.error("[Contact] Could not fetch contact-page global, using fallback.", err);
    return { ...FALLBACK, whatsappNumber: "" };
  }
}

type Card = {
  key: string;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  Icon: typeof Instagram;
};

// "https://www.instagram.com/bkglamm/" -> "@bkglamm"
function handleFromUrl(url: string): string {
  try {
    const last = new URL(url).pathname.split("/").filter(Boolean).pop() ?? "";
    return last ? (last.startsWith("@") ? last : `@${last}`) : url;
  } catch {
    return url;
  }
}

// "26775371392" -> "+267 7537 1392"
function formatWhatsApp(n: string): string {
  return n.startsWith("267") && n.length === 11
    ? `+267 ${n.slice(3, 7)} ${n.slice(7)}`
    : `+${n}`;
}

/**
 * Contact details as a grid of cards, edited in Contact page in the admin. Used
 * by /contact (`standalone`: room for the navbar, the heading is the page's h1)
 * and as a section of the home page.
 */
export default async function ContactSection({ standalone = false }: { standalone?: boolean }) {
  const c = await getContactData();
  const Heading = standalone ? "h1" : "h2";
  const wa = c.whatsappNumber.replace(/\D/g, "");

  const cards: Card[] = [];
  if (c.location)
    cards.push({
      key: "studio",
      label: "Studio",
      value: c.location,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.location)}`,
      external: true,
      Icon: MapPin,
    });
  if (c.phone)
    cards.push({
      key: "call",
      label: "Call",
      value: c.phone,
      href: `tel:${c.phone.replace(/[^\d+]/g, "")}`,
      Icon: Phone,
    });
  if (wa)
    cards.push({
      key: "whatsapp",
      label: "WhatsApp",
      value: formatWhatsApp(wa),
      href: `https://wa.me/${wa}`,
      external: true,
      Icon: MessageCircle,
    });
  if (c.email)
    cards.push({ key: "email", label: "Email", value: c.email, href: `mailto:${c.email}`, Icon: Mail });
  c.socials.forEach((s, i) => {
    if (!s.url || (s.platform === "whatsapp" && wa)) return;
    const meta = SOCIAL_META[s.platform] ?? { label: s.platform, Icon: MessageCircle };
    cards.push({
      key: `${s.platform}-${i}`,
      label: meta.label,
      value: s.platform === "whatsapp" ? meta.label : handleFromUrl(s.url),
      href: s.url,
      external: true,
      Icon: meta.Icon,
    });
  });

  return (
    <section
      id="contact"
      className={`scroll-mt-24 bg-surface text-text px-6 lg:px-10 pb-24 ${standalone ? "pt-40 flex-1" : "pt-24"}`}
    >
      <div className="max-w-5xl mx-auto">
        {/* Heading, with the social profiles as round buttons beside it */}
        <div className="mb-12 max-w-2xl">
          {c.title && (
            <p className="text-[0.7rem] font-body font-medium tracking-[0.18em] uppercase text-gold-muted mb-3">
              {c.title}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {c.heading && (
              <Heading className="font-display font-normal leading-none text-text text-5xl md:text-6xl">
                {c.heading}
              </Heading>
            )}
            {c.socials.length > 0 && (
              <div className="flex items-center gap-3">
                {c.socials.map((s, i) => {
                  const meta = SOCIAL_META[s.platform] ?? { label: s.platform, Icon: MessageCircle };
                  return (
                    <Link
                      key={`${s.platform}-${i}`}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={meta.label}
                      className="w-12 h-12 rounded-full bg-white border border-border flex items-center justify-center text-text shadow-[0_6px_20px_-8px_rgba(58,38,24,0.25)] transition hover:-translate-y-0.5 hover:text-gold"
                    >
                      <meta.Icon className="w-5 h-5" strokeWidth={1.6} />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          {c.intro && <p className="font-body text-text-muted mt-5 leading-relaxed">{c.intro}</p>}
        </div>

        {/* Contact cards */}
        {cards.length > 0 && (
          <ul className="grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {cards.map(({ key, label, value, href, external, Icon }) => (
              <li
                key={key}
                className="flex items-center gap-4 bg-white rounded-2xl px-6 py-6 shadow-[0_1px_2px_rgba(58,38,24,0.04),0_10px_30px_-18px_rgba(58,38,24,0.25)] sm:last:odd:col-span-2"
              >
                <span className="w-10 h-10 rounded-full bg-gold-subtle flex items-center justify-center shrink-0">
                  <Icon className="w-[18px] h-[18px] text-text" strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-body font-medium tracking-[0.14em] uppercase text-text-muted mb-1">
                    {label}
                  </p>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="font-body text-[0.95rem] text-text underline decoration-border-light underline-offset-4 hover:text-gold hover:decoration-gold transition-colors break-words"
                  >
                    {value}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Message form: only once a Web3Forms key is set in the admin */}
        {c.accessKey && (
          <div className="max-w-3xl mx-auto mt-5 bg-white rounded-2xl p-6 md:p-8 shadow-[0_1px_2px_rgba(58,38,24,0.04),0_10px_30px_-18px_rgba(58,38,24,0.25)]">
            {c.formTitle && (
              <h3 className="font-display text-2xl font-normal text-text mb-6">{c.formTitle}</h3>
            )}
            <ContactForm
              accessKey={c.accessKey}
              subject={c.emailSubject}
              successMessage={c.successMessage}
              errorMessage={c.errorMessage}
            />
          </div>
        )}
      </div>
    </section>
  );
}
