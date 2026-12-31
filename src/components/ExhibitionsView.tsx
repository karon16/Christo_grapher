"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Exhibition } from "@/lib/types";
import { cn, formatSafeUrl, padNumber } from "@/lib/utils";
import { PlateFrame } from "./PlateFrame";
import { Reveal } from "./Reveal";

const FILTERS = [
  "All",
  "Solo Exhibition",
  "Group Exhibition",
  "Screening",
  "Publication",
] as const;

export function ExhibitionsView({
  exhibitions,
}: {
  exhibitions: Exhibition[];
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const filtered =
    filter === "All"
      ? exhibitions
      : exhibitions.filter((item) => item.type === filter);

  return (
    <div>
      {/* Minimal filter tabs */}
      <div className="mb-12 flex flex-wrap items-center gap-x-7 gap-y-3 rule-b pb-4">
        {FILTERS.map((item) => {
          const count =
            item === "All"
              ? exhibitions.length
              : exhibitions.filter((e) => e.type === item).length;
          if (item !== "All" && count === 0) return null;

          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={cn(
                "text-[10.5px] uppercase tracking-[0.2em] transition-colors cursor-pointer",
                filter === item
                  ? "text-[var(--ink)] underline underline-offset-8 decoration-1"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              {item} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rule-b py-20 text-center">
          <p className="font-serif text-[24px] italic font-light text-[var(--ink-muted)]">
            No exhibition entries listed yet.
          </p>
          <p className="meta-label mt-3">
            Add exhibitions, screenings, and publications inside /admin
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--rule)] rule-b">
          {filtered.map((item, idx) => {
            const extUrl = formatSafeUrl(item.external_url);

            return (
              <Reveal key={item.id}>
                <article className="grid grid-cols-1 gap-8 py-12 md:grid-cols-12 md:py-16 items-start">
                  {/* Year / status rail */}
                  <div className="md:col-span-3 flex flex-row md:flex-col justify-between gap-2">
                    <div>
                      <p className="font-sans text-[28px] font-bold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                        {item.year}
                      </p>
                      <p className="meta-label mt-2">{item.dates_label || item.year}</p>
                    </div>
                    <div className="md:mt-4">
                      <span className="inline-block border border-[var(--rule-strong)] px-2.5 py-1 text-[9.5px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                        {item.status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="md:col-span-6">
                    <p className="meta-label">
                      {padNumber(idx + 1)} · {item.type}
                    </p>
                    <h2 className="mt-2 font-sans text-[24px] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--ink)] md:text-[30px]">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-[13.5px] text-[var(--ink-secondary)]">
                      {[item.venue, item.city, item.country]
                        .filter(Boolean)
                        .join(" — ")}
                    </p>
                    {item.description && (
                      <p className="mt-5 max-w-xl text-[14px] leading-[1.75] text-[var(--ink-muted)]">
                        {item.description}
                      </p>
                    )}
                    {extUrl && (
                      <a
                        href={extUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-6 inline-flex items-center gap-1.5 editorial-link text-[11px] uppercase tracking-[0.18em] text-[var(--ink)]"
                      >
                        <span>Exhibition Information</span>
                        <ArrowUpRight size={13} strokeWidth={1.3} />
                      </a>
                    )}
                  </div>

                  {/* Optional exhibition plate */}
                  <div className="md:col-span-3">
                    <PlateFrame
                      imageUrl={item.image_url}
                      alt={item.image_alt || `${item.title} installation view`}
                      aspectRatio="4:5"
                      plateNumber={`EX. ${padNumber(idx + 1)}`}
                      compact
                    />
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
