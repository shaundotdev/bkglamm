"use client";

import { useEffect } from "react";
import ErrorActions from "@/components/ui/ErrorActions";

// Shown when a page fails to load (e.g. the database can't be reached).
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
      style={{ background: "var(--bg)" }}
    >
      <div
        className="absolute pointer-events-none"
        style={{
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, color-mix(in srgb, var(--gold-bright) 14%, transparent) 0%, transparent 70%)",
          borderRadius: "50%",
        }}
      />
      <div className="relative z-10 space-y-6">
        <h1 className="font-display text-3xl font-normal" style={{ color: "var(--text)" }}>
          Something went wrong
        </h1>
        <p className="font-body text-base leading-relaxed max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
          This page didn&rsquo;t load properly. Try again, or carry on from the home page.
        </p>
        <button
          type="button"
          onClick={reset}
          className="font-body text-sm underline underline-offset-4 text-text-muted hover:text-text transition-colors"
        >
          Try again
        </button>
        <ErrorActions />
      </div>
    </main>
  );
}
