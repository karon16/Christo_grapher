import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getPublicPortfolio } from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { SelectedWorksViewer } from "@/components/SelectedWorksViewer";
import { PageFallback } from "@/components/PageFallback";
import { formatFrameCount } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Selected Works",
  description:
    "Strongest single monochrome plates from Seoul and Pohang by Christopher BH.",
};

async function SelectedContent() {
  await connection();
  const portfolio = await getPublicPortfolio();
  const selectedPhotos = portfolio.photos
    .filter((p) => p.is_selected)
    .sort((a, b) => a.selected_order - b.selected_order);

  const seriesMap = Object.fromEntries(
    portfolio.series.map((s) => [s.id, { title: s.title, slug: s.slug }])
  );

  return (
    <PortfolioShell settings={portfolio.settings}>
      <section className="mx-auto max-w-[1440px] px-6 pt-14 md:px-12 md:pt-24 lg:px-16">
        <div className="mb-20 grid grid-cols-1 gap-6 md:mb-28 md:grid-cols-12 md:items-end rule-b pb-10">
          <div className="md:col-span-8">
            <p className="folio-num">
              Single Plates · {formatFrameCount(selectedPhotos.length)}
            </p>
            <h1 className="mt-4 font-sans text-[46px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)] md:text-[66px]">
              Selected Works
            </h1>
          </div>
          <div className="md:col-span-4 md:text-right">
            <p className="text-[13px] leading-[1.6] text-[var(--ink-muted)]">
              Single plates, presented one at a time.
            </p>
          </div>
        </div>

        <SelectedWorksViewer photos={selectedPhotos} seriesMap={seriesMap} />
      </section>
    </PortfolioShell>
  );
}

export default function SelectedPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SelectedContent />
    </Suspense>
  );
}
