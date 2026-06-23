import Link from "next/link";
import { requestPasswordReset } from "@/app/(auth)/actions";
import { AuthForm } from "@/components/auth-form";

export default function ForgotPasswordPage() {
  return (
    <div className="w-full">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">
        Reset your password
      </h1>
      <p className="mt-3 text-muted-foreground">
        We will email a secure recovery link to your account.
      </p>
      <div className="mt-8">
        <AuthForm mode="forgot" action={requestPasswordReset} />
      </div>
      <Link
        href="/login"
        className="mt-7 block text-center text-sm font-semibold text-primary"
      >
        Return to sign in
      </Link>
    </div>
  );
}
