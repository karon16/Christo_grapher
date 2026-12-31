import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { deleteSeries, updateSeries } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";
import { slugify } from "@/lib/utils";

const UpdateSeriesSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  slug: z.string().min(1).max(180).optional(),
  subtitle: z.string().max(240).optional(),
  location: z.string().max(120).optional(),
  year: z.string().max(40).optional(),
  essay: z.string().max(4000).optional(),
  cover_image_url: z.string().nullable().optional(),
  cover_image_path: z.string().nullable().optional(),
  cover_image_alt: z.string().max(300).optional(),
  expected_frame_count: z.number().int().min(0).max(500).optional(),
  sort_order: z.number().int().min(0).optional(),
  published: z.boolean().optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = UpdateSeriesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid series update.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const patch = {
      ...parsed.data,
      ...(parsed.data.slug ? { slug: slugify(parsed.data.slug) } : {}),
    };

    const updated = await updateSeries(id, patch);
    revalidatePortfolio(updated.slug);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update series." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const { id } = await context.params;
    await deleteSeries(id);
    revalidatePortfolio();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete series." },
      { status: 500 }
    );
  }
}
