"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const countryCode = String(formData.get("countryCode") ?? "GB").toUpperCase();
  const timezone = String(formData.get("timezone") ?? "Europe/London");
  const supabase = await createClient();
  await supabase
    .from("profiles")
    .update({ full_name: fullName, country_code: countryCode, timezone })
    .eq("id", user.id);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
}
