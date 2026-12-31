"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/index", label: "Index" },
  { href: "/selected", label: "Selected" },
  { href: "/exhibitions", label: "Exhibitions" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  photographerName,
  overlayHero = false,
}: {
  photographerName: string;
  overlayHero?: boolean;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const mobileOpen = openPath === pathname;
  const setMobileOpen = (next: boolean) =>
    setOpenPath(next ? pathname : null);

  useEffect(() => {
    if (!overlayHero) return;
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlayHero]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const overDarkHero = overlayHero && !scrolled;

  return (
    <>
      <header
        className={cn(
          "z-40 w-full transition-colors duration-300",
          overlayHero ? "fixed top-0 left-0 right-0" : "sticky top-0",
          overDarkHero
            ? "bg-transparent text-white border-b border-white/15"
            : "bg-[var(--paper)]/95 backdrop-blur-[2px] text-[var(--ink)] rule-b"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:h-[72px] md:px-12 lg:px-16">
          <Link
            href="/"
            className={cn(
              "font-sans text-[15px] font-bold tracking-[-0.02em] uppercase whitespace-nowrap md:text-[16px] transition-colors",
              overDarkHero ? "text-white" : "text-[var(--ink)]"
            )}
          >
            {photographerName}
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex lg:gap-9"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/index" && pathname.startsWith("/series/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "editorial-link text-[11px] uppercase tracking-[0.18em] transition-colors",
                    overDarkHero
                      ? isActive
                        ? "text-white"
                        : "text-white/80 hover:text-white"
                      : isActive
                        ? "text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className={cn(
                "flex items-center gap-2 border-l pl-6 text-[10.5px] uppercase tracking-[0.18em] transition-colors cursor-pointer",
                overDarkHero
                  ? "border-white/25 text-white/80 hover:text-white"
                  : "border-[var(--rule)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block h-2 w-2 border border-current transition-colors",
                  theme === "dark" ? "bg-current" : "bg-transparent"
                )}
              />
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </nav>

          <div className="flex items-center gap-4 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className={cn(
                "text-[10.5px] uppercase tracking-[0.18em] cursor-pointer transition-colors",
                overDarkHero
                  ? "text-white/85 hover:text-white"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              )}
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className={cn(
                "p-1 cursor-pointer transition-colors",
                overDarkHero ? "text-white" : "text-[var(--ink)]"
              )}
            >
              {mobileOpen ? (
                <X size={18} strokeWidth={1.3} />
              ) : (
                <Menu size={18} strokeWidth={1.3} />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--paper)] px-6 py-6 md:hidden"
          >
          <div className="flex items-center justify-between rule-b pb-5">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="font-sans text-[15px] font-bold tracking-[-0.02em] uppercase text-[var(--ink)]"
            >
              {photographerName}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="p-1 text-[var(--ink)] cursor-pointer"
            >
              <X size={20} strokeWidth={1.3} />
            </button>
          </div>

          <nav className="flex flex-col gap-6 py-10">
            {NAV_ITEMS.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline justify-between rule-b pb-4"
              >
                <span className="font-sans text-[30px] font-bold tracking-[-0.03em] text-[var(--ink)]">
                  {item.label}
                </span>
                <span className="folio-num">0{idx + 1}</span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-between rule-t pt-5">
            <button
              type="button"
              onClick={toggleTheme}
              className="meta-label text-[var(--ink)] cursor-pointer"
            >
              Appearance: {theme === "dark" ? "Darkroom" : "Paper"}
            </button>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="meta-label hover:text-[var(--ink)]"
            >
              Admin
            </Link>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
