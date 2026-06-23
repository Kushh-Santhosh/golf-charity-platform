import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function createMonthlyDraw(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const periodStart = new Date(Date.UTC(year, month, 1));
  const periodEnd = new Date(Date.UTC(year, month + 1, 0));
  const cutoff = new Date(Date.UTC(year, month + 1, -2, 20));
  const name = `${periodEnd.toLocaleString("en-GB", { month: "long", timeZone: "UTC" })} ${year} Draw`;
  const isoDate = (date: Date) => date.toISOString().slice(0, 10);
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("draws")
    .upsert(
      {
        name,
        period_start: isoDate(periodStart),
        period_end: isoDate(periodEnd),
        cutoff_at: cutoff.toISOString(),
        mode: "random",
        status: "draft",
      },
      { onConflict: "period_start,period_end", ignoreDuplicates: true },
    )
    .select("id, name, status")
    .maybeSingle();

  return error
    ? NextResponse.json({ error: error.message }, { status: 500 })
    : NextResponse.json({ draw: data, created: Boolean(data) });
}

export const GET = createMonthlyDraw;
export const POST = createMonthlyDraw;
