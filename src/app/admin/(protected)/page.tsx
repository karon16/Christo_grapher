import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { getAdminPortfolio } from "@/lib/data/repository";
import { padNumber } from "@/lib/utils";

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const portfolio = await getAdminPortfolio();
  const uploadedCount = portfolio.photos.filter((p) => Boolean(p.image_url)).length;
  const selectedCount = portfolio.photos.filter((p) => p.is_selected).length;

  const stats = [
    { label: "Series / Projects", value: padNumber(portfolio.series.length) },
    { label: "Total Plates", value: padNumber(portfolio.photos.length) },
    { label: "Uploaded Photos", value: padNumber(uploadedCount) },
    { label: "Selected Works", value: padNumber(selectedCount) },
    { label: "Exhibitions", value: padNumber(portfolio.exhibitions.length) },
  ];

  const shortcuts = [
    {
      title: "Series & Plates",
      description:
        "Create new series, edit opening essays, drag-and-drop upload photographs, control editorial column placement, and mark Selected Works.",
      href: "/admin/series",
      label: "Open Archive Manager",
    },
    {
      title: "Exhibitions",
      description:
        "Add solo or group exhibitions, screenings, publications, dates, venues, and installation photographs.",
      href: "/admin/exhibitions",
      label: "Manage Exhibitions",
    },
    {
      title: "Site Texts & Gear",
      description:
        "Update the opening cover photograph, title, artist statement, biography, cameras (Fujifilm X-E4, Canonet QL19), email, and colophon.",
      href: "/admin/settings",
      label: "Edit Site Copy",
    },
  ];

  return (
    <div className="space-y-16">
      <div className="rule-b pb-8">
        <p className="folio-num">
          Studio Overview ·{" "}
          {portfolio.mode === "supabase"
            ? "Connected to Supabase"
            : "Local Preview Mode"}
        </p>
        <h1 className="mt-3 font-serif text-[46px] font-light leading-none text-[var(--ink)] md:text-[58px]">
          Archive Studio
        </h1>
        {portfolio.mode === "local" && (
          <p className="mt-4 max-w-2xl text-[13.5px] leading-[1.65] text-[var(--ink-muted)]">
            Currently running on local preview storage (<code className="text-[var(--ink)]">data/portfolio.json</code>{" "}
            and <code className="text-[var(--ink)]">public/uploads/</code>). Whenever you are ready to go live, follow{" "}
            <code className="text-[var(--ink)]">SUPABASE_SETUP.md</code> and add your 3 environment variables to{" "}
            <code className="text-[var(--ink)]">.env.local</code>.
          </p>
        )}
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-[var(--rule)] p-6">
            <p className="meta-label">{stat.label}</p>
            <p className="mt-4 font-serif text-[44px] font-light leading-none text-[var(--ink)] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Management sections */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {shortcuts.map((card, idx) => (
          <Link
            key={card.href}
            href={card.href}
            className="group flex flex-col justify-between border border-[var(--rule)] p-8 transition-colors hover:border-[var(--ink)]"
          >
            <div>
              <p className="folio-num">0{idx + 1}</p>
              <h2 className="mt-4 font-serif text-[32px] font-light text-[var(--ink)]">
                {card.title}
              </h2>
              <p className="mt-3 text-[13.5px] leading-[1.7] text-[var(--ink-muted)]">
                {card.description}
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)]">
              <span>{card.label}</span>
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
