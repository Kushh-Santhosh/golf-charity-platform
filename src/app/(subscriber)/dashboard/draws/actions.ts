"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function joinDemoDraw(formData: FormData) {
  const user = await requireUser();
  const drawId = String(formData.get("drawId") ?? "");
  const amountPence = Number(formData.get("amountPence") ?? 0);
  const charityContributionPence = Number(
    formData.get("charityContributionPence") ?? 0,
  );

  if (!drawId) redirect("/dashboard/draws/join?error=missing-draw");

  const supabase = await createClient();
  const { error } = await supabase.rpc("join_demo_draw", {
    p_draw_id: drawId,
    p_user_id: user.id,
    p_amount_pence: amountPence,
    p_charity_contribution_pence: charityContributionPence,
  });

  if (error) {
    redirect(
      `/dashboard/draws/join?error=${encodeURIComponent(error.message)}`,
    );
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/draws");
  revalidatePath("/admin");
  revalidatePath("/admin/draws");
  revalidatePath("/admin/draw-entries");
  redirect(`/dashboard/draws/payment-success?drawId=${drawId}`);
}
