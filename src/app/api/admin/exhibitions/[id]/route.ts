import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { deleteExhibition, updateExhibition } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";

const UpdateExhibitionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  type: z
    .enum(["Solo Exhibition", "Group Exhibition", "Screening", "Publication", "Talk"])
    .optional(),
  venue: z.string().max(200).optional(),
  city: z.string().max(120).optional(),
  country: z.string().max(120).optional(),
  year: z.string().max(20).optional(),
  dates_label: z.string().max(120).optional(),
  status: z.enum(["Upcoming", "Current", "Past"]).optional(),
  description: z.string().max(2000).optional(),
  external_url: z.string().max(400).optional(),
  image_url: z.string().nullable().optional(),
  image_path: z.string().nullable().optional(),
  image_alt: z.string().max(300).optional(),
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
    const parsed = UpdateExhibitionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid exhibition update.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await updateExhibition(id, parsed.data);
    revalidatePortfolio();
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update exhibition." },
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
    await deleteExhibition(id);
    revalidatePortfolio();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete exhibition." },
      { status: 500 }
    );
  }
}
