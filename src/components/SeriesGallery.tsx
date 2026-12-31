"use client";

import { useState } from "react";
import type { Photo } from "@/lib/types";
import { padNumber } from "@/lib/utils";
import { PlateFrame } from "./PlateFrame";
import { Lightbox } from "./Lightbox";
import { Reveal } from "./Reveal";

function PlateCaption({ photo, index }: { photo: Photo; index: number }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="meta-label">
        {photo.plate_number || `PL. ${padNumber(index + 1)}`}
      </p>
      {photo.title && (
        <h3 className="font-sans text-[17px] font-bold tracking-[-0.015em] leading-snug text-[var(--ink)]">
          {photo.title}
        </h3>
      )}
      {photo.caption && (
        <p className="text-[13px] leading-[1.65] text-[var(--ink-muted)]">
          {photo.caption}
        </p>
      )}
      <p className="meta-label pt-1 opacity-80">
        {[photo.location, photo.captured_date, photo.camera_note]
          .filter(Boolean)
          .join(" · ")}
      </p>
    </div>
  );
}

export function SeriesGallery({
  photos,
  seriesTitle,
}: {
  photos: Photo[];
  seriesTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <div className="rule-t rule-b py-20 text-center">
        <p className="font-serif text-[24px] italic font-light text-[var(--ink-muted)]">
          Plates for this series are being sequenced.
        </p>
        <p className="meta-label mt-3">Upload frames anytime inside /admin</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-24 md:space-y-36 lg:space-y-44">
        {photos.map((photo, index) => {
          const layout = photo.layout_span || "wide-right";

          const imageButton = (
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Open plate ${photo.plate_number || padNumber(index + 1)}: ${
                photo.title || photo.alt_text
              }`}
              className="plate-trigger block w-full text-left cursor-zoom-in"
            >
              <PlateFrame
                imageUrl={photo.image_url}
                alt={photo.alt_text || photo.title || `Plate ${index + 1}`}
                aspectRatio={photo.aspect_ratio}
                plateNumber={photo.plate_number || `PL. ${padNumber(index + 1)}`}
                title={photo.title}
                location={photo.location}
                cameraNote={photo.camera_note}
                priority={index === 0}
              />
            </button>
          );

          return (
            <Reveal key={photo.id}>
              <figure className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8 items-end">
                {layout === "full" && (
                  <>
                    <div className="md:col-span-12">{imageButton}</div>
                    <figcaption className="md:col-span-5 lg:col-span-4 pt-2 rule-t">
                      <PlateCaption photo={photo} index={index} />
                    </figcaption>
                    <div className="hidden md:flex md:col-span-7 lg:col-span-8 justify-end self-start pt-2 rule-t">
                      <span className="folio-num">
                        {padNumber(index + 1)} / {padNumber(photos.length)}
                      </span>
                    </div>
                  </>
                )}

                {layout === "wide-left" && (
                  <>
                    <div className="md:col-span-8 lg:col-span-7">
                      {imageButton}
                    </div>
                    <figcaption className="md:col-span-4 lg:col-span-3 lg:col-start-9 md:pb-1 rule-t pt-4 md:border-t-0 md:pt-0">
                      <PlateCaption photo={photo} index={index} />
                    </figcaption>
                  </>
                )}

                {layout === "wide-right" && (
                  <>
                    <figcaption className="order-2 md:order-1 md:col-span-4 lg:col-span-3 md:pb-1 rule-t pt-4 md:border-t-0 md:pt-0">
                      <PlateCaption photo={photo} index={index} />
                    </figcaption>
                    <div className="order-1 md:order-2 md:col-span-8 lg:col-span-7 lg:col-start-6">
                      {imageButton}
                    </div>
                  </>
                )}

                {layout === "narrow-left" && (
                  <>
                    <div className="md:col-span-6 lg:col-span-5 lg:col-start-2">
                      {imageButton}
                    </div>
                    <figcaption className="md:col-span-5 lg:col-span-3 lg:col-start-8 md:pb-1 rule-t pt-4 md:border-t-0 md:pt-0">
                      <PlateCaption photo={photo} index={index} />
                    </figcaption>
                  </>
                )}

                {layout === "narrow-right" && (
                  <>
                    <figcaption className="order-2 md:order-1 md:col-span-5 lg:col-span-3 lg:col-start-2 md:pb-1 rule-t pt-4 md:border-t-0 md:pt-0">
                      <PlateCaption photo={photo} index={index} />
                    </figcaption>
                    <div className="order-1 md:order-2 md:col-span-6 lg:col-span-5 lg:col-start-7">
                      {imageButton}
                    </div>
                  </>
                )}

                {layout === "center" && (
                  <>
                    <div className="md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-3">
                      {imageButton}
                    </div>
                    <figcaption className="md:col-span-6 md:col-start-2 lg:col-span-5 lg:col-start-3 pt-2 rule-t">
                      <PlateCaption photo={photo} index={index} />
                    </figcaption>
                    <div className="hidden md:flex md:col-span-4 lg:col-span-3 justify-end pt-2 rule-t">
                      <span className="folio-num">
                        {padNumber(index + 1)} / {padNumber(photos.length)}
                      </span>
                    </div>
                  </>
                )}
              </figure>
            </Reveal>
          );
        })}
      </div>

      <Lightbox
        photos={photos}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
        seriesTitle={seriesTitle}
      />
    </>
  );
}
