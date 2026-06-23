import { Heart } from "lucide-react";
import { updateCharityPreference } from "@/app/(subscriber)/dashboard/actions";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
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
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function MyCharityPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const supabase = await createClient();
  const [charitiesResult, preferenceResult] = await Promise.all([
    supabase
      .from("charities")
      .select("id, name")
      .eq("status", "published")
      .order("name"),
    supabase
      .from("charity_preferences")
      .select("charity_id, percentage, charities(name, summary)")
      .eq("user_id", user.id)
      .is("effective_to", null)
      .maybeSingle(),
  ]);
  const preference = preferenceResult.data as
    | {
        charity_id: string;
        percentage: number;
        charities: { name: string; summary: string } | null;
      }
    | null;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Your charity
      </h1>
      <p className="mt-2 text-muted-foreground">
        Your selection is effective from today and never rewrites past
        contribution records.
      </p>
      {params.error ? (
        <Alert className="mt-6 border-red-200 bg-red-50 text-red-900">
          {decodeURIComponent(params.error)}
        </Alert>
      ) : null}
      {params.success ? <Alert className="mt-6">Charity preference saved.</Alert> : null}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="bg-[#071b35] text-white">
          <CardHeader>
            <span className="grid size-14 place-items-center rounded-2xl bg-primary">
              <Heart />
            </span>
            <CardDescription className="pt-4 text-white/55">
              Current selection
            </CardDescription>
            <CardTitle className="text-3xl">
              {preference?.charities?.name ?? "No charity selected"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-7 text-white/65">
              {preference?.charities?.summary ??
                "Choose a published charity to complete your impact profile."}
            </p>
            {preference ? (
              <p className="mt-6 text-4xl font-bold text-primary">
                {preference.percentage}%
              </p>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Update preference</CardTitle>
            <CardDescription>
              The minimum contribution percentage is 10%.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateCharityPreference} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="charityId">Charity</Label>
                <Select
                  id="charityId"
                  name="charityId"
                  defaultValue={preference?.charity_id}
                  required
                >
                  <option value="">Choose a charity</option>
                  {charitiesResult.data?.map((charity) => (
                    <option key={charity.id} value={charity.id}>
                      {charity.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="contributionPercentage">
                  Contribution percentage
                </Label>
                <Input
                  id="contributionPercentage"
                  name="contributionPercentage"
                  type="number"
                  min={10}
                  max={100}
                  defaultValue={preference?.percentage ?? 10}
                  required
                />
              </div>
              <SubmitButton pendingLabel="Saving preference…">
                Save preference
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
