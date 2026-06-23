import { CalendarDays, CircleDollarSign, Heart, Users } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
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
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const admin = createAdminClient();
  const [
    profiles,
    currentDraw,
    contributionTotal,
    winnerQueue,
    recentDraws,
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin
      .from("draws")
      .select("*")
      .neq("status", "settled")
      .order("period_start", { ascending: false })
      .limit(1)
      .maybeSingle(),
    admin.from("charity_contribution_totals").select("total_pence"),
    admin
      .from("winner_claims")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    admin
      .from("draws")
      .select("id, name, status, prize_pool_pence, period_end")
      .order("period_end", { ascending: false })
      .limit(6),
  ]);
  const contributed = (contributionTotal.data ?? []).reduce(
    (sum, row) => sum + row.total_pence,
    0,
  );
  const draw = currentDraw.data;

  return (
    <div className="mx-auto max-w-7xl">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
          Operations overview
        </h1>
        <p className="mt-2 text-muted-foreground">
          Draw readiness, impact, and verification at a glance.
        </p>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total users"
          value={String(profiles.count ?? 0)}
          description="Registered platform accounts"
          icon={Users}
        />
        <StatCard
          title="Current prize pool"
          value={formatMoney(draw?.prize_pool_pence ?? 0)}
          description={draw?.name ?? "No active draw"}
          icon={CircleDollarSign}
        />
        <StatCard
          title="Charity contributions"
          value={formatMoney(contributed)}
          description="Recorded across all periods"
          icon={Heart}
        />
        <StatCard
          title="Claims awaiting review"
          value={String(winnerQueue.count ?? 0)}
          description="Winner evidence queue"
          icon={CalendarDays}
        />
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent draws</CardTitle>
          <CardDescription>
            Operational history and current lifecycle status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Draw</TableHead>
                <TableHead>Period end</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pool</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(recentDraws.data ?? []).map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-semibold">{item.name}</TableCell>
                  <TableCell>{formatDate(item.period_end)}</TableCell>
                  <TableCell>
                    <Badge variant={item.status === "published" ? "success" : "secondary"}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatMoney(item.prize_pool_pence)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
