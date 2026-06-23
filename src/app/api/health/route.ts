import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const startedAt = Date.now();
  const admin = createAdminClient();
  const { error } = await admin.from("charities").select("id").limit(1);
  return NextResponse.json(
    {
      status: error ? "degraded" : "ok",
      database: error ? error.message : "connected",
      responseTimeMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    },
    { status: error ? 503 : 200 },
  );
}
