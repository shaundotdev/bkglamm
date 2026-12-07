import BookingWizard from './BookingWizard'
import { loadServices, loadSettings, payloadClient } from '@/lib/booking/data'

/**
 * Appointment booking: pick a service from the price list, a free time, and
 * leave contact details. Services are edited under Appointments · Services,
 * hours and text under Appointments · Settings. Used by /book (`standalone`)
 * and as a section of the home page.
 */
export default async function BookingSection({ standalone = false }: { standalone?: boolean }) {
  const payload = await payloadClient()
  const [{ hours, content }, services] = await Promise.all([
    loadSettings(payload),
    loadServices(payload),
  ])
  const Heading = standalone ? 'h1' : 'h2'

  return (
    <section
      id="book"
      className={`scroll-mt-24 relative overflow-hidden px-5 lg:px-10 pb-24 ${standalone ? 'pt-36' : 'pt-20'}`}
      // A warmer, deeper backdrop than the page so the white card stands out.
      style={{ background: 'linear-gradient(180deg, var(--surface) 0%, var(--surface-alt) 100%)' }}
    >
      {/* Gold glow concentrated behind the card */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 50% 62%, color-mix(in srgb, var(--gold-bright) 30%, transparent) 0%, transparent 72%)',
        }}
      />
      <div className="relative max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-8 space-y-3">
          {content.eyebrow && (
            <p
              className="text-[0.68rem] font-body tracking-[0.18em] uppercase"
              style={{ color: 'var(--gold-muted)' }}
            >
              {content.eyebrow}
            </p>
          )}
          {content.heading && (
            <Heading
              className="font-display font-normal leading-tight"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'var(--text)' }}
            >
              {content.heading}
            </Heading>
          )}
          {content.subtext && (
            <p className="font-body text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {content.subtext}
            </p>
          )}
        </div>

        {services.length === 0 ? (
          <p className="text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>
            Bookings open soon.
          </p>
        ) : (
          <BookingWizard
            services={services.map((s) => ({ ...s, id: String(s.id) }))}
            hours={hours}
            depositPercent={content.depositPercent}
            depositNote={content.depositNote}
            confirmationMessage={content.confirmationMessage}
          />
        )}
      </div>
    </section>
  )
}
