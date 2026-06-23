"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  charityPreferenceSchema,
  scoreSchema,
} from "@/lib/validations";

export async function addScore(formData: FormData) {
  const user = await requireUser();
  const parsed = scoreSchema.safeParse({
    score: formData.get("score"),
    scoreDate: formData.get("scoreDate"),
  });
  if (!parsed.success) redirect("/dashboard/scores?error=invalid-score");

  const supabase = await createClient();
  const { error } = await supabase.rpc("upsert_golf_score", {
    p_user_id: user.id,
    p_score: parsed.data.score,
    p_score_date: parsed.data.scoreDate,
  });
  if (error) redirect(`/dashboard/scores?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/scores");
  redirect("/dashboard/scores?success=score-saved");
}

export async function deleteScore(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  await supabase.from("golf_scores").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/scores");
}

export async function updateCharityPreference(formData: FormData) {
  const user = await requireUser();
  const parsed = charityPreferenceSchema.safeParse({
    charityId: formData.get("charityId"),
    contributionPercentage: formData.get("contributionPercentage"),
  });
  if (!parsed.success) redirect("/dashboard/charity?error=invalid-preference");

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_charity_preference", {
    p_user_id: user.id,
    p_charity_id: parsed.data.charityId,
    p_percentage: parsed.data.contributionPercentage,
  });
  if (error) redirect(`/dashboard/charity?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/charity");
  redirect("/dashboard/charity?success=preference-saved");
}
