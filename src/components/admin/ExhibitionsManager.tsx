"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "lucide-react";
import type {
  Exhibition,
  ExhibitionStatus,
  ExhibitionType,
} from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";

const TYPES: ExhibitionType[] = [
  "Solo Exhibition",
  "Group Exhibition",
  "Screening",
  "Publication",
  "Talk",
];
const STATUSES: ExhibitionStatus[] = ["Upcoming", "Current", "Past"];

export function ExhibitionsManager({
  initialExhibitions,
}: {
  initialExhibitions: Exhibition[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<Exhibition[]>(initialExhibitions);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleAdd = async () => {
    const res = await fetch("/api/admin/exhibitions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "New Exhibition",
        type: "Solo Exhibition",
        venue: "",
        city: "Seoul",
        country: "South Korea",
        year: "2026",
        dates_label: "",
        status: "Upcoming",
        description: "",
        published: false,
      }),
    });
    if (res.ok) {
      const created = (await res.json()) as Exhibition;
      setItems((prev) => [created, ...prev]);
      router.refresh();
    }
  };

  const updateLocal = <K extends keyof Exhibition>(
    id: string,
    key: K,
    value: Exhibition[K]
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    );
  };

  const handleSave = async (item: Exhibition) => {
    setSavingId(item.id);
    try {
      const res = await fetch(`/api/admin/exhibitions/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          type: item.type,
          venue: item.venue,
          city: item.city,
          country: item.country,
          year: item.year,
          dates_label: item.dates_label,
          status: item.status,
          description: item.description,
          external_url: item.external_url,
          image_url: item.image_url,
          image_path: item.image_path,
          image_alt: item.image_alt,
          published: item.published,
        }),
      });
      if (res.ok) {
        setSavedId(item.id);
        setTimeout(() => setSavedId(null), 1600);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this exhibition entry?")) return;
    const res = await fetch(`/api/admin/exhibitions/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between rule-b pb-8">
        <div>
          <p className="folio-num">Curriculum Management</p>
          <h1 className="mt-3 font-serif text-[42px] font-light leading-none text-[var(--ink)] md:text-[52px]">
            Exhibitions
          </h1>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-3 text-[10.5px] uppercase tracking-[0.2em] text-[var(--paper)] hover:opacity-85 cursor-pointer"
        >
          <Plus size={14} strokeWidth={1.5} />
          <span>Add Entry</span>
        </button>
      </div>

      <div className="space-y-10">
        {items.map((item) => (
          <div
            key={item.id}
            className="grid grid-cols-1 gap-8 border border-[var(--rule)] p-6 md:grid-cols-12 md:p-8"
          >
            <div className="md:col-span-9 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="meta-label block mb-1">Title</label>
                  <input
                    value={item.title}
                    onChange={(e) => updateLocal(item.id, "title", e.target.value)}
                    className="studio-input"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="meta-label block mb-1">Type</label>
                  <select
                    value={item.type}
                    onChange={(e) =>
                      updateLocal(item.id, "type", e.target.value as ExhibitionType)
                    }
                    className="studio-input bg-[var(--paper)]"
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="meta-label block mb-1">Status</label>
                  <select
                    value={item.status}
                    onChange={(e) =>
                      updateLocal(
                        item.id,
                        "status",
                        e.target.value as ExhibitionStatus
                      )
                    }
                    className="studio-input bg-[var(--paper)]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="meta-label block mb-1">Venue / Publisher</label>
                  <input
                    value={item.venue}
                    onChange={(e) => updateLocal(item.id, "venue", e.target.value)}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label className="meta-label block mb-1">City</label>
                  <input
                    value={item.city}
                    onChange={(e) => updateLocal(item.id, "city", e.target.value)}
                    className="studio-input"
                  />
                </div>
                <div>
                  <label className="meta-label block mb-1">Year</label>
                  <input
                    value={item.year}
                    onChange={(e) => updateLocal(item.id, "year", e.target.value)}
                    className="studio-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="meta-label block mb-1">Dates Label</label>
                  <input
                    value={item.dates_label}
                    onChange={(e) =>
                      updateLocal(item.id, "dates_label", e.target.value)
                    }
                    placeholder="Oct 10 — Nov 2, 2026"
                    className="studio-input"
                  />
                </div>
                <div>
                  <label className="meta-label block mb-1">
                    External Link (optional)
                  </label>
                  <input
                    value={item.external_url}
                    onChange={(e) =>
                      updateLocal(item.id, "external_url", e.target.value)
                    }
                    placeholder="https://..."
                    className="studio-input"
                  />
                </div>
              </div>

              <div>
                <label className="meta-label block mb-2">Description</label>
                <textarea
                  rows={3}
                  value={item.description}
                  onChange={(e) =>
                    updateLocal(item.id, "description", e.target.value)
                  }
                  className="studio-box-input"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 rule-t">
                <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.published}
                    onChange={(e) =>
                      updateLocal(item.id, "published", e.target.checked)
                    }
                    className="accent-[var(--ink)]"
                  />
                  <span>Published</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="border border-[var(--rule)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                    title="Delete exhibition"
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(item)}
                    disabled={savingId === item.id}
                    className="inline-flex items-center gap-2 border border-[var(--ink)] px-5 py-2 text-[10px] uppercase tracking-[0.2em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer"
                  >
                    {savedId === item.id ? (
                      <>
                        <Check size={12} /> Saved
                      </>
                    ) : savingId === item.id ? (
                      "Saving..."
                    ) : (
                      "Save Entry"
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="md:col-span-3">
              <ImageUploadField
                label="Installation / Poster"
                valueUrl={item.image_url}
                folder="exhibitions"
                aspectClass="aspect-[4/5]"
                onUploaded={({ url, path }) => {
                  updateLocal(item.id, "image_url", url);
                  updateLocal(item.id, "image_path", path);
                }}
                onClear={() => {
                  updateLocal(item.id, "image_url", null);
                  updateLocal(item.id, "image_path", null);
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
