"use client";

import { useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import type { Photo, PlateAspect, PlateLayout, Series } from "@/lib/types";
import { ASPECT_OPTIONS, LAYOUT_OPTIONS, padNumber } from "@/lib/utils";
import { uploadImageViaApi } from "@/lib/image-optimize";
import { ImageUploadField } from "./ImageUploadField";

export function SeriesDetailEditor({
  initialSeries,
  initialPhotos,
}: {
  initialSeries: Series;
  initialPhotos: Photo[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [series, setSeries] = useState<Series>(initialSeries);
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [savingSeries, setSavingSeries] = useState(false);
  const [seriesMessage, setSeriesMessage] = useState("");
  const [optimizeUploads, setOptimizeUploads] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [savingPlateId, setSavingPlateId] = useState<string | null>(null);
  const [savedPlateId, setSavedPlateId] = useState<string | null>(null);

  const handleSaveSeries = async () => {
    setSavingSeries(true);
    setSeriesMessage("");
    try {
      const res = await fetch(`/api/admin/series/${series.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: series.title,
          slug: series.slug,
          subtitle: series.subtitle,
          location: series.location,
          year: series.year,
          essay: series.essay,
          expected_frame_count: Number(series.expected_frame_count) || 0,
          published: series.published,
          cover_image_url: series.cover_image_url,
          cover_image_path: series.cover_image_path,
          cover_image_alt: series.cover_image_alt,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save series.");
      setSeries(data);
      setSeriesMessage("Series saved.");
      router.refresh();
    } catch (err) {
      setSeriesMessage(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSavingSeries(false);
    }
  };

  const handleBatchUpload = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;

    const layoutCycle: PlateLayout[] = [
      "full",
      "narrow-left",
      "wide-right",
      "center",
      "wide-left",
      "narrow-right",
    ];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadStatus(`Uploading ${i + 1} of ${files.length}: ${file.name}...`);
      try {
        const uploaded = await uploadImageViaApi(
          file,
          series.slug || "plates",
          optimizeUploads
        );
        const cleanTitle = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

        const res = await fetch("/api/admin/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            series_id: series.id,
            title: cleanTitle,
            plate_number: `PL. ${padNumber(photos.length + i + 1)}`,
            alt_text: `${cleanTitle} — ${series.location}, ${series.year}`,
            location: series.location,
            captured_date: series.year,
            image_url: uploaded.url,
            image_path: uploaded.path,
            layout_span: layoutCycle[(photos.length + i) % layoutCycle.length],
            aspect_ratio: "3:2",
            sort_order: photos.length + i,
            published: true,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Could not create plate record.");
        }
        const created = (await res.json()) as Photo;
        setPhotos((prev) => [...prev, created]);
      } catch (err) {
        setUploadStatus(
          `Error on ${file.name}: ${
            err instanceof Error ? err.message : "Upload failed"
          }`
        );
        return;
      }
    }

    setUploadStatus(`Uploaded ${files.length} plate(s).`);
    router.refresh();
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      void handleBatchUpload(e.dataTransfer.files);
    }
  };

  const updateLocalPhoto = <K extends keyof Photo>(
    id: string,
    key: K,
    value: Photo[K]
  ) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [key]: value } : p))
    );
  };

  const handleSavePhoto = async (photo: Photo) => {
    setSavingPlateId(photo.id);
    try {
      const res = await fetch(`/api/admin/photos/${photo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: photo.title,
          plate_number: photo.plate_number,
          caption: photo.caption,
          alt_text: photo.alt_text,
          location: photo.location,
          captured_date: photo.captured_date,
          camera_note: photo.camera_note,
          image_url: photo.image_url,
          image_path: photo.image_path,
          layout_span: photo.layout_span,
          aspect_ratio: photo.aspect_ratio,
          is_selected: photo.is_selected,
          published: photo.published,
        }),
      });
      if (res.ok) {
        setSavedPlateId(photo.id);
        setTimeout(() => setSavedPlateId(null), 1600);
        router.refresh();
      }
    } finally {
      setSavingPlateId(null);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!window.confirm("Remove this plate from the series?")) return;
    const res = await fetch(`/api/admin/photos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    }
  };

  const movePhoto = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setPhotos(copy);

    await fetch("/api/admin/photos/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((p) => p.id) }),
    });
    router.refresh();
  };

  const replacePlateImage = async (photo: Photo, file: File | undefined) => {
    if (!file) return;
    setSavingPlateId(photo.id);
    try {
      const uploaded = await uploadImageViaApi(
        file,
        series.slug || "plates",
        optimizeUploads
      );
      const res = await fetch(`/api/admin/photos/${photo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: uploaded.url,
          image_path: uploaded.path,
        }),
      });
      if (res.ok) {
        const updated = (await res.json()) as Photo;
        setPhotos((prev) => prev.map((p) => (p.id === photo.id ? updated : p)));
        router.refresh();
      }
    } finally {
      setSavingPlateId(null);
    }
  };

  const addEmptyPlate = async () => {
    const res = await fetch("/api/admin/photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        series_id: series.id,
        title: `Untitled Study ${padNumber(photos.length + 1)}`,
        plate_number: `PL. ${padNumber(photos.length + 1)}`,
        alt_text: `Plate ${padNumber(photos.length + 1)} in ${series.title}`,
        location: series.location,
        captured_date: series.year,
        layout_span: "wide-right",
        aspect_ratio: "3:2",
        sort_order: photos.length,
        published: true,
      }),
    });
    if (res.ok) {
      const created = (await res.json()) as Photo;
      setPhotos((prev) => [...prev, created]);
      router.refresh();
    }
  };

  return (
    <div className="space-y-16">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between rule-b pb-6">
        <div>
          <Link
            href="/admin/series"
            className="meta-label hover:text-[var(--ink)]"
          >
            ← Back to Series
          </Link>
          <h1 className="mt-3 font-serif text-[42px] font-light leading-none text-[var(--ink)] md:text-[50px]">
            {series.title}
          </h1>
        </div>

        <Link
          href={`/series/${series.slug}`}
          target="_blank"
          className="inline-flex items-center gap-2 border border-[var(--rule-strong)] px-4 py-2.5 text-[10.5px] uppercase tracking-[0.18em] text-[var(--ink)] hover:border-[var(--ink)]"
        >
          <span>View Public Page</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Series Metadata & Essay Editor */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <p className="folio-num">Series Details &amp; Essay</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="meta-label block mb-1">Title</label>
              <input
                value={series.title}
                onChange={(e) => setSeries({ ...series, title: e.target.value })}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">URL Slug</label>
              <input
                value={series.slug}
                onChange={(e) => setSeries({ ...series, slug: e.target.value })}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Subtitle</label>
              <input
                value={series.subtitle}
                onChange={(e) =>
                  setSeries({ ...series, subtitle: e.target.value })
                }
                className="studio-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="meta-label block mb-1">Location</label>
                <input
                  value={series.location}
                  onChange={(e) =>
                    setSeries({ ...series, location: e.target.value })
                  }
                  className="studio-input"
                />
              </div>
              <div>
                <label className="meta-label block mb-1">Year</label>
                <input
                  value={series.year}
                  onChange={(e) =>
                    setSeries({ ...series, year: e.target.value })
                  }
                  className="studio-input"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="meta-label block mb-2">Opening Essay</label>
            <textarea
              rows={5}
              value={series.essay}
              onChange={(e) => setSeries({ ...series, essay: e.target.value })}
              className="studio-box-input"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2.5 text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={series.published}
                onChange={(e) =>
                  setSeries({ ...series, published: e.target.checked })
                }
                className="accent-[var(--ink)]"
              />
              <span>Published on portfolio</span>
            </label>

            <button
              type="button"
              onClick={handleSaveSeries}
              disabled={savingSeries}
              className="border border-[var(--ink)] bg-[var(--ink)] px-6 py-2.5 text-[10.5px] uppercase tracking-[0.2em] text-[var(--paper)] hover:opacity-85 disabled:opacity-50 cursor-pointer"
            >
              {savingSeries ? "Saving..." : "Save Series"}
            </button>

            {seriesMessage && (
              <span className="meta-label text-[var(--ink)]">{seriesMessage}</span>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <ImageUploadField
            label="Series Cover Override (optional)"
            valueUrl={series.cover_image_url}
            folder={`cover-${series.slug}`}
            aspectClass="aspect-[4/5]"
            onUploaded={({ url, path }) =>
              setSeries((prev) => ({
                ...prev,
                cover_image_url: url,
                cover_image_path: path,
              }))
            }
            onClear={() =>
              setSeries((prev) => ({
                ...prev,
                cover_image_url: null,
                cover_image_path: null,
              }))
            }
          />
          <p className="text-[12px] leading-[1.55] text-[var(--ink-muted)]">
            If omitted, the index hover preview automatically uses the first
            uploaded plate in this series. Remember to click Save Series after
            replacing.
          </p>
        </div>
      </section>

      {/* Drag & Drop Multi-Upload Zone */}
      <section className="rule-t pt-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="folio-num">Plates · {padNumber(photos.length)}</p>
            <h2 className="mt-2 font-serif text-[32px] font-light text-[var(--ink)]">
              Sequence &amp; Upload
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-[12px] text-[var(--ink-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={optimizeUploads}
                onChange={(e) => setOptimizeUploads(e.target.checked)}
                className="accent-[var(--ink)]"
              />
              <span>Auto-optimize WebP (max 2000px)</span>
            </label>
            <button
              type="button"
              onClick={addEmptyPlate}
              className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <Plus size={12} /> Empty Plate
            </button>
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`border border-dashed px-6 py-12 text-center transition-colors ${
            isDragging
              ? "border-[var(--ink)] bg-[var(--paper-subtle)]"
              : "border-[var(--rule-strong)]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            id="batch-plate-upload"
            onChange={(e) => {
              if (e.target.files?.length) {
                void handleBatchUpload(e.target.files);
                e.target.value = "";
              }
            }}
          />
          <Upload
            size={20}
            strokeWidth={1.3}
            className="mx-auto text-[var(--ink-muted)]"
          />
          <p className="mt-3 font-serif text-[22px] font-light text-[var(--ink)]">
            Drop photographs here to add plates
          </p>
          <p className="meta-label mt-2">
            JPEG · PNG · WebP · AVIF — Multiple files supported
          </p>
          <label
            htmlFor="batch-plate-upload"
            className="mt-6 inline-block border border-[var(--ink)] px-5 py-2.5 text-[10.5px] uppercase tracking-[0.2em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer"
          >
            Select Files
          </label>
          {uploadStatus && (
            <p className="mt-4 text-[12.5px] text-[var(--ink)]">{uploadStatus}</p>
          )}
        </div>

        {/* Plate Rows */}
        <div className="space-y-8 pt-4">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="grid grid-cols-1 gap-6 border border-[var(--rule)] p-5 md:grid-cols-12 md:p-6"
            >
              {/* Thumbnail & Replace */}
              <div className="md:col-span-3 space-y-3">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--plate-bg)] rule-all flex items-center justify-center">
                  {photo.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.image_url}
                      alt={photo.alt_text || photo.title}
                      className="h-full w-full object-cover grayscale"
                    />
                  ) : (
                    <span className="meta-label text-center px-3">
                      {photo.plate_number || `PL. ${padNumber(idx + 1)}`}
                      <br />
                      Placeholder
                    </span>
                  )}
                </div>

                <label className="block text-center border border-[var(--rule-strong)] py-2 text-[10px] uppercase tracking-[0.18em] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer">
                  {photo.image_url ? "Replace Image" : "Upload Image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    onChange={(e) =>
                      void replacePlateImage(photo, e.target.files?.[0])
                    }
                  />
                </label>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => movePhoto(idx, -1)}
                      disabled={idx === 0}
                      className="border border-[var(--rule)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-25 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePhoto(idx, 1)}
                      disabled={idx === photos.length - 1}
                      className="border border-[var(--rule)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-25 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="border border-[var(--rule)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                    title="Delete plate"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Fields */}
              <div className="md:col-span-9 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label className="meta-label block mb-1">Plate No.</label>
                    <input
                      value={photo.plate_number}
                      onChange={(e) =>
                        updateLocalPhoto(photo.id, "plate_number", e.target.value)
                      }
                      className="studio-input"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="meta-label block mb-1">Title</label>
                    <input
                      value={photo.title}
                      onChange={(e) =>
                        updateLocalPhoto(photo.id, "title", e.target.value)
                      }
                      className="studio-input"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="meta-label block mb-1">Date</label>
                    <input
                      value={photo.captured_date}
                      onChange={(e) =>
                        updateLocalPhoto(photo.id, "captured_date", e.target.value)
                      }
                      placeholder="March 2026"
                      className="studio-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="meta-label block mb-1">Location</label>
                    <input
                      value={photo.location}
                      onChange={(e) =>
                        updateLocalPhoto(photo.id, "location", e.target.value)
                      }
                      placeholder="Euljiro, Seoul"
                      className="studio-input"
                    />
                  </div>
                  <div>
                    <label className="meta-label block mb-1">Camera / Film</label>
                    <input
                      value={photo.camera_note}
                      onChange={(e) =>
                        updateLocalPhoto(photo.id, "camera_note", e.target.value)
                      }
                      placeholder="Fujifilm X-E4 / Canonet QL19"
                      className="studio-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="meta-label block mb-1">Caption</label>
                  <input
                    value={photo.caption}
                    onChange={(e) =>
                      updateLocalPhoto(photo.id, "caption", e.target.value)
                    }
                    className="studio-input"
                  />
                </div>

                <div>
                  <label className="meta-label block mb-1">
                    Alt Text (accessibility &amp; SEO)
                  </label>
                  <input
                    value={photo.alt_text}
                    onChange={(e) =>
                      updateLocalPhoto(photo.id, "alt_text", e.target.value)
                    }
                    className="studio-input"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="meta-label block mb-1">
                      Editorial Grid Span
                    </label>
                    <select
                      value={photo.layout_span}
                      onChange={(e) =>
                        updateLocalPhoto(
                          photo.id,
                          "layout_span",
                          e.target.value as PlateLayout
                        )
                      }
                      className="studio-input bg-[var(--paper)]"
                    >
                      {LAYOUT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="meta-label block mb-1">Aspect Ratio</label>
                    <select
                      value={photo.aspect_ratio}
                      onChange={(e) =>
                        updateLocalPhoto(
                          photo.id,
                          "aspect_ratio",
                          e.target.value as PlateAspect
                        )
                      }
                      className="studio-input bg-[var(--paper)]"
                    >
                      {ASPECT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 rule-t">
                  <div className="flex flex-wrap items-center gap-5">
                    <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={photo.is_selected}
                        onChange={(e) =>
                          updateLocalPhoto(
                            photo.id,
                            "is_selected",
                            e.target.checked
                          )
                        }
                        className="accent-[var(--ink)]"
                      />
                      <Star size={12} strokeWidth={1.4} />
                      <span>Selected Works</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={photo.published}
                        onChange={(e) =>
                          updateLocalPhoto(
                            photo.id,
                            "published",
                            e.target.checked
                          )
                        }
                        className="accent-[var(--ink)]"
                      />
                      <span>Published</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSavePhoto(photo)}
                    disabled={savingPlateId === photo.id}
                    className="inline-flex items-center gap-2 border border-[var(--ink)] px-5 py-2 text-[10px] uppercase tracking-[0.2em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {savedPlateId === photo.id ? (
                      <>
                        <Check size={12} /> Saved
                      </>
                    ) : savingPlateId === photo.id ? (
                      "Saving..."
                    ) : (
                      "Save Plate"
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
