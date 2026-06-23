import { saveCharity } from "@/app/admin/actions";
import { SubmitButton } from "@/components/submit-button";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { createAdminClient } from "@/lib/supabase/admin";

export default async function AdminCharitiesPage() {
  const admin = createAdminClient();
  const { data: charities } = await admin
    .from("charities")
    .select("*")
    .order("name");

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Charity management
      </h1>
      <p className="mt-2 text-muted-foreground">
        Publish directory profiles and choose the homepage spotlight.
      </p>
      <div className="mt-8 grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
        <Card>
          <CardHeader>
            <CardTitle>Add a charity</CardTitle>
            <CardDescription>
              New profiles begin as draft unless explicitly published.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={saveCharity} className="grid gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="slug">URL slug</Label>
                <Input id="slug" name="slug" pattern="[a-z0-9-]+" required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" name="category" defaultValue="Community" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="countryCode">Country</Label>
                  <Input id="countryCode" name="countryCode" defaultValue="GB" maxLength={2} />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea id="summary" name="summary" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="description">Full description</Label>
                <Textarea id="description" name="description" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="websiteUrl">Website</Label>
                <Input id="websiteUrl" name="websiteUrl" type="url" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue="draft">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </div>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" name="isFeatured" />
                Feature on homepage
              </label>
              <SubmitButton pendingLabel="Creating charity…">Create charity</SubmitButton>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Directory</CardTitle>
            <CardDescription>
              Existing profiles and publication state
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Featured</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(charities ?? []).map((charity) => (
                  <TableRow key={charity.id}>
                    <TableCell>
                      <p className="font-semibold">{charity.name}</p>
                      <p className="text-xs text-muted-foreground">/{charity.slug}</p>
                    </TableCell>
                    <TableCell>{charity.category}</TableCell>
                    <TableCell>
                      <Badge variant={charity.status === "published" ? "success" : "secondary"}>
                        {charity.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{charity.is_featured ? "Yes" : "No"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
