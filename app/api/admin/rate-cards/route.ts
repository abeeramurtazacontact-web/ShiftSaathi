import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/data";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { rateCardUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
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

  const parsed = rateCardUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid rate card fields." },
      { status: 400 }
    );
  }

  const { id, ...fields } = parsed.data;
  const supabase = createClient();

  if (id) {
    const { error } = await supabase.from("rate_cards").update(fields).eq("id", id);
    if (error) {
      logger.error("admin.rate_cards.update_failed", { code: error.code });
      return NextResponse.json({ ok: false, error: "Could not update rate card." }, { status: 500 });
    }
  } else {
    const { error } = await supabase.from("rate_cards").insert(fields);
    if (error) {
      logger.error("admin.rate_cards.insert_failed", { code: error.code });
      return NextResponse.json({ ok: false, error: "Could not create rate card." }, { status: 500 });
    }
  }

  logger.info("admin.rate_cards.saved", { city: fields.city, status: fields.status });
  return NextResponse.json({ ok: true });
}
