"use client";

import { useState, useEffect, useCallback, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Slide {
  url: string;
  alt: string;
}

interface CardStackCarouselProps {
  slides: Slide[];
  autoPlayInterval?: number;
  className?: string;
  sizes?: string;
  /** Load the first image eagerly (above the fold). */
  priority?: boolean;
}

// Where a card rests, by its place in the stack relative to the front card.
const FRONT = "translateX(0) rotate(0deg) scale(1)";
const RIGHT = "translateX(16%) rotate(6deg) scale(0.92)";   // next card
const LEFT  = "translateX(-16%) rotate(-6deg) scale(0.92)"; // previous card
const BACK  = "translateX(0) rotate(0deg) scale(0.86)";     // hidden behind

// A stack of portrait cards. The front card shows in full; the next and
// previous cards sit tilted behind it so their corners show on either side.
// Every few seconds the front card is shuffled to the back. Pauses while
// hovered or focused; never moves on its own with reduced motion.
export default function CardStackCarousel({
  slides,
  autoPlayInterval = 5000,
  className = "",
  sizes = "(max-width: 768px) 75vw, 420px",
  priority = false,
}: CardStackCarouselProps) {
  const count = slides.length;
  const [current, setCurrent] = useState(0);
  // The card that just left the front, and how many shuffles have happened
  // (alternates the animation name so it replays every time).
  const [leaving, setLeaving] = useState<{ idx: number; step: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const goTo = useCallback(
    (target: number) => {
      const t = ((target % count) + count) % count;
      if (t === current) return;
      setLeaving((l) => ({ idx: current, step: (l?.step ?? 0) + 1 }));
      setCurrent(t);
    },
    [count, current],
  );
  const next = useCallback(() => goTo(current + 1), [goTo, current]);
  const prev = () => goTo(current - 1);

  useEffect(() => {
    if (paused || reducedMotion || count < 2) return;
    const id = setInterval(next, autoPlayInterval);
    return () => clearInterval(id);
  }, [paused, reducedMotion, count, next, autoPlayInterval]);

  if (count === 0) return null;

  // Rest position and stacking order for each card.
  const place = (idx: number) => {
    const offset = (idx - current + count) % count;
    if (offset === 0) return { transform: FRONT, z: 30, opacity: 1, side: 0 };
    if (offset === 1) return { transform: RIGHT, z: 20, opacity: 1, side: 1 };
    if (offset === count - 1) return { transform: LEFT, z: 20, opacity: 1, side: -1 };
    return { transform: BACK, z: 10, opacity: 0, side: 0 };
  };

  return (
    <div
      className={cn("w-full", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {/* Square stage; each card is a 4:5 portrait centred in it, leaving room
          on both sides for the tilted cards behind. */}
      <div className="relative w-full aspect-square">
        {slides.map((slide, idx) => {
          const p = place(idx);
          const isLeaving = !reducedMotion && leaving?.idx === idx && idx !== current;
          // The leaving card flies further out to its side, drops behind, then settles.
          const fly = p.side < 0
            ? "translateX(-58%) rotate(-12deg) scale(0.96)"
            : "translateX(58%) rotate(12deg) scale(0.96)";
          const style: CSSProperties & Record<string, string | number> = {
            transform: p.transform,
            zIndex: p.z,
            opacity: p.opacity,
            "--rest": p.transform,
            "--fly": fly,
            ...(isLeaving && {
              animation: `${leaving!.step % 2 ? "stack-shuffle-a" : "stack-shuffle-b"} 900ms cubic-bezier(.4,0,.2,1)`,
            }),
          };
          const clickable = p.side !== 0;

          return (
            <div
              key={idx}
              className={cn(
                "absolute top-[5%] left-[14%] w-[72%] h-[90%] origin-bottom rounded-2xl overflow-hidden",
                "shadow-[0_18px_40px_-12px_rgba(58,38,24,0.35)]",
                !reducedMotion && "transition-[transform,opacity] duration-700 ease-[cubic-bezier(.4,0,.2,1)]",
                clickable && "cursor-pointer",
              )}
              style={{ ...style, background: "var(--surface)", border: "1px solid var(--border)" }}
              onClick={clickable ? () => (p.side > 0 ? next() : prev()) : undefined}
              aria-hidden={idx !== current}
            >
              <Image
                src={slide.url}
                alt={slide.alt}
                fill
                priority={priority && idx === 0}
                className="object-cover"
                sizes={sizes}
              />
              {/* Cards behind the front one are slightly dimmed. */}
              <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-700"
                style={{ background: "var(--text)", opacity: idx === current ? 0 : 0.12 }}
              />
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            onClick={prev}
            className="rounded-full p-2 transition-colors text-text-muted hover:text-text border border-border hover:border-gold"
            aria-label="Previous image"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goTo(idx)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  idx === current ? "w-5 bg-gold-bright" : "w-1.5 bg-text/25 hover:bg-text/45",
                )}
                aria-label={`Show image ${idx + 1} of ${count}`}
                aria-current={idx === current}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="rounded-full p-2 transition-colors text-text-muted hover:text-text border border-border hover:border-gold"
            aria-label="Next image"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
