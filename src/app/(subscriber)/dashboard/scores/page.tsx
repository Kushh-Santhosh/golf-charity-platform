import { Trash2 } from "lucide-react";
import { addScore, deleteScore } from "@/app/(subscriber)/dashboard/actions";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export default async function ScoresPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: scores } = await supabase
    .from("golf_scores")
    .select("*")
    .eq("user_id", user.id)
    .order("score_date", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Score management
      </h1>
      <p className="mt-2 text-muted-foreground">
        Keep exactly your five latest dated Stableford scores. A sixth score
        removes the oldest automatically.
      </p>

      {params.error ? (
        <Alert className="mt-6 border-red-200 bg-red-50 text-red-900">
          {decodeURIComponent(params.error)}
        </Alert>
      ) : null}
      {params.success ? <Alert className="mt-6">Score saved successfully.</Alert> : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
        <Card>
          <CardHeader>
            <CardTitle>Add or update a score</CardTitle>
            <CardDescription>
              Using an existing date updates that round; it never creates a
              duplicate.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={addScore} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="scoreDate">Round date</Label>
                <Input
                  id="scoreDate"
                  name="scoreDate"
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="score">Stableford score</Label>
                <Input
                  id="score"
                  name="score"
                  type="number"
                  min={1}
                  max={45}
                  inputMode="numeric"
                  required
                />
              </div>
              <SubmitButton pendingLabel="Saving score…">
                Save score
              </SubmitButton>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current score set</CardTitle>
            <CardDescription>
              {(scores ?? []).length}/5 scores entered
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Stableford</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(scores ?? []).map((score) => (
                  <TableRow key={score.id}>
                    <TableCell>{formatDate(score.score_date)}</TableCell>
                    <TableCell className="text-lg font-bold">
                      {score.score}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={deleteScore}>
                        <input type="hidden" name="id" value={score.id} />
                        <Button
                          type="submit"
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete score from ${formatDate(score.score_date)}`}
                        >
                          <Trash2 />
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))}
                {!scores?.length ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                      Your score set is empty.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
