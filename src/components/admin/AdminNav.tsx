"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

const STUDIO_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/series", label: "Series & Plates" },
  { href: "/admin/exhibitions", label: "Exhibitions" },
  { href: "/admin/settings", label: "Site Texts & Gear" },
];

export function AdminNav({
  email,
  mode,
}: {
  email: string | null;
  mode: "supabase" | "local";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--paper)]/95 backdrop-blur-[2px] rule-b">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-10">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/admin"
            className="font-serif text-[20px] font-light text-[var(--ink)] whitespace-nowrap"
          >
            Studio Archive
          </Link>
          <span className="hidden sm:inline-block border border-[var(--rule-strong)] px-2 py-0.5 text-[9.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
            {mode === "supabase" ? "Supabase Live" : "Local Preview"}
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-7">
          {STUDIO_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[10.5px] uppercase tracking-[0.2em] transition-colors",
                  active
                    ? "text-[var(--ink)] underline underline-offset-8 decoration-1"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-5">
          {email && (
            <span className="hidden xl:inline text-[11px] text-[var(--ink-muted)]">
              {email}
            </span>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            className="text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <span className="hidden sm:inline">View Site</span>
            <ArrowUpRight size={13} strokeWidth={1.4} />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <LogOut size={13} strokeWidth={1.4} />
            <span className="hidden sm:inline">Out</span>
          </button>
        </div>
      </div>

      {/* Mobile/Tablet subnav */}
      <nav className="flex items-center gap-5 overflow-x-auto px-6 py-3 rule-t lg:hidden no-scrollbar">
        {STUDIO_NAV.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap text-[10.5px] uppercase tracking-[0.18em]",
                active ? "text-[var(--ink)]" : "text-[var(--ink-muted)]"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
