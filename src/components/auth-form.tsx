"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import type { AuthState } from "@/app/(auth)/actions";

type Action = (
  state: AuthState,
  formData: FormData,
) => Promise<AuthState>;

export function AuthForm({
  mode,
  action,
  next,
}: {
  mode: "login" | "signup" | "forgot";
  action: Action;
  next?: string;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {mode === "signup" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" name="fullName" autoComplete="name" required />
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      {mode !== "forgot" ? (
        <div className="flex flex-col gap-2">
          <div className="flex justify-between gap-4">
            <Label htmlFor="password">Password</Label>
            {mode === "login" ? (
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Forgot password?
              </Link>
            ) : null}
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={8}
            required
          />
        </div>
      ) : null}
      {mode === "signup" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>
      ) : null}
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {state.error ? <Alert className="border-red-200 bg-red-50 text-red-900">{state.error}</Alert> : null}
      {state.success ? <Alert>{state.success}</Alert> : null}
      <SubmitButton className="w-full" pendingLabel="Please wait…">
        {mode === "login"
          ? "Sign in"
          : mode === "signup"
            ? "Create account"
            : "Send reset link"}
      </SubmitButton>
    </form>
  );
}
