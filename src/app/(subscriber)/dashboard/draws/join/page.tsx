import Link from "next/link";
import { AlertCircle, CreditCard } from "lucide-react";
import { joinDemoDraw } from "@/app/(subscriber)/dashboard/draws/actions";
import { SubmitButton } from "@/components/submit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney } from "@/lib/utils";

const FALLBACK_ENTRY_AMOUNT_PENCE = 1000;
const FALLBACK_CHARITY_PERCENTAGE = 10;

type CharityPreference = {
  percentage: number;
  charities: { name: string } | null;
};

export default async function JoinDrawPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();

  const [{ data: draw }, { data: plan }, { data: preference }, { data: scores }] =
    await Promise.all([
      supabase
        .from("draws")
        .select("id, name, period_end, cutoff_at, prize_pool_pence")
        .eq("status", "draft")
        .order("period_end", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("subscription_plans")
        .select("amount_pence")
        .eq("active", true)
        .order("amount_pence", { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("charity_preferences")
        .select("percentage, charities(name)")
        .eq("user_id", user.id)
        .is("effective_to", null)
        .maybeSingle(),
      supabase
        .from("golf_scores")
        .select("id, score, score_date")
        .eq("user_id", user.id)
        .order("score_date", { ascending: false })
        .limit(5),
    ]);

  const charityPreference = preference as unknown as CharityPreference | null;
  const entryAmountPence =
    plan?.amount_pence ?? FALLBACK_ENTRY_AMOUNT_PENCE;
  const charityPercentage =
    charityPreference?.percentage ?? FALLBACK_CHARITY_PERCENTAGE;
  const charityContributionPence = Math.round(
    (entryAmountPence * charityPercentage) / 100,
  );
  const prizePoolContributionPence =
    entryAmountPence - charityContributionPence;
  const hasFiveScores = (scores?.length ?? 0) >= 5;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Join draw
      </h1>
      <p className="mt-2 text-muted-foreground">
        Review the payment summary and confirm your demo entry.
      </p>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        Demo Payment Flow - No real payment processing occurs.
      </div>

      {params.error ? (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {decodeURIComponent(params.error)}
        </div>
      ) : null}

      {!draw ? (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>No open draft draw</CardTitle>
            <CardDescription>
              There is no draft draw accepting demo entries right now.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/dashboard/draws">Back to draw history</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Payment summary</CardTitle>
              <CardDescription>
                Your entry will use your latest five submitted scores.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="text-sm text-muted-foreground">Draw</p>
                <p className="font-semibold">{draw.name}</p>
                <p className="text-sm text-muted-foreground">
                  Cutoff {formatDate(draw.cutoff_at)}
                </p>
              </div>
              <dl className="grid gap-3 rounded-2xl bg-muted p-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt>Entry amount</dt>
                  <dd className="font-semibold">
                    {formatMoney(entryAmountPence)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Charity contribution amount</dt>
                  <dd className="font-semibold">
                    {formatMoney(charityContributionPence)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Prize pool contribution</dt>
                  <dd className="font-semibold">
                    {formatMoney(prizePoolContributionPence)}
                  </dd>
                </div>
              </dl>
              <div>
                <p className="text-sm text-muted-foreground">Selected charity</p>
                <p className="font-semibold">
                  {charityPreference?.charities?.name ?? "Default charity split"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {charityPercentage}% of the demo entry
                </p>
              </div>
              <div>
                <p className="mb-2 text-sm text-muted-foreground">
                  Score snapshot
                </p>
                <div className="flex flex-wrap gap-2">
                  {(scores ?? []).map((score) => (
                    <Badge key={score.id} variant="secondary">
                      {score.score}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5" />
                Demo payment
              </CardTitle>
              <CardDescription>
                Confirming stores a demo transaction and freezes your draw entry.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {!hasFiveScores ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  <AlertCircle className="mb-2 size-4" />
                  Add five scores before joining this draw.
                </div>
              ) : null}
              <form action={joinDemoDraw}>
                <input type="hidden" name="drawId" value={draw.id} />
                <input
                  type="hidden"
                  name="amountPence"
                  value={entryAmountPence}
                />
                <input
                  type="hidden"
                  name="charityContributionPence"
                  value={charityContributionPence}
                />
                <SubmitButton
                  className="w-full"
                  disabled={!hasFiveScores}
                  pendingLabel="Processing demo payment..."
                >
                  Confirm demo payment
                </SubmitButton>
              </form>
              <Button asChild className="w-full" variant="outline">
                <Link href="/dashboard/draws">Cancel</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
