"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface SplitClip {
  videoUrl: string | null;
  posterUrl: string | null;
}

/**
 * Hero background: up to three portrait clips side by side.
 *
 * Built to stay light:
 * - Each panel shows its poster image first (optimised by next/image). The
 *   clip fades in over it only once it is actually playing.
 * - A clip's file is not requested until it is needed: video `src` is set by
 *   script, one clip at a time (the centre one first), so they don't compete
 *   for bandwidth with each other or with the rest of the page.
 * - On phones only the centre clip is shown and loaded.
 * - Clips pause while the hero is off screen or the tab is in the background.
 * - With reduced motion, Data Saver or a 2G connection, no video is loaded at
 *   all: the posters stay.
 */
export default function HeroSplit({ clips }: { clips: SplitClip[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [playing, setPlaying] = useState<boolean[]>(() => clips.map(() => false));
  const count = clips.length;
  // The middle clip: shown alone on phones, and loaded first everywhere.
  const centre = Math.floor((count - 1) / 2);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "")) return;

    const wide = window.matchMedia("(min-width: 640px)").matches;
    // Centre first, then the others left to right.
    const order = (wide ? clips.map((_, i) => i) : [centre]).sort((a, b) =>
      a === centre ? -1 : b === centre ? 1 : a - b,
    );
    const queue = order.filter((i) => clips[i]?.videoUrl);

    let inView = true;
    let cancelled = false;
    const started = new Set<number>();

    const tryPlay = (v: HTMLVideoElement) => {
      if (inView && !document.hidden) v.play().catch(() => {});
    };

    // Attach the next clip's source once the previous one can play (or after
    // a few seconds, so one slow clip doesn't hold up the rest).
    const loadNext = () => {
      if (cancelled) return;
      const i = queue.shift();
      if (i === undefined) return;
      const v = videoRefs.current[i];
      if (!v) return loadNext();
      started.add(i);
      let advanced = false;
      const advance = () => {
        if (advanced) return;
        advanced = true;
        loadNext();
      };
      v.addEventListener("canplay", () => { tryPlay(v); advance(); }, { once: true });
      v.addEventListener("error", advance, { once: true });
      setTimeout(advance, 4000);
      v.src = clips[i].videoUrl!;
      v.load();
    };

    const playAll = () => started.forEach((i) => { const v = videoRefs.current[i]; if (v) tryPlay(v); });
    const pauseAll = () => videoRefs.current.forEach((v) => v?.pause());

    // Start loading only once the hero is (nearly) on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          if (started.size === 0) loadNext();
          else playAll();
        } else pauseAll();
      },
      { rootMargin: "100px" },
    );
    io.observe(root);

    const onVisibility = () => (document.hidden ? pauseAll() : playAll());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      pauseAll();
    };
  }, [clips, centre]);

  const markPlaying = (i: number) =>
    setPlaying((p) => (p[i] ? p : p.map((v, j) => (j === i ? true : v))));

  return (
    <div
      ref={rootRef}
      className={cn(
        "absolute inset-0 grid gap-[3px] bg-bg",
        count === 3 ? "sm:grid-cols-3" : count === 2 ? "sm:grid-cols-2" : "",
      )}
      aria-hidden
    >
      {clips.map((clip, i) => (
        <div
          key={i}
          className={cn("relative overflow-hidden bg-surface-alt", i !== centre && "hidden sm:block")}
        >
          {clip.posterUrl && (
            <Image
              src={clip.posterUrl}
              alt=""
              fill
              priority={i === centre}
              sizes={`(max-width: 640px) 100vw, ${Math.round(100 / count)}vw`}
              className="object-cover"
            />
          )}
          {clip.videoUrl && (
            <video
              ref={(el) => {
                videoRefs.current[i] = el;
              }}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              onPlaying={() => markPlaying(i)}
              className={cn(
                "absolute inset-0 w-full h-full object-cover transition-opacity duration-700",
                playing[i] ? "opacity-100" : "opacity-0",
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
