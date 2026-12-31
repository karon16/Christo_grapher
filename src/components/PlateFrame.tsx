import type { PlateAspect } from "@/lib/types";
import { cn, getAspectClass } from "@/lib/utils";

interface PlateFrameProps {
  imageUrl?: string | null;
  alt: string;
  aspectRatio?: PlateAspect;
  plateNumber?: string;
  title?: string;
  location?: string;
  cameraNote?: string;
  priority?: boolean;
  className?: string;
  compact?: boolean;
}

/**
 * Renders either the real monochrome photograph or a restrained archival
 * darkroom paper frame (zero stock photos, zero gradients, zero shadows).
 */
export function PlateFrame({
  imageUrl,
  alt,
  aspectRatio = "3:2",
  plateNumber,
  title,
  location,
  cameraNote,
  priority = false,
  className,
  compact = false,
}: PlateFrameProps) {
  const aspectClass = getAspectClass(aspectRatio);

  if (imageUrl) {
    return (
      <div
        className={cn(
          "plate-image-wrap relative w-full overflow-hidden bg-[var(--plate-bg)]",
          aspectClass,
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          className="h-full w-full object-cover object-center grayscale contrast-[1.03]"
        />
      </div>
    );
  }

  // Archival paper plate placeholder (zero stock photos)
  const markInset = compact ? "inset-2.5" : "inset-4 md:inset-5";

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative w-full overflow-hidden bg-[var(--plate-bg)] rule-all",
        aspectClass,
        className
      )}
    >
      {/* Subtle inner crop registration corners */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute border-t border-l border-[var(--plate-mark)] h-3 w-3",
          compact ? "top-2.5 left-2.5" : "top-5 left-5"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute border-t border-r border-[var(--plate-mark)] h-3 w-3",
          compact ? "top-2.5 right-2.5" : "top-5 right-5"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute border-b border-l border-[var(--plate-mark)] h-3 w-3",
          compact ? "bottom-2.5 left-2.5" : "bottom-5 left-5"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute border-b border-r border-[var(--plate-mark)] h-3 w-3",
          compact ? "bottom-2.5 right-2.5" : "bottom-5 right-5"
        )}
      />

      {/* Hairline center composition guide */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute border border-dashed border-[var(--rule)] opacity-55",
          markInset
        )}
      />

      <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
        {plateNumber && (
          <p className={cn("meta-label", compact ? "text-[9px]" : "")}>
            {plateNumber}
          </p>
        )}
        {!compact && title && (
          <p className="mt-2 font-serif text-[20px] italic font-light text-[var(--ink-muted)] md:text-[24px]">
            {title}
          </p>
        )}
        {!compact && (
          <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[var(--ink-muted)] opacity-75">
            {location || "Archival Plate"} · {aspectRatio}
          </p>
        )}
        {compact && (
          <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.2em] text-[var(--ink-muted)] opacity-80">
            {aspectRatio}
          </p>
        )}
        {!compact && cameraNote && (
          <p className="mt-1 text-[9.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)] opacity-60">
            {cameraNote}
          </p>
        )}
      </div>
    </div>
  );
}
