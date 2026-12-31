import fs from "fs/promises";
import path from "path";
import { SEED_EXHIBITIONS, SEED_PHOTOS, SEED_SERIES, SEED_SETTINGS } from "../seed";
import type { Exhibition, Photo, Series, SiteSettings } from "../types";

export interface LocalDatabase {
  settings: SiteSettings;
  series: Series[];
  photos: Photo[];
  exhibitions: Exhibition[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

function buildInitialDb(): LocalDatabase {
  return {
    settings: structuredClone(SEED_SETTINGS),
    series: structuredClone(SEED_SERIES),
    photos: structuredClone(SEED_PHOTOS),
    exhibitions: structuredClone(SEED_EXHIBITIONS),
  };
}

export async function readLocalDb(): Promise<LocalDatabase> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      settings: { ...SEED_SETTINGS, ...(parsed.settings ?? {}) },
      series: Array.isArray(parsed.series) ? parsed.series : structuredClone(SEED_SERIES),
      photos: Array.isArray(parsed.photos) ? parsed.photos : structuredClone(SEED_PHOTOS),
      exhibitions: Array.isArray(parsed.exhibitions)
        ? parsed.exhibitions
        : structuredClone(SEED_EXHIBITIONS),
    };
  } catch {
    const initial = buildInitialDb();
    try {
      await writeLocalDb(initial);
    } catch {
      // Read-only filesystem fallback — return seed in memory.
    }
    return initial;
  }
}

export async function writeLocalDb(db: LocalDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${DATA_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tempPath, DATA_FILE);
}

export async function saveLocalUpload(
  fileBuffer: Buffer,
  filename: string
): Promise<{ url: string; path: string }> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const finalName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  const fullPath = path.join(UPLOADS_DIR, finalName);
  await fs.writeFile(fullPath, fileBuffer);
  return {
    url: `/uploads/${finalName}`,
    path: finalName,
  };
}

export async function removeLocalUpload(storagePath: string | null | undefined): Promise<void> {
  if (!storagePath) return;
  const cleanName = path.basename(storagePath);
  const fullPath = path.join(UPLOADS_DIR, cleanName);
  try {
    await fs.unlink(fullPath);
  } catch {
    // Already removed or missing — ignore.
  }
}
