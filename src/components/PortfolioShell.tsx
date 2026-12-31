import type { ReactNode } from "react";
import type { SiteSettings } from "@/lib/types";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function PortfolioShell({
  settings,
  overlayHero = false,
  children,
}: {
  settings: SiteSettings;
  overlayHero?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
      <SiteHeader
        photographerName={settings.photographer_name}
        overlayHero={overlayHero}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
