import { markPayoutPaid, reviewClaim } from "@/app/admin/actions";
import { SubmitButton } from "@/components/submit-button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatMoney } from "@/lib/utils";

export default async function AdminWinnersPage() {
  const admin = createAdminClient();
  const { data: winners } = await admin
    .from("winners")
    .select("id, user_id, tier, prize_pence, verification_status, payout_status, profiles(full_name), draws(name), winner_claims(id, status, reviewer_notes, winner_proofs(storage_path, file_name))")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Winner verification
      </h1>
      <p className="mt-2 text-muted-foreground">
        Review evidence, record a decision, and complete payout tracking.
      </p>
      <div className="mt-8 flex flex-col gap-6">
        {(winners ?? []).map((winner) => {
          const profile = winner.profiles as unknown as { full_name: string | null } | null;
          const draw = winner.draws as unknown as { name: string } | null;
          const claims = winner.winner_claims as unknown as {
            id: string;
            status: string;
            winner_proofs: { storage_path: string; file_name: string }[];
          }[];
          const claim = claims?.[0];
          return (
            <Card key={winner.id}>
              <CardHeader className="flex-row items-start justify-between">
                <div>
                  <CardDescription>{draw?.name} · {winner.tier}-match</CardDescription>
                  <CardTitle className="mt-2">{profile?.full_name ?? "Member"}</CardTitle>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{formatMoney(winner.prize_pence)}</p>
                  <Badge variant={winner.payout_status === "paid" ? "success" : "warning"}>
                    {winner.payout_status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Claim: {claim?.status ?? "Not submitted"} · Verification: {winner.verification_status}
                </p>
                {claim?.status === "pending" ? (
                  <form action={reviewClaim} className="mt-5 grid gap-4 rounded-2xl bg-muted p-5 sm:grid-cols-[1fr_auto_auto]">
                    <input type="hidden" name="claimId" value={claim.id} />
                    <Input name="notes" placeholder="Review notes" required />
                    <SubmitButton name="decision" value="approved" pendingLabel="Saving…">
                      Approve
                    </SubmitButton>
                    <SubmitButton
                      name="decision"
                      value="rejected"
                      variant="destructive"
                      pendingLabel="Saving…"
                    >
                      Reject
                    </SubmitButton>
                  </form>
                ) : null}
                {winner.verification_status === "approved" && winner.payout_status !== "paid" ? (
                  <form action={markPayoutPaid} className="mt-5 flex flex-col gap-3 rounded-2xl bg-muted p-5 sm:flex-row">
                    <input type="hidden" name="winnerId" value={winner.id} />
                    <Input name="reference" placeholder="Bank/payment reference" required />
                    <SubmitButton pendingLabel="Recording…">Mark paid</SubmitButton>
                  </form>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
        {!winners?.length ? (
          <Card>
            <CardContent className="py-14 text-center text-muted-foreground">
              No winner records have been generated.
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
