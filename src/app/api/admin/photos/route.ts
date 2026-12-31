import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { createPhoto, getAdminPortfolio } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";

const CreatePhotoSchema = z.object({
  series_id: z.string().nullable().default(null),
  title: z.string().max(180).default(""),
  plate_number: z.string().max(40).default(""),
  caption: z.string().max(1200).default(""),
  alt_text: z.string().max(400).default(""),
  location: z.string().max(160).default(""),
  captured_date: z.string().max(80).default(""),
  camera_note: z.string().max(120).default(""),
  image_url: z.string().nullable().default(null),
  image_path: z.string().nullable().default(null),
  layout_span: z
    .enum(["full", "wide-left", "wide-right", "narrow-left", "narrow-right", "center"])
    .default("wide-right"),
  aspect_ratio: z
    .enum(["3:2", "4:5", "1:1", "16:10", "2:3", "4:3"])
    .default("3:2"),
  is_selected: z.boolean().default(false),
  selected_order: z.number().int().min(0).default(0),
  sort_order: z.number().int().min(0).optional(),
  published: z.boolean().default(true),
});

export async function GET() {
  const { response } = await guardAdminApi();
  if (response) return response;

  const portfolio = await getAdminPortfolio();
  return NextResponse.json(portfolio.photos);
}

export async function POST(request: Request) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = CreatePhotoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid photo data.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const portfolio = await getAdminPortfolio();
    const siblings = portfolio.photos.filter(
      (p) => p.series_id === parsed.data.series_id
    );
    const nextSort = parsed.data.sort_order ?? siblings.length;
    const plateNum =
      parsed.data.plate_number ||
      `PL. ${String(siblings.length + 1).padStart(2, "0")}`;

    const created = await createPhoto({
      ...parsed.data,
      plate_number: plateNum,
      sort_order: nextSort,
    });

    const parentSeries = portfolio.series.find(
      (s) => s.id === created.series_id
    );
    revalidatePortfolio(parentSeries?.slug);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create photo." },
      { status: 500 }
    );
  }
}
