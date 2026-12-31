"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Photo } from "@/lib/types";
import { padNumber } from "@/lib/utils";
import { PlateFrame } from "./PlateFrame";

interface LightboxProps {
  photos: Photo[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  seriesTitle?: string;
}

export function Lightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
  seriesTitle,
}: LightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const total = photos.length;
  const current = isOpen ? photos[activeIndex!] : null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onChangeIndex((activeIndex! + 1) % total);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onChangeIndex((activeIndex! - 1 + total) % total);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, activeIndex, total, onClose, onChangeIndex]);

  const goPrev = () => onChangeIndex((activeIndex! - 1 + total) % total);
  const goNext = () => onChangeIndex((activeIndex! + 1) % total);

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={current.title || current.alt_text || "Photograph lightbox"}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--overlay)] text-[var(--overlay-ink)]"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            if (Math.abs(delta) > 50) {
              if (delta < 0) goNext();
              else goPrev();
            }
            touchStartX.current = null;
          }}
        >
      {/* Top Bar */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--overlay-rule)] px-6 md:px-12">
        <div className="flex items-center gap-4 min-w-0">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--overlay-muted)] tabular-nums">
            {padNumber(activeIndex! + 1)} / {padNumber(total)}
          </span>
          {seriesTitle && (
            <>
              <span className="text-[var(--overlay-rule)]">·</span>
              <span className="truncate font-serif text-[17px] italic text-[var(--overlay-ink)]">
                {seriesTitle}
              </span>
            </>
          )}
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[var(--overlay-muted)] transition-colors hover:text-[var(--overlay-ink)] cursor-pointer"
        >
          <span className="hidden sm:inline">Close</span>
          <X size={18} strokeWidth={1.3} />
        </button>
      </div>

      {/* Main Plate Area */}
      <div className="relative flex flex-1 items-center justify-center px-4 py-6 md:px-20 md:py-10 overflow-hidden">
        {total > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photograph"
            className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 items-center justify-center p-3 text-[var(--overlay-muted)] transition-colors hover:text-[var(--overlay-ink)] cursor-pointer"
          >
            <ArrowLeft size={20} strokeWidth={1.2} />
          </button>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.992 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.992 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-full w-full max-w-[1160px] items-center justify-center"
          >
            {current.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.image_url}
                alt={current.alt_text || current.title || "Monochrome photograph"}
                className="max-h-[calc(100vh-195px)] w-auto max-w-full object-contain grayscale contrast-[1.03]"
              />
            ) : (
              <div className="w-full max-w-[780px] [--plate-bg:#181816] [--ink-muted:#a39f95] [--rule:rgba(242,239,232,0.18)] [--plate-mark:rgba(242,239,232,0.28)]">
                <PlateFrame
                  alt={current.alt_text || current.title}
                  aspectRatio={current.aspect_ratio}
                  plateNumber={current.plate_number}
                  title={current.title}
                  location={current.location}
                  cameraNote={current.camera_note}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {total > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photograph"
            className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 items-center justify-center p-3 text-[var(--overlay-muted)] transition-colors hover:text-[var(--overlay-ink)] cursor-pointer"
          >
            <ArrowRight size={20} strokeWidth={1.2} />
          </button>
        )}
      </div>

      {/* Bottom Caption & Controls */}
      <div className="shrink-0 border-t border-[var(--overlay-rule)] px-6 py-5 md:px-12">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-[var(--overlay-muted)] tabular-nums">
              {[
                current.plate_number,
                current.location,
                current.captured_date,
                current.camera_note,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {current.title && (
              <p className="mt-1.5 font-sans text-[18px] font-bold tracking-[-0.015em] leading-tight text-[var(--overlay-ink)]">
                {current.title}
              </p>
            )}
            {current.caption && (
              <p className="mt-1 max-w-2xl text-[13px] leading-[1.6] text-[var(--overlay-muted)]">
                {current.caption}
              </p>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center gap-6 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[var(--overlay-muted)] hover:text-[var(--overlay-ink)] cursor-pointer"
              >
                <ArrowLeft size={14} strokeWidth={1.3} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[var(--overlay-muted)] hover:text-[var(--overlay-ink)] cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight size={14} strokeWidth={1.3} />
              </button>
            </div>
          )}
        </div>
      </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
