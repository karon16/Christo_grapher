import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--paper)] px-6 text-center text-[var(--ink)]">
      <p className="folio-num">404</p>
      <h1 className="mt-4 font-sans text-[42px] font-bold tracking-[-0.03em] md:text-[56px]">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-[14px] leading-[1.7] text-[var(--ink-muted)]">
        The plate or series you are looking for is not in this archive.
      </p>
      <Link
        href="/"
        className="mt-8 editorial-link text-[11px] uppercase tracking-[0.2em] text-[var(--ink)]"
      >
        ← Return Home
      </Link>
    </div>
  );
}
