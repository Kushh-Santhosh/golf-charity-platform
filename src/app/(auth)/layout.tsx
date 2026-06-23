import Image from "next/image";
import { Logo } from "@/components/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="flex min-h-screen flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 items-center py-12">
          {children}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-[#071b35] lg:block">
        <Image
          src="/community-impact.png"
          alt="Volunteers creating community impact"
          fill
          className="object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-[#071b35]/35" />
        <blockquote className="absolute bottom-14 left-14 max-w-lg text-white">
          <p className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight">
            “The best round is one that leaves something good behind.”
          </p>
          <footer className="mt-5 text-white/70">The GoodRound promise</footer>
        </blockquote>
      </div>
    </main>
  );
}
