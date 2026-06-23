import Link from "next/link";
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

type DrawSummary = {
  name: string;
  period_end: string;
  status: string;
} | null;

type DemoTransaction = {
  amount_pence: number;
  charity_contribution_pence: number;
  status: string;
  created_at: string;
} | null;

export default async function EntryConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ drawId?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();

  const [{ data: entry }, { data: transaction }] = await Promise.all([
    supabase
      .from("draw_entries")
      .select("id, scores, eligibility_status, created_at, draws(name, period_end, status)")
      .eq("user_id", user.id)
      .eq("draw_id", params.drawId ?? "")
      .maybeSingle(),
    supabase
      .from("demo_transactions")
      .select("amount_pence, charity_contribution_pence, status, created_at")
      .eq("user_id", user.id)
      .eq("draw_id", params.drawId ?? "")
      .eq("status", "succeeded")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const draw = entry?.draws as unknown as DrawSummary;
  const demoTransaction = transaction as DemoTransaction;

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Entry confirmation</CardTitle>
          <CardDescription>
            Your demo draw entry and payment record have been stored.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            Demo Payment Flow - No real payment processing occurs.
          </div>

          {entry ? (
            <>
              <div>
                <p className="text-sm text-muted-foreground">Draw</p>
                <p className="font-semibold">{draw?.name ?? "Demo draw"}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(draw?.period_end)} · {draw?.status}
                </p>
              </div>
              <div>
                <p className="mb-2 text-sm text-muted-foreground">
                  Frozen score snapshot
                </p>
                <div className="flex flex-wrap gap-2">
                  {(entry.scores as number[]).map((score, index) => (
                    <Badge key={`${score}-${index}`} variant="secondary">
                      {score}
                    </Badge>
                  ))}
                </div>
              </div>
              <dl className="grid gap-3 rounded-2xl bg-muted p-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt>Eligibility</dt>
                  <dd className="font-semibold">{entry.eligibility_status}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Entry created</dt>
                  <dd className="font-semibold">
                    {formatDate(entry.created_at)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Entry amount</dt>
                  <dd className="font-semibold">
                    {formatMoney(demoTransaction?.amount_pence ?? 0)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Charity contribution amount</dt>
                  <dd className="font-semibold">
                    {formatMoney(
                      demoTransaction?.charity_contribution_pence ?? 0,
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Demo payment status</dt>
                  <dd className="font-semibold capitalize">
                    {demoTransaction?.status ?? "Not found"}
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No entry was found for this draw.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/draws">Back to draw history</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
