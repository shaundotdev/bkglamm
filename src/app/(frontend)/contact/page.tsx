import type { Metadata } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import Link from "next/link";
import {
  Mail,
  Phone,
  Instagram,
  Music2,
  Facebook,
  Twitter,
  Youtube,
  MessageCircle,
} from "lucide-react";
import ContactForm from "./ContactForm";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with BKGlamm.",
};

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
  whatsappPrompt: "Message us on WhatsApp",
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
      whatsappPrompt: data.form?.whatsappPrompt || FALLBACK.whatsappPrompt,
      whatsappNumber,
    };
  } catch (err) {
    console.error("[Contact] Could not fetch contact-page global, using fallback.", err);
    return { ...FALLBACK, whatsappNumber: "" };
  }
}

export default async function ContactPage() {
  const c = await getContactData();
  const telHref = c.phone ? `tel:${c.phone.replace(/[^\d+]/g, "")}` : "";
  const mapSrc = c.location
    ? `https://maps.google.com/maps?q=${encodeURIComponent(c.location)}&output=embed`
    : "";

  return (
    <main className="min-h-screen bg-bg text-text pt-40 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        {c.heading && (
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-text mb-4">
              {c.heading}
            </h1>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Left Column - Contact Info */}
          <div className="space-y-8">
            {(c.title || c.intro) && (
              <div>
                {c.title && (
                  <h2 className="font-display text-2xl font-semibold text-text mb-4">
                    {c.title}
                  </h2>
                )}
                {c.intro && <p className="font-body text-text-muted mb-6">{c.intro}</p>}
              </div>
            )}

            {/* Contact Details */}
            <div className="space-y-6">
              {/* Email */}
              {c.email && (
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/15 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-body font-semibold text-text mb-1">Email</h3>
                    <a
                      href={`mailto:${c.email}`}
                      className="font-body text-text-muted hover:text-gold transition-colors"
                    >
                      {c.email}
                    </a>
                  </div>
                </div>
              )}

              {/* Phone */}
              {c.phone && (
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/15 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-body font-semibold text-text mb-1">Phone</h3>
                    <a
                      href={telHref}
                      className="font-body text-text-muted hover:text-gold transition-colors"
                    >
                      {c.phone}
                    </a>
                  </div>
                </div>
              )}

              {/* Social Media */}
              {c.socials.length > 0 && (
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gold/15 flex items-center justify-center flex-shrink-0">
                    <Music2 className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-body font-semibold text-text mb-1">Social Media</h3>
                    <div className="flex flex-wrap gap-4">
                      {c.socials.map((s, i) => {
                        const meta = SOCIAL_META[s.platform] ?? { label: s.platform, Icon: MessageCircle };
                        return (
                          <Link
                            key={`${s.platform}-${i}`}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 font-body text-text-muted hover:text-gold transition-colors"
                          >
                            <meta.Icon className="w-4 h-4" />
                            {meta.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Map */}
            {mapSrc && (
              <div className="mt-8">
                <div className="bg-surface rounded-xl border border-border h-64 w-full overflow-hidden">
                  <iframe
                    src={mapSrc}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Map: ${c.location}`}
                  ></iframe>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Contact Form, or WhatsApp until the form is set up */}
          <div className="bg-surface rounded-2xl border border-border p-6 md:p-8">
            {c.formTitle && (
              <h2 className="font-display text-2xl font-semibold text-text mb-6">{c.formTitle}</h2>
            )}

            {c.accessKey ? (
              <ContactForm
                accessKey={c.accessKey}
                subject={c.emailSubject}
                successMessage={c.successMessage}
                errorMessage={c.errorMessage}
              />
            ) : c.whatsappNumber ? (
              <a
                href={`https://wa.me/${c.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-gold hover:bg-gold-muted text-bg font-body font-medium py-3 px-6 rounded-lg transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                {c.whatsappPrompt}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
