import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { createExhibition, getAdminPortfolio } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";

const CreateExhibitionSchema = z.object({
  title: z.string().min(1).max(200),
  type: z
    .enum(["Solo Exhibition", "Group Exhibition", "Screening", "Publication", "Talk"])
    .default("Solo Exhibition"),
  venue: z.string().max(200).default(""),
  city: z.string().max(120).default(""),
  country: z.string().max(120).default("South Korea"),
  year: z.string().max(20).default("2026"),
  dates_label: z.string().max(120).default(""),
  status: z.enum(["Upcoming", "Current", "Past"]).default("Past"),
  description: z.string().max(2000).default(""),
  external_url: z.string().max(400).default(""),
  image_url: z.string().nullable().default(null),
  image_path: z.string().nullable().default(null),
  image_alt: z.string().max(300).default(""),
  sort_order: z.number().int().min(0).optional(),
  published: z.boolean().default(true),
});

export async function GET() {
  const { response } = await guardAdminApi();
  if (response) return response;

  const portfolio = await getAdminPortfolio();
  return NextResponse.json(portfolio.exhibitions);
}

export async function POST(request: Request) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = CreateExhibitionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid exhibition data.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const portfolio = await getAdminPortfolio();
    const created = await createExhibition({
      ...parsed.data,
      sort_order: parsed.data.sort_order ?? portfolio.exhibitions.length,
    });

    revalidatePortfolio();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create exhibition." },
      { status: 500 }
    );
  }
}
