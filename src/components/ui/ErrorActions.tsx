import Link from "next/link";

/**
 * The two ways out of an error or empty page: book an appointment, or go
 * home. Used by the 404 page, the error page and empty states.
 */
export default function ErrorActions({
  className = "",
  showHome = true,
}: {
  className?: string;
  showHome?: boolean;
}) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 pt-2 ${className}`}>
      <Link
        href="/book"
        className="font-body text-[0.75rem] tracking-[0.1em] uppercase font-medium px-6 py-3 rounded-full bg-brown hover:bg-brown-dark text-on-brown transition-colors"
      >
        Book an appointment
      </Link>
      {showHome && (
        <Link href="/" className="btn-gold-outline">
          Go home
        </Link>
      )}
    </div>
  );
}
