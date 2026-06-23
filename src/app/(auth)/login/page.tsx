import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signIn } from "@/app/(auth)/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="w-full">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight">
        Welcome back
      </h1>
      <p className="mt-3 text-muted-foreground">
        Sign in to manage scores, charity impact, and draw participation.
      </p>
      <div className="mt-8">
        <AuthForm mode="login" action={signIn} next={params.next} />
      </div>
      <p className="mt-7 text-center text-sm text-muted-foreground">
        New to GoodRound?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
