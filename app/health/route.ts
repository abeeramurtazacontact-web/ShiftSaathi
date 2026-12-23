import { NextResponse } from "next/server";
import { getServerConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

export function GET() {
  try {
    const cfg = getServerConfig();
    return NextResponse.json(
      {
        status: "ok",
        supabaseConfigured: cfg.supabaseConfigured,
        aiConfigured: Boolean(cfg.geminiApiKey),
        turnstileConfigured: Boolean(cfg.turnstileSecretKey),
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { status: "degraded", timestamp: new Date().toISOString() },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
