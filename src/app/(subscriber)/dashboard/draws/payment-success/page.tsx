import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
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

type DrawSummary = { name: string } | null;

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ drawId?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();

  const { data: transaction } = await supabase
    .from("demo_transactions")
    .select(
      "id, amount_pence, charity_contribution_pence, status, created_at, draws(name)",
    )
    .eq("user_id", user.id)
    .eq("draw_id", params.drawId ?? "")
    .eq("status", "succeeded")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const draw = transaction?.draws as unknown as DrawSummary;

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-6" />
          </div>
          <CardTitle>Payment success</CardTitle>
          <CardDescription>
            Demo Payment Flow - No real payment processing occurs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {transaction ? (
            <>
              <dl className="grid gap-3 rounded-2xl bg-muted p-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt>Draw</dt>
                  <dd className="font-semibold">{draw?.name ?? "Demo draw"}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Entry amount</dt>
                  <dd className="font-semibold">
                    {formatMoney(transaction.amount_pence)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Charity contribution amount</dt>
                  <dd className="font-semibold">
                    {formatMoney(transaction.charity_contribution_pence)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Status</dt>
                  <dd className="font-semibold capitalize">
                    {transaction.status}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Created</dt>
                  <dd className="font-semibold">
                    {formatDate(transaction.created_at)}
                  </dd>
                </div>
              </dl>
              <Button asChild>
                <Link
                  href={`/dashboard/draws/confirmation?drawId=${params.drawId}`}
                >
                  View entry confirmation
                </Link>
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                No completed demo transaction was found for this draw.
              </p>
              <Button asChild variant="outline">
                <Link href="/dashboard/draws">Back to draws</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
