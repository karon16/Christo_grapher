import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { createSeries, getAdminPortfolio } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";
import { slugify } from "@/lib/utils";

const CreateSeriesSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().max(180).optional(),
  subtitle: z.string().max(240).default(""),
  location: z.string().max(120).default("Seoul"),
  year: z.string().max(40).default("2026"),
  essay: z.string().max(4000).default(""),
  cover_image_url: z.string().nullable().default(null),
  cover_image_path: z.string().nullable().default(null),
  cover_image_alt: z.string().max(300).default(""),
  expected_frame_count: z.number().int().min(0).max(500).default(0),
  sort_order: z.number().int().min(0).optional(),
  published: z.boolean().default(true),
});

export async function GET() {
  const { response } = await guardAdminApi();
  if (response) return response;

  const portfolio = await getAdminPortfolio();
  return NextResponse.json(portfolio.series);
}

export async function POST(request: Request) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = CreateSeriesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid series data.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const existing = await getAdminPortfolio();
    const nextOrder =
      parsed.data.sort_order ?? existing.series.length;
    const baseSlug = slugify(parsed.data.slug || parsed.data.title) || "untitled-series";
    const slugTaken = existing.series.some((s) => s.slug === baseSlug);
    const finalSlug = slugTaken ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const created = await createSeries({
      ...parsed.data,
      slug: finalSlug,
      sort_order: nextOrder,
    });

    revalidatePortfolio(created.slug);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create series." },
      { status: 500 }
    );
  }
}
