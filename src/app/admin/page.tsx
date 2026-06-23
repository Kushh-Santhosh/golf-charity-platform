import { BarChart3, Heart, ListChecks, Users } from "lucide-react";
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
  const [profiles, scores, charities, drawEntries, recentDraws] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin.from("golf_scores").select("id", { count: "exact", head: true }),
    admin.from("charities").select("id", { count: "exact", head: true }),
    admin.from("draw_entries").select("id", { count: "exact", head: true }),
    admin
      .from("draws")
      .select("id, name, status, prize_pool_pence, period_end")
      .order("period_end", { ascending: false })
      .limit(6),
  ]);
  return (
    <div className="mx-auto max-w-7xl">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
          Admin dashboard
        </h1>
        <p className="mt-2 text-muted-foreground">
          Platform activity and draw participation at a glance.
        </p>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={String(profiles.count ?? 0)}
          description="Registered platform accounts"
          icon={Users}
        />
        <StatCard
          title="Total Scores"
          value={String(scores.count ?? 0)}
          description="Golf scores submitted"
          icon={BarChart3}
        />
        <StatCard
          title="Total Charities"
          value={String(charities.count ?? 0)}
          description="Charity directory records"
          icon={Heart}
        />
        <StatCard
          title="Total Draw Entries"
          value={String(drawEntries.count ?? 0)}
          description="Frozen draw snapshots"
          icon={ListChecks}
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
