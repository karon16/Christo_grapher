import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdminApi } from "@/lib/api-auth";
import { reorderPhotos } from "@/lib/data/repository";
import { revalidatePortfolio } from "@/lib/revalidate";

const ReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function POST(request: Request) {
  const { response } = await guardAdminApi();
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = ReorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reorder list." }, { status: 400 });
    }
    await reorderPhotos(parsed.data.orderedIds);
    revalidatePortfolio();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Reorder failed." },
      { status: 500 }
    );
  }
}
