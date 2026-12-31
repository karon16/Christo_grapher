import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { getAdminPortfolio, updateSettings } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";

const GearItemSchema = z.object({
  name: z.string().min(1).max(120),
  category: z.string().max(60).default(""),
  note: z.string().max(400).default(""),
});

const HeroSlideSchema = z.object({
  image_url: z.string().nullable(),
  image_path: z.string().nullable().default(null),
  alt_text: z.string().max(300).default(""),
});

const SettingsPatchSchema = z.object({
  photographer_name: z.string().min(1).max(120).optional(),
  handle: z.string().max(80).optional(),
  hero_title: z.string().min(1).max(160).optional(),
  hero_subtitle: z.string().max(240).optional(),
  hero_metadata: z.string().max(160).optional(),
  hero_caption: z.string().max(500).optional(),
  hero_image_url: z.string().nullable().optional(),
  hero_image_path: z.string().nullable().optional(),
  hero_image_alt: z.string().max(300).optional(),
  hero_slides_json: z.array(HeroSlideSchema).max(3).optional(),
  about_heading: z.string().max(160).optional(),
  artist_statement: z.string().max(2000).optional(),
  biography: z.string().max(4000).optional(),
  location: z.string().max(160).optional(),
  gear_json: z.array(GearItemSchema).optional(),
  portrait_image_url: z.string().nullable().optional(),
  portrait_image_path: z.string().nullable().optional(),
  portrait_image_alt: z.string().max(300).optional(),
  contact_email: z.string().max(160).optional(),
  instagram_url: z.string().max(300).optional(),
  colophon: z.string().max(800).optional(),
  copyright_line: z.string().max(200).optional(),
  seo_description: z.string().max(400).optional(),
});

export async function GET() {
  const { response } = await guardAdminApi();
  if (response) return response;

  const portfolio = await getAdminPortfolio();
  return NextResponse.json(portfolio.settings);
}

export async function PUT(request: Request) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = SettingsPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings payload.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const patch = { ...parsed.data };
    if (patch.hero_slides_json) {
      const cleaned = patch.hero_slides_json
        .filter((s) => Boolean(s.image_url))
        .slice(0, 3);
      patch.hero_slides_json = cleaned;
      const first = cleaned[0];
      patch.hero_image_url = first?.image_url ?? null;
      patch.hero_image_path = first?.image_path ?? null;
      if (first?.alt_text) {
        patch.hero_image_alt = first.alt_text;
      }
    }

    const updated = await updateSettings(patch);
    revalidatePortfolio();
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings." },
      { status: 500 }
    );
  }
}
