"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { HeroSlide } from "@/lib/types";
import { cn, padNumber } from "@/lib/utils";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DEFAULT_INTERVAL_MS = 12000; // 12 seconds (within 10–15s)

export function HeroSlideshow({
  slides,
  intervalMs = DEFAULT_INTERVAL_MS,
}: {
  slides: HeroSlide[];
  intervalMs?: number;
}) {
  const validSlides = slides.filter((s) => Boolean(s.image_url)).slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (validSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % validSlides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [validSlides.length, intervalMs]);

  // Preload subsequent hero slides so transitions never flash
  useEffect(() => {
    if (validSlides.length <= 1) return;
    validSlides.forEach((slide) => {
      if (!slide.image_url) return;
      const img = new Image();
      img.src = slide.image_url;
    });
  }, [validSlides]);

  const safeIndex =
    validSlides.length > 0 ? activeIndex % validSlides.length : 0;
  const current = validSlides[safeIndex] ?? null;

  return (
    <>
      <div className="absolute inset-0 overflow-hidden bg-[#151513]">
        <AnimatePresence mode="sync" initial={false}>
          {current ? (
            <motion.img
              key={`${current.image_url}-${safeIndex}`}
              src={current.image_url!}
              alt={current.alt_text || "Monochrome street photograph"}
              initial={{ opacity: 0, scale: 1.035 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: CALM_EASE }}
              loading="eager"
              decoding="sync"
              className="absolute inset-0 h-full w-full object-cover object-center grayscale contrast-[1.06]"
            />
          ) : (
            <motion.div
              key="hero-empty"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 1 }}
              className="relative h-full w-full bg-[#181816]"
            >
              <span className="pointer-events-none absolute top-24 left-8 h-5 w-5 border-t border-l border-white/20 md:left-16" />
              <span className="pointer-events-none absolute top-24 right-8 h-5 w-5 border-t border-r border-white/20 md:right-16" />
              <span className="pointer-events-none absolute bottom-10 left-8 h-5 w-5 border-b border-l border-white/20 md:left-16" />
              <span className="pointer-events-none absolute bottom-10 right-8 h-5 w-5 border-b border-r border-white/20 md:right-16" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal hairline slide switcher (shown when 2–3 images exist) */}
      {validSlides.length > 1 && (
        <div
          aria-label="Hero slide controls"
          className="absolute top-24 right-6 z-20 flex items-center gap-3 md:top-28 md:right-12 lg:right-16"
        >
          {validSlides.map((_, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show hero image ${idx + 1} of ${validSlides.length}`}
                aria-current={isActive ? "true" : undefined}
                className="group flex items-center gap-2 py-1 cursor-pointer"
              >
                <span
                  className={cn(
                    "text-[10px] tracking-[0.18em] tabular-nums transition-colors",
                    isActive
                      ? "text-white"
                      : "text-white/50 group-hover:text-white/85"
                  )}
                >
                  {padNumber(idx + 1)}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-[1px] transition-all duration-500",
                    isActive
                      ? "w-7 bg-white"
                      : "w-3 bg-white/40 group-hover:bg-white/75"
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
