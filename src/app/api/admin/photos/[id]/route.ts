import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { deletePhoto, updatePhoto } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";

const UpdatePhotoSchema = z.object({
  series_id: z.string().nullable().optional(),
  title: z.string().max(180).optional(),
  plate_number: z.string().max(40).optional(),
  caption: z.string().max(1200).optional(),
  alt_text: z.string().max(400).optional(),
  location: z.string().max(160).optional(),
  captured_date: z.string().max(80).optional(),
  camera_note: z.string().max(120).optional(),
  image_url: z.string().nullable().optional(),
  image_path: z.string().nullable().optional(),
  layout_span: z
    .enum(["full", "wide-left", "wide-right", "narrow-left", "narrow-right", "center"])
    .optional(),
  aspect_ratio: z
    .enum(["3:2", "4:5", "1:1", "16:10", "2:3", "4:3"])
    .optional(),
  is_selected: z.boolean().optional(),
  selected_order: z.number().int().min(0).optional(),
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
    const parsed = UpdatePhotoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid photo update.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await updatePhoto(id, parsed.data);
    revalidatePortfolio();
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update photo." },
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
    await deletePhoto(id);
    revalidatePortfolio();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete photo." },
      { status: 500 }
    );
  }
}
