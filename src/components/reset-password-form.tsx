"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePassword } from "@/app/(auth)/actions";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePassword, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" minLength={8} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" minLength={8} required />
      </div>
      {state.error ? <Alert className="border-red-200 bg-red-50 text-red-900">{state.error}</Alert> : null}
      {state.success ? (
        <Alert>
          {state.success}{" "}
          <Link href="/dashboard" className="font-semibold underline">
            Open dashboard
          </Link>
        </Alert>
      ) : null}
      <SubmitButton pendingLabel="Updating password…">Update password</SubmitButton>
    </form>
  );
}
