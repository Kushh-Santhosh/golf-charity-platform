import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2 font-bold", className)}
      aria-label="GoodRound home"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <HeartHandshake />
      </span>
      {compact ? null : (
        <span className="text-xl tracking-tight">
          Good<span className="text-primary">Round</span>
        </span>
      )}
    </Link>
  );
}
