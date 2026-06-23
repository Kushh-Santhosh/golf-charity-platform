import { updateProfile } from "@/app/(subscriber)/dashboard/settings/actions";
import { SubmitButton } from "@/components/submit-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        Account settings
      </h1>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Country and timezone support future regional draw rules.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateProfile} className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                name="fullName"
                defaultValue={profile.full_name ?? ""}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="countryCode">Country code</Label>
              <Input
                id="countryCode"
                name="countryCode"
                defaultValue={profile.country_code}
                minLength={2}
                maxLength={2}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input
                id="timezone"
                name="timezone"
                defaultValue={profile.timezone}
                required
              />
            </div>
            <SubmitButton className="sm:col-span-2" pendingLabel="Saving profile…">
              Save profile
            </SubmitButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
