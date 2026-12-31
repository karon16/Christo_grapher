"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function LoginForm({
  mode,
  showLocalHint,
}: {
  mode: "supabase" | "local";
  showLocalHint: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md border border-[var(--rule)] p-8 md:p-10 bg-[var(--paper)]">
      <div className="mb-8 rule-b pb-6">
        <p className="meta-label">
          Private Access · {mode === "supabase" ? "Supabase Auth" : "Local Preview"}
        </p>
        <h1 className="mt-3 font-serif text-[38px] font-light leading-none text-[var(--ink)]">
          Studio Admin
        </h1>
        <p className="mt-3 text-[13px] leading-[1.6] text-[var(--ink-muted)]">
          Sign in to manage series, upload photographs, update exhibitions, and
          edit portfolio copy.
        </p>
      </div>

      {showLocalHint && (
        <div className="mb-7 border border-[var(--rule-strong)] bg-[var(--paper-subtle)] p-4">
          <p className="meta-label text-[var(--ink)]">Local Preview Mode</p>
          <p className="mt-1.5 text-[12px] leading-[1.55] text-[var(--ink-muted)]">
            Supabase keys are not configured yet. Changes save locally to{" "}
            <code className="text-[var(--ink)]">data/portfolio.json</code>. Default
            dev password:{" "}
            <code className="text-[var(--ink)]">admin-local-preview</code> (or
            your <code className="text-[var(--ink)]">LOCAL_ADMIN_PASSWORD</code>).
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {mode === "supabase" && (
          <div>
            <label htmlFor="admin-email" className="meta-label block mb-1">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="studio-input"
            />
          </div>
        )}

        <div>
          <label htmlFor="admin-password" className="meta-label block mb-1">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="studio-input"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="border border-[var(--ink)] px-3 py-2 text-[12.5px] text-[var(--ink)]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full border border-[var(--ink)] bg-[var(--ink)] py-3.5 text-[11px] uppercase tracking-[0.22em] text-[var(--paper)] transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Signing In..." : "Enter Studio"}
        </button>
      </form>

      <div className="mt-8 rule-t pt-5 flex items-center justify-between">
        <Link href="/" className="meta-label hover:text-[var(--ink)]">
          ← Return to Portfolio
        </Link>
      </div>
    </div>
  );
}
