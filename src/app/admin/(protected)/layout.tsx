import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { PageFallback } from "@/components/PageFallback";

export const metadata: Metadata = {
  title: "Studio Admin",
  robots: { index: false, follow: false },
};

async function ProtectedFrame({ children }: { children: ReactNode }) {
  await connection();
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <AdminNav email={session.email} mode={session.mode} />
      <main className="mx-auto max-w-[1440px] px-6 py-12 md:px-10 md:py-16">
        {children}
      </main>
    </div>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <ProtectedFrame>{children}</ProtectedFrame>
    </Suspense>
  );
}
