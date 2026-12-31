import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getSeriesBySlug } from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { SeriesGallery } from "@/components/SeriesGallery";
import { PageFallback } from "@/components/PageFallback";
import { formatFrameCount, padNumber } from "@/lib/utils";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { series } = await getSeriesBySlug(slug);
  if (!series) {
    return { title: "Series Not Found" };
  }
  return {
    title: series.title,
    description: series.essay || series.subtitle,
    openGraph: {
      title: `${series.title} — Christopher BH`,
      description: series.essay || series.subtitle,
      images: series.cover_image_url ? [series.cover_image_url] : undefined,
    },
  };
}

async function SeriesDetailContent({ params }: PageProps) {
  await connection();
  const { slug } = await params;
  const { series, photos, allSeries, settings } = await getSeriesBySlug(slug);

  if (!series) {
    notFound();
  }

  const currentIdx = allSeries.findIndex((s) => s.id === series.id);
  const prevSeries = currentIdx > 0 ? allSeries[currentIdx - 1] : null;
  const nextSeries =
    currentIdx >= 0 && currentIdx < allSeries.length - 1
      ? allSeries[currentIdx + 1]
      : null;

  const displayCount =
    photos.length > 0 ? photos.length : series.expected_frame_count;

  return (
    <PortfolioShell settings={settings}>
      <article className="mx-auto max-w-[1440px] px-6 pt-12 md:px-12 md:pt-20 lg:px-16">
        {/* Top breadcrumb & folio */}
        <div className="flex flex-wrap items-center justify-between gap-4 rule-b pb-5">
          <Link
            href="/index"
            className="editorial-link meta-label hover:text-[var(--ink)]"
          >
            ← Back to Index
          </Link>
          <p className="folio-num">
            SERIES {padNumber(currentIdx + 1)} / {padNumber(allSeries.length)}
          </p>
        </div>

        {/* Series Header & Essay */}
        <header className="mt-14 mb-24 grid grid-cols-1 gap-10 md:mt-20 md:mb-32 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <p className="meta-label">
              {series.location} · {series.year} · {formatFrameCount(displayCount)}
            </p>
            <h1 className="mt-4 font-sans text-[42px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)] sm:text-[54px] lg:text-[68px]">
              {series.title}
            </h1>
            {series.subtitle && (
              <p className="mt-4 font-serif text-[22px] italic font-light text-[var(--ink-muted)] md:text-[26px]">
                {series.subtitle}
              </p>
            )}
          </div>

          <div className="md:col-span-4 md:col-start-9 md:self-end">
            {series.essay && (
              <p className="text-[14.5px] leading-[1.82] text-[var(--ink-secondary)]">
                {series.essay}
              </p>
            )}
            <p className="meta-label mt-6 opacity-75">
              Select any plate for full-screen inspection
            </p>
          </div>
        </header>

        {/* Editorial 12-Column Gallery */}
        <SeriesGallery photos={photos} seriesTitle={series.title} />

        {/* Prev / Next Series Navigation */}
        <nav
          aria-label="Series pagination"
          className="mt-28 md:mt-40 grid grid-cols-1 gap-8 rule-t pt-12 sm:grid-cols-2"
        >
          <div>
            {prevSeries ? (
              <Link
                href={`/series/${prevSeries.slug}`}
                className="group block"
              >
                <p className="meta-label">← Previous Series</p>
                <p className="mt-2 font-sans text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)] transition-transform group-hover:-translate-x-1 md:text-[28px]">
                  {prevSeries.title}
                </p>
              </Link>
            ) : (
              <Link href="/index" className="group block">
                <p className="meta-label">← Return</p>
                <p className="mt-2 font-sans text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                  Series Index
                </p>
              </Link>
            )}
          </div>

          <div className="sm:text-right">
            {nextSeries ? (
              <Link
                href={`/series/${nextSeries.slug}`}
                className="group block"
              >
                <p className="meta-label">Next Series →</p>
                <p className="mt-2 font-sans text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)] transition-transform group-hover:translate-x-1 md:text-[28px]">
                  {nextSeries.title}
                </p>
              </Link>
            ) : (
              <Link href="/selected" className="group block">
                <p className="meta-label">Continue →</p>
                <p className="mt-2 font-sans text-[24px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                  Selected Works
                </p>
              </Link>
            )}
          </div>
        </nav>
      </article>
    </PortfolioShell>
  );
}

export default function SeriesDetailPage(props: PageProps) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SeriesDetailContent {...props} />
    </Suspense>
  );
}
