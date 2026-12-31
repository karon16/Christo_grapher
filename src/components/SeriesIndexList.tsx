"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { SeriesWithCount } from "@/lib/types";
import { cn, formatFrameCount, padNumber } from "@/lib/utils";
import { PlateFrame } from "./PlateFrame";

export function SeriesIndexList({
  series,
  showSubtitles = true,
}: {
  series: SeriesWithCount[];
  showSubtitles?: boolean;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(
    series[0]?.id ?? null
  );
  const activeSeries =
    series.find((s) => s.id === hoveredId) ?? series[0] ?? null;

  if (series.length === 0) {
    return (
      <div className="rule-t rule-b py-12 text-center">
        <p className="meta-label">No series published yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10 items-start">
      {/* Contents Table */}
      <div className="lg:col-span-8 rule-t">
        {series.map((item, idx) => {
          const isActive = activeSeries?.id === item.id;
          const displayFrames =
            item.photo_count > 0 ? item.photo_count : item.expected_frame_count;

          return (
            <Link
              key={item.id}
              href={`/series/${item.slug}`}
              onMouseEnter={() => setHoveredId(item.id)}
              onFocus={() => setHoveredId(item.id)}
              className="group block rule-b py-7 md:py-9 transition-colors"
            >
              <div className="grid grid-cols-12 items-baseline gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <span
                    className={cn(
                      "folio-num transition-colors",
                      isActive ? "text-[var(--ink)]" : "text-[var(--ink-muted)]"
                    )}
                  >
                    {padNumber(idx + 1)}
                  </span>
                </div>

                <div className="col-span-10 sm:col-span-7">
                  <h3
                    className={cn(
                      "font-sans text-[24px] font-bold leading-[1.12] tracking-[-0.025em] transition-transform duration-300 md:text-[32px] lg:text-[36px]",
                      isActive
                        ? "text-[var(--ink)] md:translate-x-1.5"
                        : "text-[var(--ink)]/85 group-hover:text-[var(--ink)]"
                    )}
                  >
                    {item.title}
                  </h3>
                  {showSubtitles && item.subtitle && (
                    <p className="mt-2 text-[13px] leading-[1.6] text-[var(--ink-muted)]">
                      {item.subtitle}
                    </p>
                  )}
                </div>

                <div className="col-span-10 col-start-3 sm:col-span-4 sm:col-start-auto flex flex-wrap items-baseline sm:justify-end gap-x-4 gap-y-1">
                  <span className="meta-label">
                    {item.location} · {item.year}
                  </span>
                  <span className="meta-label text-[var(--ink)]">
                    {formatFrameCount(displayFrames)}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Hover Cover Preview Column (Desktop) */}
      <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28">
        {activeSeries && (
          <Link
            href={`/series/${activeSeries.slug}`}
            aria-label={`Open ${activeSeries.title}`}
            className="block plate-trigger"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="meta-label">Preview Plate</span>
              <span className="folio-num">
                {padNumber(
                  series.findIndex((s) => s.id === activeSeries.id) + 1
                )}{" "}
                / {padNumber(series.length)}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSeries.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <PlateFrame
                  imageUrl={activeSeries.preview_image_url}
                  alt={activeSeries.preview_image_alt}
                  aspectRatio="4:5"
                  plateNumber={`SERIES ${padNumber(
                    series.findIndex((s) => s.id === activeSeries.id) + 1
                  )}`}
                  title={activeSeries.title}
                  location={`${activeSeries.location} · ${activeSeries.year}`}
                  compact={false}
                />
              </motion.div>
            </AnimatePresence>

            <div className="mt-3 flex items-baseline justify-between gap-4 rule-t pt-3">
              <p className="font-serif text-[17px] italic text-[var(--ink)] truncate">
                {activeSeries.title}
              </p>
              <span className="meta-label shrink-0">View →</span>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
