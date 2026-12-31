import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "@/components/admin/LoginForm";
import { PageFallback } from "@/components/PageFallback";

export const metadata: Metadata = {
  title: "Studio Login",
  robots: { index: false, follow: false },
};

async function LoginContent() {
  await connection();
  const session = await getAdminSession();
  if (session.authenticated) {
    redirect("/admin");
  }
  const mode = isSupabaseConfigured() ? "supabase" : "local";
  const showLocalHint = mode === "local" && process.env.NODE_ENV !== "production";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--paper)] px-6 py-16">
      <LoginForm mode={mode} showLocalHint={showLocalHint} />
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <LoginContent />
    </Suspense>
  );
}
