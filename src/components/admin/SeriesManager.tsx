"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import type { SeriesWithCount } from "@/lib/types";
import { formatFrameCount, padNumber } from "@/lib/utils";

export function SeriesManager({
  initialSeries,
}: {
  initialSeries: SeriesWithCount[];
}) {
  const router = useRouter();
  const [seriesList, setSeriesList] = useState(initialSeries);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [location, setLocation] = useState("Seoul");
  const [year, setYear] = useState("2026");
  const [essay, setEssay] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/admin/series", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subtitle: subtitle.trim(),
          location: location.trim(),
          year: year.trim(),
          essay: essay.trim(),
          published: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create series.");

      router.push(`/admin/series/${data.id}`);
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Error creating series.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (item: SeriesWithCount) => {
    const res = await fetch(`/api/admin/series/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !item.published }),
    });
    if (res.ok) {
      setSeriesList((prev) =>
        prev.map((s) =>
          s.id === item.id ? { ...s, published: !s.published } : s
        )
      );
      router.refresh();
    }
  };

  const moveSeries = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= seriesList.length) return;
    const copy = [...seriesList];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    const reindexed = copy.map((s, idx) => ({ ...s, sort_order: idx }));
    setSeriesList(reindexed);

    await Promise.all([
      fetch(`/api/admin/series/${reindexed[index].id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort_order: index }),
      }),
      fetch(`/api/admin/series/${reindexed[targetIndex].id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort_order: targetIndex }),
      }),
    ]);
    router.refresh();
  };

  const handleDelete = async (item: SeriesWithCount) => {
    if (
      !window.confirm(
        `Delete "${item.title}" and all ${item.photo_count} plate(s) inside it?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/series/${item.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSeriesList((prev) => prev.filter((s) => s.id !== item.id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between rule-b pb-8">
        <div>
          <p className="folio-num">Archive Management</p>
          <h1 className="mt-3 font-serif text-[42px] font-light leading-none text-[var(--ink)] md:text-[52px]">
            Series &amp; Projects
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-3 text-[10.5px] uppercase tracking-[0.2em] text-[var(--paper)] hover:opacity-85 cursor-pointer"
        >
          <Plus size={14} strokeWidth={1.5} />
          <span>{showCreate ? "Cancel" : "New Series"}</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="border border-[var(--rule-strong)] bg-[var(--paper-subtle)] p-6 md:p-8 space-y-6"
        >
          <p className="meta-label text-[var(--ink)]">Create New Series</p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="meta-label block mb-1">Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Night Bridges"
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Subtitle</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Short poetic subtitle"
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Location</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Year / Span</label>
              <input
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="studio-input"
              />
            </div>
          </div>
          <div>
            <label className="meta-label block mb-2">Short Essay / Statement</label>
            <textarea
              rows={3}
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder="Write a concise opening paragraph for this body of work..."
              className="studio-box-input"
            />
          </div>
          {status && <p className="text-[12.5px] text-[var(--ink)]">{status}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="border border-[var(--ink)] bg-[var(--ink)] px-6 py-3 text-[10.5px] uppercase tracking-[0.2em] text-[var(--paper)] hover:opacity-85 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Creating..." : "Create & Upload Plates →"}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--rule)] rule-t rule-b">
        {seriesList.map((item, idx) => (
          <div
            key={item.id}
            className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-center"
          >
            <div className="md:col-span-1">
              <span className="folio-num">{padNumber(idx + 1)}</span>
            </div>

            <div className="md:col-span-6">
              <Link
                href={`/admin/series/${item.id}`}
                className="font-serif text-[28px] font-light text-[var(--ink)] hover:underline underline-offset-4 decoration-1"
              >
                {item.title}
              </Link>
              <p className="meta-label mt-1.5">
                {item.location} · {item.year} · {formatFrameCount(item.photo_count)} ·{" "}
                {item.published ? "Published" : "Draft"}
              </p>
            </div>

            <div className="md:col-span-5 flex flex-wrap items-center md:justify-end gap-3">
              <button
                type="button"
                onClick={() => moveSeries(idx, -1)}
                disabled={idx === 0}
                title="Move up"
                className="border border-[var(--rule)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] disabled:opacity-25 cursor-pointer"
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                onClick={() => moveSeries(idx, 1)}
                disabled={idx === seriesList.length - 1}
                title="Move down"
                className="border border-[var(--rule)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] disabled:opacity-25 cursor-pointer"
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                onClick={() => togglePublished(item)}
                title={item.published ? "Unpublish" : "Publish"}
                className="border border-[var(--rule)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
              >
                {item.published ? <Eye size={13} /> : <EyeOff size={13} />}
              </button>
              <Link
                href={`/admin/series/${item.id}`}
                className="border border-[var(--ink)] px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
              >
                Manage Plates
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                title="Delete series"
                className="border border-[var(--rule)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
