"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { uploadImageViaApi } from "@/lib/image-optimize";

export function ImageUploadField({
  label,
  valueUrl,
  folder = "misc",
  aspectClass = "aspect-[16/10]",
  onUploaded,
  onClear,
}: {
  label: string;
  valueUrl: string | null;
  folder?: string;
  aspectClass?: string;
  onUploaded: (result: { url: string; path: string }) => void;
  onClear?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedJustNow, setUploadedJustNow] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setUploadedJustNow(false);
    setUploading(true);
    try {
      const result = await uploadImageViaApi(file, folder, true);
      onUploaded(result);
      setUploadedJustNow(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="meta-label">{label}</p>
        {valueUrl && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 meta-label hover:text-[var(--ink)] cursor-pointer"
          >
            <X size={12} /> Remove
          </button>
        )}
      </div>

      {valueUrl ? (
        <div className={`relative w-full overflow-hidden bg-[var(--plate-bg)] rule-all ${aspectClass}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={valueUrl}
            alt={label}
            className="h-full w-full object-cover grayscale"
          />
        </div>
      ) : (
        <div
          className={`flex w-full items-center justify-center bg-[var(--paper-subtle)] rule-all ${aspectClass}`}
        >
          <span className="meta-label">No image uploaded</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="sr-only"
          id={`upload-${folder}-${label.replace(/\s+/g, "-").toLowerCase()}`}
        />
        <label
          htmlFor={`upload-${folder}-${label.replace(/\s+/g, "-").toLowerCase()}`}
          className="inline-flex items-center gap-2 border border-[var(--rule-strong)] px-4 py-2 text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink)] transition-colors hover:border-[var(--ink)] cursor-pointer"
        >
          <Upload size={13} strokeWidth={1.4} />
          <span>{uploading ? "Optimizing & Uploading..." : valueUrl ? "Replace Image" : "Upload Image"}</span>
        </label>
        {uploadedJustNow && !error && (
          <span className="meta-label text-[var(--ink)]">
            Uploaded — click Save to publish
          </span>
        )}
        {error && <p className="text-[12px] text-[var(--ink)]">{error}</p>}
      </div>
    </div>
  );
}
