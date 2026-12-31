import crypto from "crypto";
import { isSupabaseConfigured, STORAGE_BUCKET } from "../supabase/config";
import {
  createPublicSupabaseClient,
  createServerSupabaseClient,
} from "../supabase/server";
import {
  readLocalDb,
  removeLocalUpload,
  saveLocalUpload,
  writeLocalDb,
} from "./local-store";
import { SEED_SETTINGS } from "../seed";
import type {
  Exhibition,
  Photo,
  PortfolioSnapshot,
  Series,
  SeriesWithCount,
  SiteSettings,
} from "../types";

export function enrichSeriesWithCounts(
  seriesList: Series[],
  photos: Photo[]
): SeriesWithCount[] {
  return [...seriesList]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((s) => {
      const seriesPhotos = photos
        .filter((p) => p.series_id === s.id)
        .sort((a, b) => a.sort_order - b.sort_order);
      const firstWithImage = seriesPhotos.find((p) => Boolean(p.image_url));
      return {
        ...s,
        photo_count: seriesPhotos.length,
        preview_image_url: s.cover_image_url || firstWithImage?.image_url || null,
        preview_image_alt:
          s.cover_image_alt || firstWithImage?.alt_text || `${s.title} cover frame`,
      };
    });
}

function normalizeSettings(row: Partial<SiteSettings> | null | undefined): SiteSettings {
  if (!row) return { ...SEED_SETTINGS };
  const rawSlides = Array.isArray(row.hero_slides_json)
    ? row.hero_slides_json
        .filter((s) => s && typeof s === "object")
        .slice(0, 3)
        .map((s) => ({
          image_url: s.image_url ?? null,
          image_path: s.image_path ?? null,
          alt_text: typeof s.alt_text === "string" ? s.alt_text : "",
        }))
    : [];

  const hero_slides_json =
    rawSlides.length > 0
      ? rawSlides
      : row.hero_image_url
        ? [
            {
              image_url: row.hero_image_url,
              image_path: row.hero_image_path ?? null,
              alt_text: row.hero_image_alt || SEED_SETTINGS.hero_image_alt,
            },
          ]
        : [];

  return {
    ...SEED_SETTINGS,
    ...row,
    gear_json: Array.isArray(row.gear_json) ? row.gear_json : SEED_SETTINGS.gear_json,
    hero_slides_json,
  };
}

// ---------------------------------------------------------------------
// READS
// ---------------------------------------------------------------------

export async function getPublicPortfolio(): Promise<PortfolioSnapshot> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createPublicSupabaseClient();
      const [settingsRes, seriesRes, photosRes, exhibitionsRes] = await Promise.all([
        supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        supabase
          .from("series")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("photos")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("exhibitions")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true }),
      ]);

      return {
        settings: normalizeSettings(settingsRes.data as SiteSettings | null),
        series: (seriesRes.data as Series[]) ?? [],
        photos: (photosRes.data as Photo[]) ?? [],
        exhibitions: (exhibitionsRes.data as Exhibition[]) ?? [],
        mode: "supabase",
      };
    } catch {
      const local = await readLocalDb();
      return {
        settings: normalizeSettings(local.settings),
        series: local.series.filter((s) => s.published).sort((a, b) => a.sort_order - b.sort_order),
        photos: local.photos.filter((p) => p.published).sort((a, b) => a.sort_order - b.sort_order),
        exhibitions: local.exhibitions
          .filter((e) => e.published)
          .sort((a, b) => a.sort_order - b.sort_order),
        mode: "supabase",
      };
    }
  }

  const local = await readLocalDb();
  return {
    settings: normalizeSettings(local.settings),
    series: local.series.filter((s) => s.published).sort((a, b) => a.sort_order - b.sort_order),
    photos: local.photos.filter((p) => p.published).sort((a, b) => a.sort_order - b.sort_order),
    exhibitions: local.exhibitions
      .filter((e) => e.published)
      .sort((a, b) => a.sort_order - b.sort_order),
    mode: "local",
  };
}

export async function getAdminPortfolio(): Promise<PortfolioSnapshot> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const [settingsRes, seriesRes, photosRes, exhibitionsRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("series").select("*").order("sort_order", { ascending: true }),
      supabase.from("photos").select("*").order("sort_order", { ascending: true }),
      supabase.from("exhibitions").select("*").order("sort_order", { ascending: true }),
    ]);

    return {
      settings: normalizeSettings(settingsRes.data as SiteSettings | null),
      series: (seriesRes.data as Series[]) ?? [],
      photos: (photosRes.data as Photo[]) ?? [],
      exhibitions: (exhibitionsRes.data as Exhibition[]) ?? [],
      mode: "supabase",
    };
  }

  const local = await readLocalDb();
  return {
    settings: normalizeSettings(local.settings),
    series: [...local.series].sort((a, b) => a.sort_order - b.sort_order),
    photos: [...local.photos].sort((a, b) => a.sort_order - b.sort_order),
    exhibitions: [...local.exhibitions].sort((a, b) => a.sort_order - b.sort_order),
    mode: "local",
  };
}

export async function getSeriesBySlug(slug: string): Promise<{
  series: Series | null;
  photos: Photo[];
  allSeries: SeriesWithCount[];
  settings: SiteSettings;
}> {
  const portfolio = await getPublicPortfolio();
  const series = portfolio.series.find((s) => s.slug === slug) ?? null;
  const photos = series
    ? portfolio.photos
        .filter((p) => p.series_id === series.id)
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];
  return {
    series,
    photos,
    allSeries: enrichSeriesWithCounts(portfolio.series, portfolio.photos),
    settings: portfolio.settings,
  };
}

// ---------------------------------------------------------------------
// SETTINGS MUTATION
// ---------------------------------------------------------------------

export async function updateSettings(
  patch: Partial<Omit<SiteSettings, "id" | "updated_at">>
): Promise<SiteSettings> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("site_settings")
      .upsert({ id: 1, ...patch, updated_at: now })
      .select("*")
      .single();
    if (error) {
      if (error.message.includes("hero_slides_json")) {
        throw new Error(
          "Please run the 1-line SQL migration in Supabase SQL Editor first: alter table public.site_settings add column if not exists hero_slides_json jsonb not null default '[]'::jsonb;"
        );
      }
      throw new Error(error.message);
    }
    return normalizeSettings(data as SiteSettings);
  }

  const db = await readLocalDb();
  db.settings = { ...db.settings, ...patch, id: 1, updated_at: now };
  await writeLocalDb(db);
  return db.settings;
}

// ---------------------------------------------------------------------
// SERIES MUTATIONS
// ---------------------------------------------------------------------

export async function createSeries(
  input: Omit<Series, "id" | "created_at" | "updated_at">
): Promise<Series> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("series")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Series;
  }

  const db = await readLocalDb();
  const created: Series = {
    ...input,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.series.push(created);
  await writeLocalDb(db);
  return created;
}

export async function updateSeries(
  id: string,
  patch: Partial<Omit<Series, "id" | "created_at" | "updated_at">>
): Promise<Series> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("series")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Series;
  }

  const db = await readLocalDb();
  const index = db.series.findIndex((s) => s.id === id);
  if (index === -1) throw new Error("Series not found.");
  db.series[index] = { ...db.series[index], ...patch, updated_at: now };
  await writeLocalDb(db);
  return db.series[index];
}

export async function deleteSeries(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data: photos } = await supabase
      .from("photos")
      .select("image_path")
      .eq("series_id", id);
    const { data: series } = await supabase
      .from("series")
      .select("cover_image_path")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("series").delete().eq("id", id);
    if (error) throw new Error(error.message);

    const pathsToDelete = [
      ...(photos ?? []).map((p) => p.image_path).filter(Boolean),
      series?.cover_image_path,
    ].filter(Boolean) as string[];

    if (pathsToDelete.length > 0) {
      await supabase.storage.from(STORAGE_BUCKET).remove(pathsToDelete);
    }
    return;
  }

  const db = await readLocalDb();
  const targetSeries = db.series.find((s) => s.id === id);
  const childPhotos = db.photos.filter((p) => p.series_id === id);
  db.series = db.series.filter((s) => s.id !== id);
  db.photos = db.photos.filter((p) => p.series_id !== id);
  await writeLocalDb(db);

  await removeLocalUpload(targetSeries?.cover_image_path);
  for (const photo of childPhotos) {
    await removeLocalUpload(photo.image_path);
  }
}

// ---------------------------------------------------------------------
// PHOTO MUTATIONS
// ---------------------------------------------------------------------

export async function createPhoto(
  input: Omit<Photo, "id" | "created_at" | "updated_at">
): Promise<Photo> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("photos")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Photo;
  }

  const db = await readLocalDb();
  const created: Photo = {
    ...input,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.photos.push(created);
  await writeLocalDb(db);
  return created;
}

export async function updatePhoto(
  id: string,
  patch: Partial<Omit<Photo, "id" | "created_at" | "updated_at">>
): Promise<Photo> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("photos")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Photo;
  }

  const db = await readLocalDb();
  const index = db.photos.findIndex((p) => p.id === id);
  if (index === -1) throw new Error("Photo not found.");
  db.photos[index] = { ...db.photos[index], ...patch, updated_at: now };
  await writeLocalDb(db);
  return db.photos[index];
}

export async function deletePhoto(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data: photo } = await supabase
      .from("photos")
      .select("image_path")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("photos").delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (photo?.image_path) {
      await supabase.storage.from(STORAGE_BUCKET).remove([photo.image_path]);
    }
    return;
  }

  const db = await readLocalDb();
  const target = db.photos.find((p) => p.id === id);
  db.photos = db.photos.filter((p) => p.id !== id);
  await writeLocalDb(db);
  await removeLocalUpload(target?.image_path);
}

export async function reorderPhotos(orderedIds: string[]): Promise<void> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await Promise.all(
      orderedIds.map((id, idx) =>
        supabase
          .from("photos")
          .update({ sort_order: idx, updated_at: now })
          .eq("id", id)
      )
    );
    return;
  }

  const db = await readLocalDb();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
  db.photos = db.photos.map((p) => {
    const next = orderMap.get(p.id);
    return next !== undefined ? { ...p, sort_order: next, updated_at: now } : p;
  });
  await writeLocalDb(db);
}

// ---------------------------------------------------------------------
// EXHIBITION MUTATIONS
// ---------------------------------------------------------------------

export async function createExhibition(
  input: Omit<Exhibition, "id" | "created_at" | "updated_at">
): Promise<Exhibition> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("exhibitions")
      .insert(input)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Exhibition;
  }

  const db = await readLocalDb();
  const created: Exhibition = {
    ...input,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.exhibitions.push(created);
  await writeLocalDb(db);
  return created;
}

export async function updateExhibition(
  id: string,
  patch: Partial<Omit<Exhibition, "id" | "created_at" | "updated_at">>
): Promise<Exhibition> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("exhibitions")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as Exhibition;
  }

  const db = await readLocalDb();
  const index = db.exhibitions.findIndex((e) => e.id === id);
  if (index === -1) throw new Error("Exhibition not found.");
  db.exhibitions[index] = { ...db.exhibitions[index], ...patch, updated_at: now };
  await writeLocalDb(db);
  return db.exhibitions[index];
}

export async function deleteExhibition(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data: ex } = await supabase
      .from("exhibitions")
      .select("image_path")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("exhibitions").delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (ex?.image_path) {
      await supabase.storage.from(STORAGE_BUCKET).remove([ex.image_path]);
    }
    return;
  }

  const db = await readLocalDb();
  const target = db.exhibitions.find((e) => e.id === id);
  db.exhibitions = db.exhibitions.filter((e) => e.id !== id);
  await writeLocalDb(db);
  await removeLocalUpload(target?.image_path);
}

// ---------------------------------------------------------------------
// MEDIA UPLOAD / DELETE
// ---------------------------------------------------------------------

export async function uploadMediaFile(
  fileBuffer: Buffer,
  filename: string,
  contentType: string,
  folder = "plates"
): Promise<{ url: string; path: string }> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
    const objectPath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, fileBuffer, {
        contentType,
        upsert: false,
        cacheControl: "31536000",
      });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);
    return { url: data.publicUrl, path: objectPath };
  }

  return saveLocalUpload(fileBuffer, filename);
}
