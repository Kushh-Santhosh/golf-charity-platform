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

type ScoreProfile = { full_name: string | null } | null;

export default async function AdminScoresPage() {
  const admin = createAdminClient();
  const { data: scores } = await admin
    .from("golf_scores")
    .select("id, user_id, score, score_date, updated_at, profiles(full_name)")
    .order("score_date", { ascending: false });

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Score management
      </h1>
      <p className="mt-2 text-muted-foreground">
        Review the scores members have submitted for draw eligibility.
      </p>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Submitted scores</CardTitle>
          <CardDescription>{scores?.length ?? 0} total scores</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Score date</TableHead>
                <TableHead>Last updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(scores ?? []).map((score) => {
                const profile = score.profiles as unknown as ScoreProfile;
                return (
                  <TableRow key={score.id}>
                    <TableCell>
                      <p className="font-semibold">
                        {profile?.full_name ?? "Unnamed member"}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {score.user_id.slice(0, 8)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{score.score} points</Badge>
                    </TableCell>
                    <TableCell>{formatDate(score.score_date)}</TableCell>
                    <TableCell>{formatDate(score.updated_at)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {!scores?.length ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No scores have been submitted yet.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
