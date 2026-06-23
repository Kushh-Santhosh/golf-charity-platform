import { ResetPasswordForm } from "@/components/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <div className="w-full">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">
        Choose a new password
      </h1>
      <p className="mt-3 text-muted-foreground">
        Use a unique password with at least eight characters.
      </p>
      <div className="mt-8">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
