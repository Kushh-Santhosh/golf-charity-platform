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

export default async function AuditPage() {
  const admin = createAdminClient();
  const { data: logs } = await admin
    .from("admin_audit_logs")
    .select("id, action, entity_type, entity_id, reason, created_at, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Audit log
      </h1>
      <p className="mt-2 text-muted-foreground">
        Consequential administrative actions are immutable and attributable.
      </p>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Newest events first</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(logs ?? []).map((log) => {
                const profile = log.profiles as unknown as { full_name: string | null } | null;
                return (
                  <TableRow key={log.id}>
                    <TableCell><Badge variant="secondary">{log.action}</Badge></TableCell>
                    <TableCell>{log.entity_type} · {log.entity_id?.slice(0, 8)}</TableCell>
                    <TableCell>{profile?.full_name ?? "System"}</TableCell>
                    <TableCell>{log.reason ?? "—"}</TableCell>
                    <TableCell>{formatDate(log.created_at)}</TableCell>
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
