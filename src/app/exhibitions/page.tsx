import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublicPortfolio } from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { ExhibitionsView } from "@/components/ExhibitionsView";
import { PageFallback } from "@/components/PageFallback";
import { padNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Exhibitions",
  description:
    "Solo and group exhibitions, screenings, and publications by Christopher BH.",
};

async function ExhibitionsContent() {
  await connection();
  const portfolio = await getPublicPortfolio();

  return (
    <PortfolioShell settings={portfolio.settings}>
      <section className="mx-auto max-w-[1440px] px-6 pt-14 md:px-12 md:pt-24 lg:px-16">
        <div className="mb-14 grid grid-cols-1 gap-6 md:mb-20 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="folio-num">
              Curriculum · {padNumber(portfolio.exhibitions.length)} Entries
            </p>
            <h1 className="mt-4 font-sans text-[46px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)] md:text-[66px]">
              Exhibitions
            </h1>
          </div>
          <div className="md:col-span-4 md:text-right">
            <p className="text-[13px] leading-[1.6] text-[var(--ink-muted)]">
              Shows, screenings, and publications.
            </p>
          </div>
        </div>

        <ExhibitionsView exhibitions={portfolio.exhibitions} />
      </section>
    </PortfolioShell>
  );
}

export default function ExhibitionsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ExhibitionsContent />
    </Suspense>
  );
}
