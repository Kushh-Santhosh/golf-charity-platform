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

export default async function AdminUsersPage() {
  const admin = createAdminClient();
  const { data: profiles } = await admin
    .from("profiles")
    .select("id, full_name, country_code, status, created_at, golf_scores(count), charity_preferences(percentage, charities(name))")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        User management
      </h1>
      <p className="mt-2 text-muted-foreground">
        Account state, score readiness, and active charity allocation.
      </p>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Registered users</CardTitle>
          <CardDescription>{profiles?.length ?? 0} total profiles</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Scores</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(profiles ?? []).map((profile) => {
                const scores = profile.golf_scores as unknown as { count: number }[];
                return (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <p className="font-semibold">{profile.full_name ?? "Unnamed member"}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {profile.id.slice(0, 8)}
                      </p>
                    </TableCell>
                    <TableCell>{profile.country_code}</TableCell>
                    <TableCell>{scores?.[0]?.count ?? 0}/5</TableCell>
                    <TableCell>
                      <Badge variant={profile.status === "active" ? "success" : "warning"}>
                        {profile.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(profile.created_at)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
