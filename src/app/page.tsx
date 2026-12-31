import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  enrichSeriesWithCounts,
  getPublicPortfolio,
} from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { PlateFrame } from "@/components/PlateFrame";
import { SeriesSlider } from "@/components/SeriesSlider";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { HeroTextMotion } from "@/components/HeroMotion";
import { Reveal } from "@/components/Reveal";
import { PageFallback } from "@/components/PageFallback";
import { padNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Christopher BH — Monochrome Street Photography",
  description:
    "Monochrome street photography by Christopher BH (@christo_grapher), based in Seoul and Pohang, South Korea.",
};

async function HomeContent() {
  await connection();
  const portfolio = await getPublicPortfolio();
  const { settings, photos, exhibitions } = portfolio;
  const seriesWithCounts = enrichSeriesWithCounts(portfolio.series, photos);

  const selectedPhotos = photos
    .filter((p) => p.is_selected)
    .sort((a, b) => a.selected_order - b.selected_order);

  const featuredGrid = selectedPhotos.slice(0, 2);

  // Use up to 3 curated hero slides from /admin/settings; fall back to
  // legacy hero image or up to 3 uploaded plates if none configured yet.
  const configuredSlides = (settings.hero_slides_json ?? []).filter((s) =>
    Boolean(s.image_url)
  );
  const fallbackSlides = [
    ...(settings.hero_image_url
      ? [
          {
            image_url: settings.hero_image_url,
            image_path: settings.hero_image_path,
            alt_text: settings.hero_image_alt || settings.hero_title,
          },
        ]
      : []),
    ...selectedPhotos
      .filter((p) => Boolean(p.image_url))
      .map((p) => ({
        image_url: p.image_url,
        image_path: p.image_path,
        alt_text: p.alt_text || p.title || settings.hero_title,
      })),
    ...photos
      .filter((p) => Boolean(p.image_url))
      .map((p) => ({
        image_url: p.image_url,
        image_path: p.image_path,
        alt_text: p.alt_text || p.title || settings.hero_title,
      })),
  ].filter(
    (slide, idx, arr) =>
      arr.findIndex((other) => other.image_url === slide.image_url) === idx
  );

  const heroSlides = (
    configuredSlides.length > 0 ? configuredSlides : fallbackSlides
  ).slice(0, 3);

  return (
    <PortfolioShell settings={settings} overlayHero>
      {/* 1. Full-Viewport Background Hero (from top of screen, white text above image) */}
      <section className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#151513] text-white">
        <HeroSlideshow slides={heroSlides} intervalMs={12000} />

        {/* Calm monochrome scrim for white text legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/38"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-32 bg-black/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-black/32"
        />

        {/* Hero Typography Overlay */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-14 pt-32 md:px-12 md:pb-20 lg:px-16">
          <HeroTextMotion delay={0.1}>
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-white/80 tabular-nums">
              {settings.hero_metadata}
            </p>
          </HeroTextMotion>

          <HeroTextMotion delay={0.2}>
            <h1 className="mt-4 font-sans text-[50px] font-bold leading-[0.95] tracking-[-0.035em] text-white sm:text-[72px] md:text-[90px] lg:text-[108px]">
              {settings.hero_title}
            </h1>
          </HeroTextMotion>

          <HeroTextMotion delay={0.32}>
            <div className="mt-7 flex flex-col gap-6 border-t border-white/25 pt-5 sm:flex-row sm:items-end sm:justify-between">
              <p className="font-sans text-[15px] font-normal tracking-[-0.01em] text-white/90 md:text-[17px]">
                {settings.hero_subtitle}
              </p>

              <div className="flex items-center gap-7 shrink-0">
                <Link
                  href="/index"
                  className="editorial-link text-[11px] uppercase tracking-[0.2em] text-white"
                >
                  Series →
                </Link>
                <Link
                  href="/selected"
                  className="editorial-link text-[11px] uppercase tracking-[0.2em] text-white/80 hover:text-white"
                >
                  Selected
                </Link>
              </div>
            </div>
          </HeroTextMotion>
        </div>
      </section>

      {/* 2. Concise Statement */}
      <Reveal className="mx-auto max-w-[1440px] px-6 mt-28 md:mt-40 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-3">
            <p className="folio-num">01 / Statement</p>
          </div>
          <div className="md:col-span-8">
            <p className="font-sans text-[21px] font-normal leading-[1.55] tracking-[-0.01em] text-[var(--ink-secondary)] md:text-[26px] lg:text-[28px]">
              {settings.artist_statement}
            </p>
            <div className="mt-8">
              <Link
                href="/about"
                className="editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                About →
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      {/* 3. Index Horizontal Slider Cards (titles revealed on hover) */}
      <Reveal className="mx-auto max-w-[1440px] px-6 mt-28 md:mt-44 md:px-12 lg:px-16 rule-t pt-12">
        <SeriesSlider series={seriesWithCounts} />
      </Reveal>

      {/* 4. Selected Works Preview */}
      {featuredGrid.length > 0 && (
        <Reveal className="mx-auto max-w-[1440px] px-6 mt-28 md:mt-44 md:px-12 lg:px-16">
          <div className="mb-12 flex items-end justify-between gap-4 rule-t pt-12 md:mb-16">
            <div>
              <p className="folio-num">03 / Selected</p>
              <h2 className="mt-2 font-sans text-[36px] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--ink)] md:text-[48px]">
                Selected Works
              </h2>
            </div>
            <Link
              href="/selected"
              className="editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              All ({padNumber(selectedPhotos.length)}) →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-16 md:grid-cols-12 md:gap-8 items-start">
            {featuredGrid[0] && (
              <Link
                href="/selected"
                className="plate-trigger md:col-span-7 block"
              >
                <PlateFrame
                  imageUrl={featuredGrid[0].image_url}
                  alt={featuredGrid[0].alt_text || featuredGrid[0].title}
                  aspectRatio="3:2"
                  plateNumber="PLATE 01"
                  title={featuredGrid[0].title}
                  location={featuredGrid[0].location}
                />
                <div className="mt-3 flex items-baseline justify-between rule-t pt-2.5">
                  <span className="font-sans text-[16px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                    {featuredGrid[0].title}
                  </span>
                  <span className="meta-label">
                    {featuredGrid[0].location}
                  </span>
                </div>
              </Link>
            )}

            {featuredGrid[1] && (
              <Link
                href="/selected"
                className="plate-trigger md:col-span-4 md:col-start-9 md:mt-20 block"
              >
                <PlateFrame
                  imageUrl={featuredGrid[1].image_url}
                  alt={featuredGrid[1].alt_text || featuredGrid[1].title}
                  aspectRatio="4:5"
                  plateNumber="PLATE 02"
                  title={featuredGrid[1].title}
                  location={featuredGrid[1].location}
                />
                <div className="mt-3 flex items-baseline justify-between rule-t pt-2.5">
                  <span className="font-sans text-[16px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                    {featuredGrid[1].title}
                  </span>
                  <span className="meta-label">
                    {featuredGrid[1].location}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </Reveal>
      )}

      {/* 5. Exhibitions Preview */}
      <Reveal className="mx-auto max-w-[1440px] px-6 mt-28 md:mt-44 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 gap-8 rule-t pt-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <p className="folio-num">04 / Exhibitions</p>
            <h2 className="mt-2 font-sans text-[34px] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink)] md:text-[44px]">
              Exhibitions
            </h2>
            <div className="mt-6">
              <Link
                href="/exhibitions"
                className="editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                View All →
              </Link>
            </div>
          </div>

          <div className="md:col-span-8 divide-y divide-[var(--rule)] rule-t md:border-t-0">
            {exhibitions.slice(0, 3).map((ex) => (
              <Link
                key={ex.id}
                href="/exhibitions"
                className="group flex flex-col gap-2 py-6 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div>
                  <p className="font-sans text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)] group-hover:translate-x-1 transition-transform">
                    {ex.title}
                  </p>
                  <p className="meta-label mt-1.5">
                    {ex.type} · {ex.city}
                  </p>
                </div>
                <span className="folio-num text-[var(--ink)] shrink-0">
                  {ex.year}
                </span>
              </Link>
            ))}
            {exhibitions.length === 0 && (
              <p className="py-8 meta-label">No exhibitions yet.</p>
            )}
          </div>
        </div>
      </Reveal>
    </PortfolioShell>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <HomeContent />
    </Suspense>
  );
}
