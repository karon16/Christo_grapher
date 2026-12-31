import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { formatSafeUrl } from "@/lib/utils";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const igUrl = formatSafeUrl(settings.instagram_url);

  return (
    <footer className="mt-28 w-full rule-t md:mt-40">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-12 md:py-20 lg:px-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <p className="font-sans text-[18px] font-bold tracking-[-0.02em] uppercase leading-tight text-[var(--ink)]">
              {settings.photographer_name}
            </p>
            <p className="meta-label mt-3">{settings.location}</p>
            {settings.colophon && (
              <p className="mt-6 max-w-sm text-[13px] leading-[1.7] text-[var(--ink-muted)]">
                {settings.colophon}
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <p className="meta-label mb-4">Directory</p>
            <ul className="space-y-2.5 text-[13px] text-[var(--ink-secondary)]">
              <li>
                <Link href="/index" className="editorial-link hover:text-[var(--ink)]">
                  Series Index
                </Link>
              </li>
              <li>
                <Link href="/selected" className="editorial-link hover:text-[var(--ink)]">
                  Selected Works
                </Link>
              </li>
              <li>
                <Link href="/exhibitions" className="editorial-link hover:text-[var(--ink)]">
                  Exhibitions
                </Link>
              </li>
              <li>
                <Link href="/about" className="editorial-link hover:text-[var(--ink)]">
                  About & Gear
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="meta-label mb-4">Correspondence</p>
            <ul className="space-y-2.5 text-[13px] text-[var(--ink-secondary)]">
              <li>
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="editorial-link hover:text-[var(--ink)]"
                >
                  {settings.contact_email}
                </a>
              </li>
              {igUrl && (
                <li>
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="editorial-link hover:text-[var(--ink)]"
                  >
                    Instagram · {settings.handle}
                  </a>
                </li>
              )}
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="meta-label hover:text-[var(--ink)] transition-colors"
                >
                  Studio / Admin →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 rule-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="meta-label">{settings.copyright_line}</p>
          <p className="meta-label">Monochrome Archive · {settings.handle}</p>
        </div>
      </div>
    </footer>
  );
}
