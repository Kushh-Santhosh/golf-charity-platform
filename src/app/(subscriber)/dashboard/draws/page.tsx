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
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export default async function MemberDrawsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: entries } = await supabase
    .from("draw_entries")
    .select("id, scores, eligibility_status, match_count, draws(name, period_end, status, official_numbers)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Draw participation
      </h1>
      <p className="mt-2 text-muted-foreground">
        Your frozen score snapshots and published match results.
      </p>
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
