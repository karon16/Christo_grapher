import { NextResponse } from "next/server";
import { getAdminSession } from "./auth";

export async function guardAdminApi() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, response: null };
}
