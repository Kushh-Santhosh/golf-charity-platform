"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export async function submitWinnerClaim(formData: FormData) {
  const user = await requireUser();
  const winnerId = String(formData.get("winnerId") ?? "");
  const proofEntry = formData.get("proof");
  const accepted = formData.get("declarationAccepted") === "on";

  if (!winnerId || !(proofEntry instanceof File) || !accepted) {
    redirect("/dashboard/winnings?error=missing-claim-details");
  }
  const file = proofEntry as File;
  if (!allowedTypes.has(file.type) || file.size > 8 * 1024 * 1024) {
    redirect("/dashboard/winnings?error=invalid-proof-file");
  }

  const supabase = await createClient();
  const { data: winner } = await supabase
    .from("winners")
    .select("id")
    .eq("id", winnerId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!winner) redirect("/dashboard/winnings?error=winner-not-found");

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const path = `${user.id}/${winnerId}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from("winner-proofs")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    redirect(`/dashboard/winnings?error=${encodeURIComponent(uploadError.message)}`);
  }

  const { data: claim, error: claimError } = await supabase
    .from("winner_claims")
    .upsert(
      {
        winner_id: winnerId,
        user_id: user.id,
        status: "pending",
        declaration_accepted_at: new Date().toISOString(),
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "winner_id" },
    )
    .select("id")
    .single();
  if (claimError) redirect(`/dashboard/winnings?error=${encodeURIComponent(claimError.message)}`);
  if (!claim) redirect("/dashboard/winnings?error=claim-not-created");

  await supabase.from("winner_proofs").insert({
    claim_id: claim.id,
    storage_path: path,
    file_name: file.name,
    mime_type: file.type,
    file_size: file.size,
  });
  revalidatePath("/dashboard/winnings");
  redirect("/dashboard/winnings?success=claim-submitted");
}
