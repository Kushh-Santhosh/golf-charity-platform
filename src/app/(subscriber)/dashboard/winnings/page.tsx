import { Upload } from "lucide-react";
import { submitWinnerClaim } from "@/app/(subscriber)/dashboard/winnings/actions";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/utils";

export default async function WinningsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();
  const { data: winners } = await supabase
    .from("winners")
    .select("id, tier, prize_pence, verification_status, payout_status, draws(name, algorithm_version), winner_claims(status)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Winnings and verification
      </h1>
      <p className="mt-2 text-muted-foreground">
        Submit official score evidence for each result that requires review.
      </p>
      {params.error ? (
        <Alert className="mt-6 border-red-200 bg-red-50 text-red-900">
          {decodeURIComponent(params.error)}
        </Alert>
      ) : null}
      {params.success ? <Alert className="mt-6">Your claim was submitted for review.</Alert> : null}

      <div className="mt-8 flex flex-col gap-6">
        {(winners ?? []).map((winner) => {
          const draw = winner.draws as unknown as {
            algorithm_version: string;
            name: string;
          } | null;
          const claims = winner.winner_claims as unknown as { status: string }[];
          const hasClaim = claims?.length > 0;
          return (
            <Card key={winner.id}>
              <CardHeader className="flex-row items-start justify-between">
                <div>
                  <CardDescription>
                    {draw?.name}
                    {draw?.algorithm_version?.startsWith("demo-")
                      ? " - Demo draw"
                      : ""}
                  </CardDescription>
                  <CardTitle className="mt-2 text-3xl">
                    {formatMoney(winner.prize_pence)}
                  </CardTitle>
                </div>
                <Badge variant={winner.payout_status === "paid" ? "success" : "warning"}>
                  {winner.payout_status}
                </Badge>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tier</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead>Claim</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>{winner.tier}-match</TableCell>
                      <TableCell>{winner.verification_status}</TableCell>
                      <TableCell>
                        {winner.verification_status === "not_required"
                          ? "Not required"
                          : claims?.[0]?.status ?? "Not submitted"}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                {!hasClaim &&
                !["approved", "not_required"].includes(winner.verification_status) ? (
                  <form
                    action={submitWinnerClaim}
                    className="mt-6 grid gap-5 rounded-2xl bg-muted p-5"
                  >
                    <input type="hidden" name="winnerId" value={winner.id} />
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`proof-${winner.id}`}>Score proof</Label>
                      <Input
                        id={`proof-${winner.id}`}
                        name="proof"
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf"
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        JPG, PNG, WebP, or PDF up to 8MB.
                      </p>
                    </div>
                    <label className="flex items-start gap-3 text-sm">
                      <input
                        type="checkbox"
                        name="declarationAccepted"
                        className="mt-1"
                        required
                      />
                      I confirm this evidence is genuine and belongs to the
                      score set used for this draw.
                    </label>
                    <SubmitButton pendingLabel="Uploading proof…">
                      <Upload data-icon="inline-start" /> Submit claim
                    </SubmitButton>
                  </form>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
        {!winners?.length ? (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-lg font-semibold">No winnings yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Keep your score set current—your next round is still ahead.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
