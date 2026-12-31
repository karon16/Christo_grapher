import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { getPublicPortfolio } from "@/lib/data/repository";
import { PortfolioShell } from "@/components/PortfolioShell";
import { ContactActions } from "@/components/ContactActions";
import { PageFallback } from "@/components/PageFallback";
import { formatSafeUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Christopher BH for exhibitions, prints, editorial assignments, or archive inquiries.",
};

async function ContactContent() {
  await connection();
  const { settings } = await getPublicPortfolio();
  const igUrl = formatSafeUrl(settings.instagram_url);

  return (
    <PortfolioShell settings={settings}>
      <section className="mx-auto max-w-[1440px] px-6 pt-14 md:px-12 md:pt-24 lg:px-16">
        <div className="mb-16 rule-b pb-10">
          <p className="folio-num">Correspondence</p>
          <h1 className="mt-4 font-sans text-[46px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)] md:text-[66px]">
            Contact
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-16 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7 space-y-6">
            <p className="meta-label">Direct Email</p>
            <a
              href={`mailto:${settings.contact_email}`}
              className="block font-sans text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink)] break-all hover:opacity-75 transition-opacity sm:text-[38px] md:text-[44px]"
            >
              {settings.contact_email}
            </a>
            <ContactActions email={settings.contact_email} />
          </div>

          <div className="md:col-span-4 md:col-start-9 space-y-10 rule-t pt-8 md:border-t-0 md:pt-0">
            <div>
              <p className="meta-label mb-3">Location</p>
              <p className="font-sans text-[18px] font-normal text-[var(--ink)]">
                {settings.location}
              </p>
              <p className="mt-2 text-[13.5px] leading-[1.7] text-[var(--ink-muted)]">
                Available for exhibitions, archival print inquiries, editorial
                commissions, and quiet collaborations in South Korea and abroad.
              </p>
            </div>

            {igUrl && (
              <div className="rule-t pt-6">
                <p className="meta-label mb-3">Instagram</p>
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-sans text-[18px] font-normal text-[var(--ink)] editorial-link"
                >
                  <span>{settings.handle}</span>
                  <ArrowUpRight size={17} strokeWidth={1.2} />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </PortfolioShell>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ContactContent />
    </Suspense>
  );
}
