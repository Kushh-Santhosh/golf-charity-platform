import {
  executeDraw,
  freezeDrawEntries,
  publishDraw,
  runDemoDraw,
  simulateDraw,
} from "@/app/admin/actions";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import { Select } from "@/components/ui/select";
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

export default async function AdminDrawsPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string; error?: string }>;
}) {
  const params = await searchParams;
  const admin = createAdminClient();
  const { data: draws } = await admin
    .from("draws")
    .select("*, draw_simulations(id, generated_numbers, expected_winners, created_at)")
    .order("period_start", { ascending: false });
  const current = draws?.[0];

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Draw management
      </h1>
      <p className="mt-2 text-muted-foreground">
        Freeze entries, inspect simulations, execute once, then publish.
      </p>
      {params.error ? (
        <Alert className="mt-6 border-red-200 bg-red-50 text-red-900">
          {decodeURIComponent(params.error)}
        </Alert>
      ) : null}
      {params.demo === "published" ? (
        <Alert className="mt-6 border-emerald-200 bg-emerald-50 text-emerald-900">
          Demo draw completed and published. The winner can now see the result in
          Winnings.
        </Alert>
      ) : null}

      {current ? (
        <div className="mt-8 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardDescription>Current draw</CardDescription>
                  <CardTitle className="mt-2 text-2xl">{current.name}</CardTitle>
                </div>
                <Badge variant="secondary">{current.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">Cutoff</dt>
                  <dd className="mt-1 font-semibold">{formatDate(current.cutoff_at)}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">Pool</dt>
                  <dd className="mt-1 font-semibold">{formatMoney(current.prize_pool_pence)}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">Mode</dt>
                  <dd className="mt-1 font-semibold">{current.mode}</dd>
                </div>
              </dl>
              {["draft", "entries_frozen", "simulated"].includes(current.status) ? (
                <Alert className="mt-6 border-amber-200 bg-amber-50 text-amber-950">
                  <strong>Demo draw execution</strong>
                  <span className="mt-1 block">
                    Run demo draw freezes eligible score snapshots, randomly
                    selects one entry, creates its winnings record, and publishes
                    the result in one step. No external draw service is used.
                  </span>
                </Alert>
              ) : null}
              <div className="mt-8 flex flex-wrap gap-3">
                {["draft", "entries_frozen", "simulated"].includes(current.status) ? (
                  <form action={runDemoDraw}>
                    <input type="hidden" name="drawId" value={current.id} />
                    <SubmitButton pendingLabel="Running demo draw...">
                      Run demo draw
                    </SubmitButton>
                  </form>
                ) : null}
                {current.status === "draft" ? (
                  <form action={freezeDrawEntries}>
                    <input type="hidden" name="drawId" value={current.id} />
                    <SubmitButton variant="outline" pendingLabel="Freezing…">
                      Freeze entries
                    </SubmitButton>
                  </form>
                ) : null}
                {["entries_frozen", "simulated"].includes(current.status) ? (
                  <form action={executeDraw}>
                    <input type="hidden" name="drawId" value={current.id} />
                    <SubmitButton pendingLabel="Executing…">
                      Execute official draw
                    </SubmitButton>
                  </form>
                ) : null}
                {current.status === "executed" ? (
                  <form action={publishDraw}>
                    <input type="hidden" name="drawId" value={current.id} />
                    <SubmitButton pendingLabel="Publishing…">Publish result</SubmitButton>
                  </form>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Run simulation</CardTitle>
              <CardDescription>
                Simulations never alter official draw state.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={simulateDraw} className="grid gap-4">
                <input type="hidden" name="drawId" value={current.id} />
                <div className="flex flex-col gap-2">
                  <Label htmlFor="mode">Logic</Label>
                  <Select id="mode" name="mode" defaultValue={current.mode}>
                    <option value="random">Random</option>
                    <option value="most_frequent">Most frequent</option>
                    <option value="least_frequent">Least frequent</option>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="iterations">Iterations</Label>
                  <Input
                    id="iterations"
                    name="iterations"
                    type="number"
                    min={1}
                    max={10000}
                    defaultValue={1000}
                  />
                </div>
                <SubmitButton pendingLabel="Simulating…">Run simulation</SubmitButton>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Alert className="mt-8">No draw has been configured.</Alert>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Draw history</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Numbers</TableHead>
                <TableHead>Pool</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(draws ?? []).map((draw) => (
                <TableRow key={draw.id}>
                  <TableCell className="font-semibold">{draw.name}</TableCell>
                  <TableCell>{draw.status}</TableCell>
                  <TableCell>
                    {(draw.official_numbers ?? []).join(" · ") || "Not executed"}
                  </TableCell>
                  <TableCell>{formatMoney(draw.prize_pool_pence)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
