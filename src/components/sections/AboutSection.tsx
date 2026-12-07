import { getPayload } from 'payload'
import config from '@payload-config'
import Image from 'next/image'
import Link from 'next/link'
import CardStackCarousel from '@/components/CardStackCarousel'

const FALLBACK = {
  hero: {
    eyebrow: 'Our story',
    headline: 'Beauty that sees you',
    subtext:
      "At bkglamm, beauty isn't about covering up — it's about showing up. Every client who walks through the door is met with the same thing: undivided attention, honest care, and hands that know what they're doing. No shortcuts. No settling. Just results that make you want to look in the mirror twice.",
    slides: [] as { url: string; alt: string }[],
  },
  mission: {
    label: 'This is only the beginning',
    statement:
      "Every client served is a lesson. Every booking is practice for something larger. The vision goes beyond a single chair in a single room. bkglamm is doing what it's always done — making people feel exactly like themselves, beautifully so.",
    pillars: [
      { title: 'Every client is a lesson', description: '' },
      { title: 'Every booking is for something larger', description: '' },
      { title: 'We make people feel exactly like themselves', description: '' },
    ],
  },
  stats: [
    { value: '2+', label: 'Years of experience' },
    { value: '100+', label: 'Clients' },
    { value: '2K+', label: 'Followers on social media' },
    { value: '30K+', label: 'Social media impressions' },
  ],
  team: { label: 'The people behind it', headline: 'Meet the team', members: [] },
  cta: {
    headline: 'Ready to become a bk babe?',
    subtext: 'Select your look and book today.',
    buttonLabel: 'Book now',
    buttonHref: '/book',
  },
}

// Carousel images in admin order. Falls back to the old single image while
// the Images field is still empty.
function toSlides(images: unknown, legacy: unknown, headline?: string | null) {
  const media = (Array.isArray(images) && images.length > 0 ? images : [legacy]).filter(
    (m): m is { url: string; alt?: string | null } =>
      typeof m === 'object' && !!m && !!(m as any).url,
  )
  return media.map((m) => ({ url: m.url, alt: m.alt || headline || 'bkglamm' }))
}

// What the admin saved is shown as is: a field left empty stays empty and
// its part of the page is hidden. FALLBACK is only used until the About
// page is saved for the first time, or if the database can't be reached.
async function getAboutData() {
  try {
    const payload = await getPayload({ config })
    const data = await payload.findGlobal({ slug: 'about-page', depth: 1 })
    if (!data?.updatedAt) return FALLBACK

    const list = (v: unknown) => (Array.isArray(v) ? v : [])
    return {
      hero: {
        eyebrow: data.hero?.eyebrow ?? '',
        headline: data.hero?.headline ?? '',
        subtext: data.hero?.subtext ?? '',
        slides: toSlides(data.hero?.images, data.hero?.image, data.hero?.headline),
      },
      mission: {
        label: data.mission?.label ?? '',
        statement: data.mission?.statement ?? '',
        pillars: list(data.mission?.pillars),
      },
      stats: list(data.stats),
      team: {
        label: data.team?.label ?? '',
        headline: data.team?.headline ?? '',
        members: list(data.team?.members),
      },
      cta: {
        headline: data.cta?.headline ?? '',
        subtext: data.cta?.subtext ?? '',
        buttonLabel: data.cta?.buttonLabel ?? '',
        buttonHref: data.cta?.buttonHref || '/book',
      },
    }
  } catch {
    return FALLBACK
  }
}

/**
 * Everything on the About page, edited in About page in the admin. Used by
 * /about (`standalone`: room for the navbar, the headline is the page's h1)
 * and as a section of the home page.
 */
export default async function AboutSection({ standalone = false }: { standalone?: boolean }) {
  const { hero, mission, stats, team, cta } = await getAboutData()
  const Headline = standalone ? 'h1' : 'h2'

  // Each part below the hero draws a divider line on top of itself.
  const statsSection = stats.length > 0 && (
    <section className="py-16 px-6 lg:px-10" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat: any, i: number) => (
          <div key={i} className="space-y-1 text-center md:text-left">
            <p
              className="font-display text-4xl md:text-5xl font-normal"
              style={{ color: 'var(--gold)' }}
            >
              {stat.value}
            </p>
            <p className="font-body text-sm tracking-wide" style={{ color: 'var(--text-muted)' }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  )

  const missionSection = (mission.label || mission.statement || mission.pillars.length > 0) && (
    <section className="py-24 px-6 lg:px-10" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-start">
        <div className="space-y-4">
          {mission.label && (
            <p
              className="text-[0.68rem] font-body tracking-[0.18em] uppercase"
              style={{ color: 'var(--gold-muted)' }}
            >
              {mission.label}
            </p>
          )}
          {mission.statement && (
            <blockquote
              className="font-display font-normal leading-snug"
              style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', color: 'var(--text)' }}
            >
              “{mission.statement}”
            </blockquote>
          )}
        </div>

        {/* Pillar cards — hover via CSS class .card-warm */}
        <div className="space-y-4">
          {(mission.pillars as any[]).map((pillar: any, i: number) => (
            <div key={i} className="card-warm p-5 space-y-1.5">
              <p className="font-body text-sm font-medium" style={{ color: 'var(--gold)' }}>
                {pillar.title}
              </p>
              {pillar.description && (
                <p
                  className="font-body text-sm leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {pillar.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )

  const teamSection = team.members.length > 0 && (
    <section className="py-24 px-6 lg:px-10" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="max-w-5xl mx-auto space-y-16">
        <div className="space-y-3">
          {team.label && (
            <p
              className="text-[0.68rem] font-body tracking-[0.18em] uppercase"
              style={{ color: 'var(--gold-muted)' }}
            >
              {team.label}
            </p>
          )}
          {team.headline && (
            <h2
              className="font-display font-normal"
              style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: 'var(--text)' }}
            >
              {team.headline}
            </h2>
          )}
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
          {team.members.map((member: any, i: number) => (
            <div key={i} className="space-y-4">
              <div
                className="relative aspect-[4/5] rounded-2xl overflow-hidden"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                {member.photo?.url ? (
                  <Image
                    src={member.photo.url}
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span
                      className="font-display text-4xl"
                      style={{ color: 'var(--border-light)' }}
                    >
                      {member.name?.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-0.5 px-1">
                <p className="font-body text-sm font-medium" style={{ color: 'var(--text)' }}>
                  {member.name}
                </p>
                {member.role && (
                  <p
                    className="font-body text-xs tracking-wide"
                    style={{ color: 'var(--gold-muted)' }}
                  >
                    {member.role}
                  </p>
                )}
                {member.bio && (
                  <p
                    className="font-body text-xs leading-relaxed pt-1"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {member.bio}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )

  const ctaSection = (cta.headline || cta.subtext || cta.buttonLabel) && (
    <section
      className="py-32 px-6 text-center relative overflow-hidden"
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, color-mix(in srgb, var(--gold-bright) 12%, transparent) 0%, transparent 70%)',
        }}
      />
      <div className="relative max-w-lg mx-auto space-y-6">
        {cta.headline && (
          <h2
            className="font-display font-normal"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--text)' }}
          >
            {cta.headline}
          </h2>
        )}
        {cta.subtext && (
          <p className="font-body text-base" style={{ color: 'var(--text-muted)' }}>
            {cta.subtext}
          </p>
        )}
        {cta.buttonLabel && (
          <div className="pt-2">
            {/* btn-gold-outline — pure CSS hover, no JS needed */}
            <Link href={cta.buttonHref} className="btn-gold-outline">
              {cta.buttonLabel}
            </Link>
          </div>
        )}
      </div>
    </section>
  )

  return (
    <div id="about" className="scroll-mt-24">
      {/* ── Hero ── */}
      {/* Two columns from md up: text on the left, portrait carousel on the
          right. Stacks on phones, and the text spans the row without images. */}
      <section
        className={`${standalone ? 'pt-40' : 'pt-24'} pb-20 px-6 lg:px-10 max-w-6xl mx-auto`}
      >
        <div
          className={`grid gap-12 md:gap-16 items-center ${hero.slides.length > 0 ? 'md:grid-cols-2' : ''}`}
        >
          <div className="space-y-6 max-w-xl">
            {hero.eyebrow && (
              <p
                className="text-[0.68rem] font-body tracking-[0.18em] uppercase"
                style={{ color: 'var(--gold-muted)' }}
              >
                {hero.eyebrow}
              </p>
            )}
            {hero.headline && (
              <Headline
                className="font-display font-normal leading-[1.05] tracking-tight"
                style={{ fontSize: 'clamp(2.8rem, 5.5vw, 4.5rem)', color: 'var(--text)' }}
              >
                {hero.headline}
              </Headline>
            )}
            {hero.subtext && (
              <p
                className="font-body text-lg leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {hero.subtext}
              </p>
            )}
          </div>

          {hero.slides.length > 0 && (
            <CardStackCarousel
              slides={hero.slides}
              className="max-w-md mx-auto md:max-w-none"
              sizes="(max-width: 768px) 75vw, 420px"
              priority={standalone}
            />
          )}
        </div>
      </section>

      {statsSection}
      {missionSection}
      {teamSection}
      {ctaSection}
    </div>
  )
}
