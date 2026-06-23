import Link from "next/link";
import { CalendarDays, CircleCheck, Heart, Trophy } from "lucide-react";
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

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [scoresResult, drawResult, preferenceResult, winningsResult] =
    await Promise.all([
      supabase
        .from("golf_scores")
        .select("*")
        .eq("user_id", user.id)
        .order("score_date", { ascending: false }),
      supabase
        .from("draws")
        .select("*")
        .in("status", ["draft", "entries_frozen", "simulated"])
        .order("cutoff_at", { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("charity_preferences")
        .select("percentage, charities(name)")
        .eq("user_id", user.id)
        .is("effective_to", null)
        .maybeSingle(),
      supabase
        .from("winners")
        .select("prize_pence, payout_status")
        .eq("user_id", user.id),
    ]);

  const scores = scoresResult.data ?? [];
  const draw = drawResult.data;
  const preference = preferenceResult.data as
    | { percentage: number; charities: { name: string } | null }
    | null;
  const totalWon = (winningsResult.data ?? []).reduce(
    (sum, win) => sum + win.prize_pence,
    0,
  );
  const eligible = scores.length === 5;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
            Your GoodRound
          </h1>
          <p className="mt-2 text-muted-foreground">
            Five scores, one cause, and a fresh chance each month.
          </p>
        </div>
        <Badge variant={eligible ? "success" : "warning"}>
          {eligible ? "Draw ready" : `${5 - scores.length} scores needed`}
        </Badge>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CircleCheck className="text-emerald-600" />
            <CardDescription className="pt-3">Draw eligibility</CardDescription>
            <CardTitle>{eligible ? "Eligible" : "Incomplete"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {eligible
                ? "Your five current scores are ready for the next cutoff."
                : "Complete your score set before the monthly cutoff."}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CalendarDays className="text-primary" />
            <CardDescription className="pt-3">Next draw</CardDescription>
            <CardTitle>{draw?.name ?? "To be scheduled"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Cutoff {formatDate(draw?.cutoff_at)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Trophy className="text-sky-600" />
            <CardDescription className="pt-3">Total winnings</CardDescription>
            <CardTitle>{formatMoney(totalWon)}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/winnings" className="text-sm font-semibold text-primary">
              View claims and payouts
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Latest scores</CardTitle>
              <CardDescription>Stableford · newest first</CardDescription>
            </div>
            <Button asChild size="sm">
              <Link href="/dashboard/scores">Manage scores</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scores.length ? (
                  scores.map((score, index) => (
                    <TableRow key={score.id}>
                      <TableCell>{formatDate(score.score_date)}</TableCell>
                      <TableCell className="font-bold">{score.score}</TableCell>
                      <TableCell>
                        <Badge variant={index === 0 ? "success" : "secondary"}>
                          {index === 0 ? "Latest" : "Current"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                      No scores yet. Add your first Stableford round.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="bg-[#071b35] text-white">
          <CardHeader>
            <span className="grid size-12 place-items-center rounded-2xl bg-primary">
              <Heart />
            </span>
            <CardDescription className="pt-3 text-white/55">
              Your charity
            </CardDescription>
            <CardTitle className="text-2xl">
              {preference?.charities?.name ?? "Choose your cause"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-white/65">
              {preference
                ? `${preference.percentage}% of your configured contribution supports this charity.`
                : "Select a charity and contribution percentage to complete your profile."}
            </p>
            <Button asChild variant="secondary" className="mt-6">
              <Link href="/dashboard/charity">Manage charity</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
