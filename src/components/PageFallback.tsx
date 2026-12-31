export function PageFallback() {
  return (
    <div className="min-h-screen bg-[var(--paper)] px-6 py-24 md:px-12 lg:px-16">
      <div className="mx-auto max-w-[1440px]">
        <div className="h-3 w-32 bg-[var(--paper-subtle)]" />
        <div className="mt-6 h-12 w-72 bg-[var(--paper-subtle)]" />
      </div>
    </div>
  );
}
