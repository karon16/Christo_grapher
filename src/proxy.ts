import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminEmail, isSupabaseConfigured } from "./lib/supabase/config";

const LOCAL_COOKIE_NAME = "cbh_local_admin";

function isValidLocalTokenShape(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  try {
    const decoded = JSON.parse(
      atob(parts[0].replace(/-/g, "+").replace(/_/g, "/"))
    ) as { exp?: number };
    return Boolean(decoded.exp && decoded.exp > Math.floor(Date.now() / 1000));
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { pathname } = request.nextUrl;
  const isAdminPage =
    pathname.startsWith("/admin") && pathname !== "/admin/login";

  if (!isSupabaseConfigured()) {
    if (isAdminPage) {
      const token = request.cookies.get(LOCAL_COOKIE_NAME)?.value;
      if (!isValidLocalTokenShape(token)) {
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }
    }
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh auth token cookie for /admin requests.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminPage) {
    const requiredEmail = getAdminEmail();
    const isAuthorized =
      Boolean(user) &&
      (!requiredEmail || user?.email?.toLowerCase() === requiredEmail);
    if (!isAuthorized) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/auth/:path*"],
};
