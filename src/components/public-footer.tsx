import Link from "next/link";
import { Logo } from "@/components/logo";

export function PublicFooter() {
  return (
    <footer className="border-t bg-[#071b35] text-white">
      <div className="container grid gap-12 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo className="text-white" />
          <p className="mt-5 text-sm leading-6 text-white/65">
            Better rounds, brighter communities. Score honestly, give
            deliberately, and celebrate impact together.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Explore</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/65">
            <Link href="/charities">Charities</Link>
            <Link href="/draws">Draw results</Link>
            <Link href="/#how-it-works">How it works</Link>
          </div>
        </div>
        <div>
          <h2 className="font-semibold">Legal</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/65">
            <Link href="/legal/terms">Terms</Link>
            <Link href="/legal/privacy">Privacy</Link>
            <Link href="/legal/draw-rules">Draw rules</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} GoodRound. Built for the Digital Heroes
        trainee assignment.
      </div>
    </footer>
  );
}
