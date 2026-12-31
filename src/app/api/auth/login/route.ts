import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getLocalAdminPassword,
  setLocalSessionCookie,
  verifyLocalPassword,
} from "@/lib/auth";
import { getAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  email: z.string().email().optional().or(z.literal("")),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid sign-in credentials." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      if (!email) {
        return NextResponse.json(
          { error: "Email address is required." },
          { status: 400 }
        );
      }
      const requiredEmail = getAdminEmail();
      if (requiredEmail && email.trim().toLowerCase() !== requiredEmail) {
        return NextResponse.json(
          { error: "This account is not authorized for studio access." },
          { status: 403 }
        );
      }

      const supabase = await createServerSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
      }

      return NextResponse.json({ ok: true, mode: "supabase" });
    }

    // Local preview fallback
    const configuredLocalPassword = getLocalAdminPassword();
    if (!configuredLocalPassword) {
      return NextResponse.json(
        {
          error:
            "Local login is disabled in production without Supabase or LOCAL_ADMIN_PASSWORD configured.",
        },
        { status: 503 }
      );
    }

    if (!verifyLocalPassword(password)) {
      return NextResponse.json(
        { error: "Incorrect password." },
        { status: 401 }
      );
    }

    await setLocalSessionCookie(email?.trim() || "local-admin@preview");
    return NextResponse.json({ ok: true, mode: "local" });
  } catch {
    return NextResponse.json({ error: "Sign-in failed." }, { status: 500 });
  }
}
