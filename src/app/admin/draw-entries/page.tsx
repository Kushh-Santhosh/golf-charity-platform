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
import { formatDate } from "@/lib/utils";

type EntryProfile = { full_name: string | null } | null;
type EntryDraw = { name: string } | null;

export default async function AdminDrawEntriesPage() {
  const admin = createAdminClient();
  const { data: entries } = await admin
    .from("draw_entries")
    .select(
      "id, user_id, scores, eligibility_status, ineligibility_reason, match_count, created_at, profiles(full_name), draws(name)",
    )
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Draw entries
      </h1>
      <p className="mt-2 text-muted-foreground">
        Frozen score snapshots and eligibility across all draws.
      </p>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Entry history</CardTitle>
          <CardDescription>{entries?.length ?? 0} total entries</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Draw</TableHead>
                <TableHead>Score snapshot</TableHead>
                <TableHead>Eligibility</TableHead>
                <TableHead>Matches</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(entries ?? []).map((entry) => {
                const profile = entry.profiles as unknown as EntryProfile;
                const draw = entry.draws as unknown as EntryDraw;
                return (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <p className="font-semibold">
                        {profile?.full_name ?? "Unnamed member"}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {entry.user_id.slice(0, 8)}
                      </p>
                    </TableCell>
                    <TableCell>{draw?.name ?? "Unknown draw"}</TableCell>
                    <TableCell>{entry.scores.join(" · ")}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          entry.eligibility_status === "eligible"
                            ? "success"
                            : "warning"
                        }
                      >
                        {entry.eligibility_status}
                      </Badge>
                      {entry.ineligibility_reason ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {entry.ineligibility_reason}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell>{entry.match_count ?? "Pending"}</TableCell>
                    <TableCell>{formatDate(entry.created_at)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {!entries?.length ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No draw entries have been frozen yet.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
