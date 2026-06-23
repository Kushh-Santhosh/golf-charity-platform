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
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatMoney } from "@/lib/utils";

export default async function PublicDrawsPage() {
  const supabase = await createClient();
  const { data: draws } = await supabase
    .from("draws")
    .select("id, name, period_end, official_numbers, prize_pool_pence, status, algorithm_version")
    .eq("status", "published")
    .order("period_end", { ascending: false });

  return (
    <div className="container py-16 sm:py-24">
      <div className="max-w-2xl">
        <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold">
          Published draws
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          Every official draw is published with its numbers, prize pool, and
          immutable execution record.
        </p>
      </div>
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Draw history</CardTitle>
          <CardDescription>Latest official result first</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Draw</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Numbers</TableHead>
                <TableHead>Prize pool</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(draws ?? []).map((draw) => (
                <TableRow key={draw.id}>
                  <TableCell className="font-semibold">
                    {draw.name}
                    {draw.algorithm_version?.startsWith("demo-") ? (
                      <Badge className="ml-2" variant="secondary">Demo</Badge>
                    ) : null}
                  </TableCell>
                  <TableCell>{formatDate(draw.period_end)}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {(draw.official_numbers ?? []).map(
                        (number: number, index: number) => (
                          <Badge key={`${number}-${index}`} variant="secondary">
                            {number}
                          </Badge>
                        ),
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{formatMoney(draw.prize_pool_pence)}</TableCell>
                </TableRow>
              ))}
              {!draws?.length ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
                    The first public draw will appear here after publication.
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
