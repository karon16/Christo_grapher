"use client";

import { useState } from "react";
import Link from "next/link";
import type { Photo, Series } from "@/lib/types";
import { padNumber } from "@/lib/utils";
import { PlateFrame } from "./PlateFrame";
import { Lightbox } from "./Lightbox";
import { Reveal } from "./Reveal";

export function SelectedWorksViewer({
  photos,
  seriesMap,
}: {
  photos: Photo[];
  seriesMap: Record<string, Pick<Series, "title" | "slug">>;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <div className="rule-t rule-b py-24 text-center">
        <p className="font-serif text-[26px] italic font-light text-[var(--ink-muted)]">
          No plates marked as Selected Works yet.
        </p>
        <p className="meta-label mt-3">
          Toggle “Selected Works” on any plate inside /admin
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-28 md:space-y-44">
        {photos.map((photo, idx) => {
          const parentSeries = photo.series_id
            ? seriesMap[photo.series_id]
            : undefined;

          return (
            <Reveal key={photo.id}>
              <article className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
                {/* Folio rail */}
                <div className="flex items-baseline justify-between md:col-span-2 md:flex-col md:justify-start md:gap-2">
                  <span className="folio-num">
                    PLATE {padNumber(idx + 1)} / {padNumber(photos.length)}
                  </span>
                  {parentSeries && (
                    <Link
                      href={`/series/${parentSeries.slug}`}
                      className="editorial-link text-[12px] italic font-serif text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    >
                      {parentSeries.title}
                    </Link>
                  )}
                </div>

                {/* Single large plate */}
                <div className="md:col-span-10 lg:col-span-9">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Inspect ${photo.title || photo.alt_text}`}
                    className="plate-trigger block w-full text-left cursor-zoom-in"
                  >
                    <PlateFrame
                      imageUrl={photo.image_url}
                      alt={photo.alt_text || photo.title}
                      aspectRatio={photo.aspect_ratio}
                      plateNumber={`SELECTED ${padNumber(idx + 1)}`}
                      title={photo.title}
                      location={photo.location}
                      cameraNote={photo.camera_note}
                      priority={idx === 0}
                    />
                  </button>

                  <div className="mt-5 grid grid-cols-1 gap-4 rule-t pt-4 md:grid-cols-12">
                    <div className="md:col-span-6">
                      <h2 className="font-sans text-[22px] font-bold tracking-[-0.02em] leading-tight text-[var(--ink)] md:text-[26px]">
                        {photo.title || `Plate ${padNumber(idx + 1)}`}
                      </h2>
                      {photo.caption && (
                        <p className="mt-2 max-w-lg text-[13px] leading-[1.65] text-[var(--ink-muted)]">
                          {photo.caption}
                        </p>
                      )}
                    </div>
                    <div className="md:col-span-6 md:text-right">
                      <p className="meta-label">
                        {[photo.location, photo.captured_date, photo.camera_note]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      <Lightbox
        photos={photos}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
        seriesTitle="Selected Works"
      />
    </>
  );
}
