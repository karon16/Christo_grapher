"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { SeriesWithCount } from "@/lib/types";
import { cn, formatFrameCount, padNumber } from "@/lib/utils";

export function SeriesSlider({ series }: { series: SeriesWithCount[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(series.length > 1);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState, series.length]);

  const scrollByCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>("[data-slider-card]");
    const step = firstCard ? firstCard.offsetWidth + 24 : el.clientWidth * 0.7;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  if (series.length === 0) {
    return (
      <div className="rule-t rule-b py-12 text-center">
        <p className="meta-label">No series published yet.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header row with bold serif title & slider arrow controls */}
      <div className="mb-10 flex items-end justify-between gap-6 md:mb-12">
        <div>
          <p className="folio-num">02 / Index</p>
          <h2 className="mt-2 font-sans text-[36px] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--ink)] md:text-[48px]">
            Series
          </h2>
        </div>

        <div className="flex items-center gap-6">
          <Link
            href="/index"
            className="hidden sm:inline-block editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            All ({padNumber(series.length)}) →
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Previous series"
              className="flex h-11 w-11 items-center justify-center border border-[var(--rule-strong)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
            >
              <ArrowLeft size={16} strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Next series"
              className="flex h-11 w-11 items-center justify-center border border-[var(--rule-strong)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
            >
              <ArrowRight size={16} strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Card Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar scroll-smooth"
      >
        {series.map((item, idx) => {
          const displayFrames =
            item.photo_count > 0 ? item.photo_count : item.expected_frame_count;
          const indexLabel = padNumber(idx + 1);

          return (
            <Link
              key={item.id}
              href={`/series/${item.slug}`}
              data-slider-card
              aria-label={`${indexLabel} — ${item.title}`}
              className="group relative block shrink-0 snap-start w-[80vw] sm:w-[46vw] md:w-[34vw] lg:w-[29vw] xl:w-[27vw] aspect-[4/5] overflow-hidden bg-[var(--plate-bg)] rule-all focus-visible:outline-1 focus-visible:outline-offset-2"
            >
              {/* Card Image or silent archival darkroom surface */}
              {item.preview_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.preview_image_url}
                  alt={item.preview_image_alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-center grayscale contrast-[1.04] transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="relative h-full w-full bg-[var(--plate-bg)]"
                >
                  <span className="pointer-events-none absolute top-5 left-5 h-3 w-3 border-t border-l border-[var(--plate-mark)]" />
                  <span className="pointer-events-none absolute top-5 right-5 h-3 w-3 border-t border-r border-[var(--plate-mark)]" />
                  <span className="pointer-events-none absolute bottom-5 left-5 h-3 w-3 border-b border-l border-[var(--plate-mark)]" />
                  <span className="pointer-events-none absolute bottom-5 right-5 h-3 w-3 border-b border-r border-[var(--plate-mark)]" />
                  <div className="pointer-events-none absolute inset-5 border border-dashed border-[var(--rule)] opacity-55" />
                </div>
              )}

              {/* Hover-only title & index reveal overlay */}
              <div
                className={cn(
                  "absolute inset-0 flex flex-col justify-between bg-black/62 p-7 text-white opacity-0 transition-opacity duration-350 ease-out",
                  "group-hover:opacity-100 group-focus-visible:opacity-100"
                )}
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/80 tabular-nums">
                  <span>{indexLabel}</span>
                  <span>{formatFrameCount(displayFrames)}</span>
                </div>

                <div>
                  <h3 className="font-sans text-[24px] font-bold leading-[1.1] tracking-[-0.025em] text-white md:text-[28px]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[10.5px] uppercase tracking-[0.2em] text-white/75">
                    {item.location} · {item.year}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end sm:hidden">
        <Link
          href="/index"
          className="editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          View All ({padNumber(series.length)}) →
        </Link>
      </div>
    </div>
  );
}
