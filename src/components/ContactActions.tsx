"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function ContactActions({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored.
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-5 pt-2">
      <a
        href={`mailto:${email}`}
        className="inline-flex items-center border border-[var(--ink)] bg-[var(--ink)] px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-[var(--paper)] transition-opacity hover:opacity-85"
      >
        Send Email
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 border border-[var(--rule-strong)] px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
      >
        {copied ? (
          <>
            <Check size={13} strokeWidth={1.5} />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy size={13} strokeWidth={1.4} />
            <span>Copy Address</span>
          </>
        )}
      </button>
    </div>
  );
}
