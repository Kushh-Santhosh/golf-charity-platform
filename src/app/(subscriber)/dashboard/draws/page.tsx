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
import { formatDate, formatMoney } from "@/lib/utils";

export default async function MemberDrawsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: entries }, { data: openDraw }] = await Promise.all([
    supabase
      .from("draw_entries")
      .select("id, scores, eligibility_status, match_count, draws(name, period_end, status, official_numbers)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("draws")
      .select("id, name, period_end, prize_pool_pence")
      .eq("status", "draft")
      .order("period_end", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Draw participation
      </h1>
      <p className="mt-2 text-muted-foreground">
        Your frozen score snapshots and published match results.
      </p>
      <Card className="mt-8">
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Join current draw</CardTitle>
            <CardDescription>
              Demo Payment Flow - No real payment processing occurs.
            </CardDescription>
          </div>
          <Button asChild>
            <Link href="/dashboard/draws/join">Join Draw</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {openDraw ? (
            <div className="grid gap-3 rounded-2xl bg-muted p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-muted-foreground">Draw</p>
                <p className="font-semibold">{openDraw.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Period ends</p>
                <p className="font-semibold">{formatDate(openDraw.period_end)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Current prize pool</p>
                <p className="font-semibold">
                  {formatMoney(openDraw.prize_pool_pence)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No draft draw is currently open for demo entries.
            </p>
          )}
        </CardContent>
      </Card>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Entry history</CardTitle>
          <CardDescription>
            Historical entries never change when you update current scores.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Draw</TableHead>
                <TableHead>Scores</TableHead>
                <TableHead>Eligibility</TableHead>
                <TableHead>Matches</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(entries ?? []).map((entry) => {
                const draw = entry.draws as unknown as {
                  name: string;
                  period_end: string;
                } | null;
                return (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <p className="font-semibold">{draw?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(draw?.period_end)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {(entry.scores as number[]).map((score, index) => (
                          <Badge key={`${score}-${index}`} variant="secondary">
                            {score}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{entry.eligibility_status}</TableCell>
                    <TableCell>{entry.match_count ?? "Pending"}</TableCell>
                  </TableRow>
                );
              })}
              {!entries?.length ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    No draw entries have been frozen for your account yet.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
