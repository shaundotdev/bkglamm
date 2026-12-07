import ErrorActions from "@/components/ui/ErrorActions";

export default function NotFound() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
      style={{ background: "var(--bg)" }}
    >
      {/* Ambient gold glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: "400px", height: "400px",
          background: "radial-gradient(circle, color-mix(in srgb, var(--gold-bright) 14%, transparent) 0%, transparent 70%)",
          borderRadius: "50%",
        }}
      />

      <div className="relative z-10 space-y-6">
        <p className="font-display font-light leading-none select-none" style={{ fontSize: "8rem", color: "var(--border)" }}>
          404
        </p>
        <h1 className="font-display text-3xl font-normal" style={{ color: "var(--text)" }}>
          Page not found
        </h1>
        <p className="font-body text-base leading-relaxed max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <ErrorActions />
      </div>
    </main>
  );
}