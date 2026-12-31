import type { PlateAspect, PlateLayout } from "./types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function padNumber(n: number, size = 2): string {
  return String(n).padStart(size, "0");
}

export function formatFrameCount(count: number): string {
  return `${count} ${count === 1 ? "FRAME" : "FRAMES"}`;
}

export function getAspectClass(ratio: PlateAspect): string {
  switch (ratio) {
    case "4:5":
      return "aspect-[4/5]";
    case "2:3":
      return "aspect-[2/3]";
    case "1:1":
      return "aspect-square";
    case "16:10":
      return "aspect-[16/10]";
    case "4:3":
      return "aspect-[4/3]";
    case "3:2":
    default:
      return "aspect-[3/2]";
  }
}

export const LAYOUT_OPTIONS: Array<{ value: PlateLayout; label: string }> = [
  { value: "full", label: "Full width (12 cols)" },
  { value: "wide-left", label: "Wide left (7 cols + right caption)" },
  { value: "wide-right", label: "Wide right (left caption + 7 cols)" },
  { value: "narrow-left", label: "Offset left (5 cols + margin caption)" },
  { value: "narrow-right", label: "Offset right (margin caption + 5 cols)" },
  { value: "center", label: "Centered monograph (8 cols)" },
];

export const ASPECT_OPTIONS: Array<{ value: PlateAspect; label: string }> = [
  { value: "3:2", label: "3:2 Landscape (35mm)" },
  { value: "4:3", label: "4:3 Classic" },
  { value: "16:10", label: "16:10 Wide" },
  { value: "1:1", label: "1:1 Square" },
  { value: "4:5", label: "4:5 Portrait" },
  { value: "2:3", label: "2:3 Vertical (35mm)" },
];

export function formatSafeUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("/") || url.startsWith("https://") || url.startsWith("http://")) {
    return url;
  }
  return "";
}
