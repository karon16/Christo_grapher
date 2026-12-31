import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublicPortfolio } from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { PlateFrame } from "@/components/PlateFrame";
import { Reveal } from "@/components/Reveal";
import { PageFallback } from "@/components/PageFallback";
import { padNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "Artist statement, biography, and camera equipment of Christopher BH, monochrome street photographer in Seoul and Pohang.",
};

async function AboutContent() {
  await connection();
  const portfolio = await getPublicPortfolio();
  const { settings, series, exhibitions } = portfolio;

  return (
    <PortfolioShell settings={settings}>
      <section className="mx-auto max-w-[1440px] px-6 pt-14 md:px-12 md:pt-24 lg:px-16">
        <div className="mb-14 rule-b pb-10">
          <p className="folio-num">Biography &amp; Practice</p>
          <h1 className="mt-4 font-sans text-[46px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)] md:text-[66px]">
            About
          </h1>
        </div>

        {/* Statement + Portrait / Camera frame */}
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-10 items-start">
          <div className="md:col-span-5">
            <PlateFrame
              imageUrl={settings.portrait_image_url}
              alt={settings.portrait_image_alt}
              aspectRatio="4:5"
              plateNumber="PORTRAIT / CAMERA"
              title={settings.photographer_name}
              location={settings.location}
            />
            <p className="meta-label mt-3">{settings.handle} · {settings.location}</p>
          </div>

          <div className="md:col-span-6 md:col-start-7 space-y-10">
            <div>
              <p className="meta-label mb-3">{settings.about_heading}</p>
              <p className="font-sans text-[19px] font-normal leading-[1.6] tracking-[-0.01em] text-[var(--ink-secondary)] md:text-[22px]">
                {settings.artist_statement}
              </p>
            </div>

            {settings.biography && (
              <p className="text-[15px] leading-[1.85] text-[var(--ink-secondary)]">
                {settings.biography}
              </p>
            )}

            <div className="grid grid-cols-2 gap-8 rule-t pt-8">
              <div>
                <p className="meta-label">Base</p>
                <p className="mt-2 font-sans text-[20px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                  South Korea
                </p>
                <p className="text-[12.5px] text-[var(--ink-muted)] mt-1">
                  Seoul &amp; Pohang
                </p>
              </div>
              <div>
                <p className="meta-label">Archive</p>
                <p className="mt-2 font-sans text-[20px] font-bold tracking-[-0.015em] text-[var(--ink)] tabular-nums">
                  {padNumber(series.length)} Series
                </p>
                <p className="text-[12.5px] text-[var(--ink-muted)] mt-1 tabular-nums">
                  {padNumber(exhibitions.length)} Exhibitions
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Equipment */}
        <Reveal className="mt-28 md:mt-40 grid grid-cols-1 gap-8 rule-t pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="folio-num">Instruments</p>
            <h2 className="mt-3 font-sans text-[32px] font-bold tracking-[-0.025em] text-[var(--ink)] md:text-[38px]">
              Cameras &amp; Gear
            </h2>
          </div>

          <div className="md:col-span-8 divide-y divide-[var(--rule)] rule-t md:border-t-0">
            {settings.gear_json.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6 items-baseline"
              >
                <div className="sm:col-span-2">
                  <span className="meta-label">{item.category}</span>
                </div>
                <div className="sm:col-span-4">
                  <h3 className="font-sans text-[20px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                    {item.name}
                  </h3>
                </div>
                <div className="sm:col-span-6">
                  <p className="text-[13.5px] leading-[1.7] text-[var(--ink-muted)]">
                    {item.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Quiet Contact Call */}
        <Reveal className="mt-24 md:mt-32 rule-t pt-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="meta-label">Inquiries &amp; Prints</p>
            <p className="mt-2 font-sans text-[22px] font-normal tracking-[-0.01em] text-[var(--ink)] md:text-[26px]">
              Exhibitions, commissions &amp; prints.
            </p>
          </div>
          <Link
            href="/contact"
            className="editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink)] shrink-0"
          >
            Get in Touch →
          </Link>
        </Reveal>
      </section>
    </PortfolioShell>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AboutContent />
    </Suspense>
  );
}
