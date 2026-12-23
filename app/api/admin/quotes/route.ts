import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/data";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { moderateQuoteSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session.configured) {
    return NextResponse.json({ ok: false, error: "Database not configured." }, { status: 503 });
  }
  if (!session.isAdmin) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const parsed = moderateQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid quote update." }, { status: 400 });
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("quotes")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) {
    logger.error("admin.quotes.update_failed", { code: error.code });
    return NextResponse.json({ ok: false, error: "Could not update quote." }, { status: 500 });
  }

  logger.info("admin.quotes.moderated", { status: parsed.data.status });
  return NextResponse.json({ ok: true });
}
