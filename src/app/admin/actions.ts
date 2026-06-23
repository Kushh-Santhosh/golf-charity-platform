"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { drawSimulationSchema } from "@/lib/validations";

export async function simulateDraw(formData: FormData) {
  const user = await requireAdmin();
  const parsed = drawSimulationSchema.safeParse({
    drawId: formData.get("drawId"),
    mode: formData.get("mode"),
    iterations: formData.get("iterations"),
  });
  if (!parsed.success) redirect("/admin/draws?error=invalid-simulation");
  const supabase = await createClient();
  const { error } = await supabase.rpc("simulate_draw", {
    p_draw_id: parsed.data.drawId,
    p_mode: parsed.data.mode,
    p_iterations: parsed.data.iterations,
    p_actor_id: user.id,
  });
  if (error) redirect(`/admin/draws?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin");
  revalidatePath("/admin/draws");
}

export async function freezeDrawEntries(formData: FormData) {
  const user = await requireAdmin();
  const drawId = String(formData.get("drawId") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("freeze_draw_entries", {
    p_draw_id: drawId,
    p_actor_id: user.id,
  });
  if (error) redirect(`/admin/draws?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/draws");
}

export async function executeDraw(formData: FormData) {
  const user = await requireAdmin();
  const drawId = String(formData.get("drawId") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("execute_official_draw", {
    p_draw_id: drawId,
    p_actor_id: user.id,
  });
  if (error) redirect(`/admin/draws?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin");
  revalidatePath("/admin/draws");
}

export async function publishDraw(formData: FormData) {
  const user = await requireAdmin();
  const drawId = String(formData.get("drawId") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("publish_draw", {
    p_draw_id: drawId,
    p_actor_id: user.id,
  });
  if (error) redirect(`/admin/draws?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin");
  revalidatePath("/admin/draws");
  revalidatePath("/draws");
}

export async function runDemoDraw(formData: FormData) {
  const user = await requireAdmin();
  const drawId = String(formData.get("drawId") ?? "");
  if (!drawId) redirect("/admin/draws?error=missing-draw");

  const supabase = await createClient();
  const { error } = await supabase.rpc("run_demo_draw", {
    p_draw_id: drawId,
    p_actor_id: user.id,
  });

  if (error) redirect(`/admin/draws?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/admin");
  revalidatePath("/admin/draws");
  revalidatePath("/admin/winners");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/draws");
  revalidatePath("/dashboard/winnings");
  revalidatePath("/draws");
  redirect("/admin/draws?demo=published");
}

export async function reviewClaim(formData: FormData) {
  const user = await requireAdmin();
  const claimId = String(formData.get("claimId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const notes = String(formData.get("notes") ?? "");
  if (!["approved", "rejected"].includes(decision)) return;
  const supabase = await createClient();
  await supabase.rpc("review_winner_claim", {
    p_claim_id: claimId,
    p_status: decision,
    p_notes: notes,
    p_actor_id: user.id,
  });
  revalidatePath("/admin/winners");
}

export async function markPayoutPaid(formData: FormData) {
  const user = await requireAdmin();
  const winnerId = String(formData.get("winnerId") ?? "");
  const reference = String(formData.get("reference") ?? "");
  const supabase = await createClient();
  await supabase.rpc("mark_winner_paid", {
    p_winner_id: winnerId,
    p_reference: reference,
    p_actor_id: user.id,
  });
  revalidatePath("/admin/winners");
}

export async function saveCharity(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const payload = {
    name: String(formData.get("name") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
    summary: String(formData.get("summary") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    category: String(formData.get("category") ?? "Community").trim(),
    country_code: String(formData.get("countryCode") ?? "GB").toUpperCase(),
    website_url: String(formData.get("websiteUrl") ?? "") || null,
    status: String(formData.get("status") ?? "draft"),
    is_featured: formData.get("isFeatured") === "on",
    updated_by: user.id,
  };
  const admin = createAdminClient();
  if (id) await admin.from("charities").update(payload).eq("id", id);
  else await admin.from("charities").insert({ ...payload, created_by: user.id });
  revalidatePath("/admin/charities");
  revalidatePath("/charities");
}
