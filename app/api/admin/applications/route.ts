import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/data";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { updateApplicationStatusSchema } from "@/lib/validation";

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

  const parsed = updateApplicationStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid application update." }, { status: 400 });
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("mover_applications")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) {
    logger.error("admin.applications.update_failed", { code: error.code });
    return NextResponse.json({ ok: false, error: "Could not update application." }, { status: 500 });
  }

  logger.info("admin.applications.updated", { status: parsed.data.status });
  return NextResponse.json({ ok: true });
}
