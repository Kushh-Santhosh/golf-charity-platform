import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/app/(auth)/actions";

export default function SignupPage() {
  return (
    <div className="w-full">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight">
        Start with purpose
      </h1>
      <p className="mt-3 text-muted-foreground">
        Create your account, choose a charity, then add your latest five scores.
      </p>
      <div className="mt-8">
        <AuthForm mode="signup" action={signUp} />
      </div>
      <p className="mt-7 text-center text-sm text-muted-foreground">
        Already a member?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
