"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "lucide-react";
import type { GearItem, HeroSlide, SiteSettings } from "@/lib/types";
import { ImageUploadField } from "./ImageUploadField";

export function SettingsEditor({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(() => {
    const existing = initialSettings.hero_slides_json ?? [];
    const normalizedSlides: HeroSlide[] = [0, 1, 2].map((i) => ({
      image_url: existing[i]?.image_url ?? (i === 0 ? initialSettings.hero_image_url : null),
      image_path: existing[i]?.image_path ?? (i === 0 ? initialSettings.hero_image_path : null),
      alt_text: existing[i]?.alt_text ?? (i === 0 ? initialSettings.hero_image_alt : ""),
    }));
    return { ...initialSettings, hero_slides_json: normalizedSlides };
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const update = <K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const updateHeroSlide = (index: number, patch: Partial<HeroSlide>) => {
    setSettings((prev) => {
      const nextSlides: HeroSlide[] = [0, 1, 2].map((i) => ({
        ...(prev.hero_slides_json[i] ?? {
          image_url: null,
          image_path: null,
          alt_text: "",
        }),
      }));
      nextSlides[index] = { ...nextSlides[index], ...patch };
      return {
        ...prev,
        hero_slides_json: nextSlides,
        hero_image_url: nextSlides[0]?.image_url ?? null,
        hero_image_path: nextSlides[0]?.image_path ?? null,
        hero_image_alt: nextSlides[0]?.alt_text || prev.hero_image_alt,
      };
    });
  };

  const updateGear = (index: number, patch: Partial<GearItem>) => {
    setSettings((prev) => ({
      ...prev,
      gear_json: prev.gear_json.map((g, i) =>
        i === index ? { ...g, ...patch } : g
      ),
    }));
  };

  const addGear = () => {
    setSettings((prev) => ({
      ...prev,
      gear_json: [
        ...prev.gear_json,
        { name: "", category: "Lens / Film", note: "" },
      ],
    }));
  };

  const removeGear = (index: number) => {
    setSettings((prev) => ({
      ...prev,
      gear_json: prev.gear_json.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photographer_name: settings.photographer_name,
          handle: settings.handle,
          hero_title: settings.hero_title,
          hero_subtitle: settings.hero_subtitle,
          hero_metadata: settings.hero_metadata,
          hero_caption: settings.hero_caption,
          hero_image_url: settings.hero_image_url,
          hero_image_path: settings.hero_image_path,
          hero_image_alt: settings.hero_image_alt,
          hero_slides_json: settings.hero_slides_json
            .filter((s) => Boolean(s.image_url))
            .slice(0, 3),
          about_heading: settings.about_heading,
          artist_statement: settings.artist_statement,
          biography: settings.biography,
          location: settings.location,
          gear_json: settings.gear_json.filter((g) => g.name.trim().length > 0),
          portrait_image_url: settings.portrait_image_url,
          portrait_image_path: settings.portrait_image_path,
          portrait_image_alt: settings.portrait_image_alt,
          contact_email: settings.contact_email,
          instagram_url: settings.instagram_url,
          colophon: settings.colophon,
          copyright_line: settings.copyright_line,
          seo_description: settings.seo_description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings.");
      const returnedSlides: HeroSlide[] = [0, 1, 2].map((i) => ({
        image_url: data.hero_slides_json?.[i]?.image_url ?? null,
        image_path: data.hero_slides_json?.[i]?.image_path ?? null,
        alt_text: data.hero_slides_json?.[i]?.alt_text ?? "",
      }));
      setSettings({ ...data, hero_slides_json: returnedSlides });
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between rule-b pb-8">
        <div>
          <p className="folio-num">Editorial Copy &amp; Identity</p>
          <h1 className="mt-3 font-serif text-[42px] font-light leading-none text-[var(--ink)] md:text-[52px]">
            Site Texts &amp; Gear
          </h1>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-6 py-3 text-[10.5px] uppercase tracking-[0.2em] text-[var(--paper)] hover:opacity-85 disabled:opacity-50 cursor-pointer"
        >
          {saved ? (
            <>
              <Check size={14} /> Saved Changes
            </>
          ) : saving ? (
            "Saving..."
          ) : (
            "Save All Settings"
          )}
        </button>
      </div>

      {error && (
        <p className="border border-[var(--ink)] p-4 text-[13px]">{error}</p>
      )}

      {/* Hero Section */}
      <section className="space-y-10">
        <div className="space-y-6 max-w-3xl">
          <p className="folio-num">01 / Opening Hero</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="meta-label block mb-1">Photographer Name</label>
              <input
                value={settings.photographer_name}
                onChange={(e) => update("photographer_name", e.target.value)}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Instagram Handle</label>
              <input
                value={settings.handle}
                onChange={(e) => update("handle", e.target.value)}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Hero Display Title</label>
              <input
                value={settings.hero_title}
                onChange={(e) => update("hero_title", e.target.value)}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Hero Metadata Line</label>
              <input
                value={settings.hero_metadata}
                onChange={(e) => update("hero_metadata", e.target.value)}
                className="studio-input"
              />
            </div>
          </div>
          <div>
            <label className="meta-label block mb-1">Hero Subtitle</label>
            <input
              value={settings.hero_subtitle}
              onChange={(e) => update("hero_subtitle", e.target.value)}
              className="studio-input"
            />
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <p className="meta-label text-[var(--ink)]">
              Hero Background Slideshow (up to 3 images)
            </p>
            <p className="mt-1 text-[12.5px] text-[var(--ink-muted)]">
              Cycles automatically every 12 seconds on the homepage with a calm
              crossfade. Click Save All Settings after uploading or replacing.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[0, 1, 2].map((slotIdx) => {
              const slide = settings.hero_slides_json[slotIdx] ?? {
                image_url: null,
                image_path: null,
                alt_text: "",
              };
              return (
                <div
                  key={slotIdx}
                  className="space-y-4 border border-[var(--rule)] p-5"
                >
                  <ImageUploadField
                    label={`Hero Slide 0${slotIdx + 1}`}
                    valueUrl={slide.image_url}
                    folder={`hero-0${slotIdx + 1}`}
                    aspectClass="aspect-[16/10]"
                    onUploaded={({ url, path }) =>
                      updateHeroSlide(slotIdx, {
                        image_url: url,
                        image_path: path,
                      })
                    }
                    onClear={() =>
                      updateHeroSlide(slotIdx, {
                        image_url: null,
                        image_path: null,
                        alt_text: "",
                      })
                    }
                  />
                  <div>
                    <label className="meta-label block mb-1">Alt Text</label>
                    <input
                      value={slide.alt_text}
                      onChange={(e) =>
                        updateHeroSlide(slotIdx, { alt_text: e.target.value })
                      }
                      placeholder="Short description of photograph"
                      className="studio-input"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="grid grid-cols-1 gap-10 rule-t pt-12 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <p className="folio-num">02 / About &amp; Statement</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="meta-label block mb-1">Statement Heading</label>
              <input
                value={settings.about_heading}
                onChange={(e) => update("about_heading", e.target.value)}
                className="studio-input"
              />
            </div>
            <div>
              <label className="meta-label block mb-1">Location</label>
              <input
                value={settings.location}
                onChange={(e) => update("location", e.target.value)}
                className="studio-input"
              />
            </div>
          </div>
          <div>
            <label className="meta-label block mb-2">Artist Statement</label>
            <textarea
              rows={4}
              value={settings.artist_statement}
              onChange={(e) => update("artist_statement", e.target.value)}
              className="studio-box-input"
            />
          </div>
          <div>
            <label className="meta-label block mb-2">Biography</label>
            <textarea
              rows={4}
              value={settings.biography}
              onChange={(e) => update("biography", e.target.value)}
              className="studio-box-input"
            />
          </div>
        </div>
        <div className="lg:col-span-5">
          <ImageUploadField
            label="Portrait or Camera Study"
            valueUrl={settings.portrait_image_url}
            folder="about"
            aspectClass="aspect-[4/5]"
            onUploaded={({ url, path }) => {
              update("portrait_image_url", url);
              update("portrait_image_path", path);
            }}
            onClear={() => {
              update("portrait_image_url", null);
              update("portrait_image_path", null);
            }}
          />
        </div>
      </section>

      {/* Gear List */}
      <section className="rule-t pt-12 space-y-6">
        <div className="flex items-center justify-between">
          <p className="folio-num">03 / Cameras &amp; Gear</p>
          <button
            type="button"
            onClick={addGear}
            className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
          >
            <Plus size={12} /> Add Gear
          </button>
        </div>

        <div className="space-y-4">
          {settings.gear_json.map((gear, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-4 border border-[var(--rule)] p-5 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-3">
                <label className="meta-label block mb-1">Category</label>
                <input
                  value={gear.category}
                  onChange={(e) =>
                    updateGear(idx, { category: e.target.value })
                  }
                  placeholder="Digital / 35mm Film"
                  className="studio-input"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="meta-label block mb-1">Camera / Lens</label>
                <input
                  value={gear.name}
                  onChange={(e) => updateGear(idx, { name: e.target.value })}
                  placeholder="Fujifilm X-E4"
                  className="studio-input"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="meta-label block mb-1">Notes</label>
                <input
                  value={gear.note}
                  onChange={(e) => updateGear(idx, { note: e.target.value })}
                  className="studio-input"
                />
              </div>
              <div className="sm:col-span-1 flex sm:justify-end">
                <button
                  type="button"
                  onClick={() => removeGear(idx)}
                  className="border border-[var(--rule)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact, Colophon & SEO */}
      <section className="rule-t pt-12 space-y-6">
        <p className="folio-num">04 / Contact, Colophon &amp; SEO</p>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="meta-label block mb-1">Contact Email</label>
            <input
              type="email"
              value={settings.contact_email}
              onChange={(e) => update("contact_email", e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="meta-label block mb-1">Instagram URL</label>
            <input
              value={settings.instagram_url}
              onChange={(e) => update("instagram_url", e.target.value)}
              className="studio-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="meta-label block mb-1">Copyright Line</label>
            <input
              value={settings.copyright_line}
              onChange={(e) => update("copyright_line", e.target.value)}
              className="studio-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="meta-label block mb-2">Colophon</label>
            <textarea
              rows={2}
              value={settings.colophon}
              onChange={(e) => update("colophon", e.target.value)}
              className="studio-box-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="meta-label block mb-2">SEO Meta Description</label>
            <textarea
              rows={2}
              value={settings.seo_description}
              onChange={(e) => update("seo_description", e.target.value)}
              className="studio-box-input"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
