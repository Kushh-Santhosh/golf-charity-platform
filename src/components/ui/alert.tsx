import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Alert({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950",
        className,
      )}
      {...props}
    />
  );
}
