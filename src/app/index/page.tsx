import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  enrichSeriesWithCounts,
  getPublicPortfolio,
} from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { SeriesIndexList } from "@/components/SeriesIndexList";
import { PageFallback } from "@/components/PageFallback";
import { padNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Index",
  description:
    "Complete numbered index of monochrome street photography series by Christopher BH.",
};

async function IndexContent() {
  await connection();
  const portfolio = await getPublicPortfolio();
  const seriesWithCounts = enrichSeriesWithCounts(
    portfolio.series,
    portfolio.photos
  );

  return (
    <PortfolioShell settings={portfolio.settings}>
      <section className="mx-auto max-w-[1440px] px-6 pt-14 md:px-12 md:pt-24 lg:px-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end mb-14 md:mb-20">
          <div className="md:col-span-8">
            <p className="folio-num">Archive · {padNumber(seriesWithCounts.length)} Series</p>
            <h1 className="mt-4 font-sans text-[46px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)] md:text-[66px]">
              Index
            </h1>
          </div>
          <div className="md:col-span-4 md:text-right">
            <p className="text-[13px] leading-[1.6] text-[var(--ink-muted)]">
              Series &amp; projects from Seoul and Pohang.
            </p>
          </div>
        </div>

        <SeriesIndexList series={seriesWithCounts} />
      </section>
    </PortfolioShell>
  );
}

export default function IndexPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <IndexContent />
    </Suspense>
  );
}
