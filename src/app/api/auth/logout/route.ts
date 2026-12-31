import { NextResponse } from "next/server";
import { clearLocalSessionCookie } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  await clearLocalSessionCookie();
  return NextResponse.json({ ok: true });
}
