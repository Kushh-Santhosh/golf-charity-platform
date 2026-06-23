import { ReportsChart } from "@/components/reports-chart";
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
import { formatMoney } from "@/lib/utils";

export default async function ReportsPage() {
  const admin = createAdminClient();
  const [{ data: draws }, { data: charities }] = await Promise.all([
    admin
      .from("draws")
      .select("name, prize_pool_pence, period_end")
      .order("period_end")
      .limit(12),
    admin
      .from("charity_contribution_totals")
      .select("charity_name, total_pence")
      .order("total_pence", { ascending: false }),
  ]);
  const chartData = (draws ?? []).map((draw) => ({
    name: draw.name.replace(" Draw", ""),
    prizePool: draw.prize_pool_pence / 100,
    charity: 0,
  }));

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Reports
      </h1>
      <p className="mt-2 text-muted-foreground">
        Prize-pool movement, charity contribution totals, and draw performance.
      </p>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Prize pool over time</CardTitle>
          <CardDescription>Values shown in pounds</CardDescription>
        </CardHeader>
        <CardContent>
          <ReportsChart data={chartData} />
        </CardContent>
      </Card>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Charity contribution totals</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Charity</TableHead>
                <TableHead>Total recorded</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(charities ?? []).map((charity) => (
                <TableRow key={charity.charity_name}>
                  <TableCell className="font-semibold">{charity.charity_name}</TableCell>
                  <TableCell>{formatMoney(charity.total_pence)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
