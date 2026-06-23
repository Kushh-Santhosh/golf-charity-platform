import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  CircleDollarSign,
  FileCheck2,
  Gauge,
  Heart,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";

const subscriberLinks = [
  { href: "/dashboard", label: "Overview", icon: Gauge },
  { href: "/dashboard/scores", label: "My scores", icon: BarChart3 },
  { href: "/dashboard/charity", label: "My charity", icon: Heart },
  { href: "/dashboard/draws", label: "Draws", icon: CalendarDays },
  { href: "/dashboard/winnings", label: "Winnings", icon: Trophy },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const adminLinks = [
  { href: "/admin", label: "Overview", icon: Gauge },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/scores", label: "Scores", icon: BarChart3 },
  { href: "/admin/charities", label: "Charities", icon: Heart },
  { href: "/admin/draw-entries", label: "Draw entries", icon: ListChecks },
  { href: "/admin/draws", label: "Draws", icon: CalendarDays },
  { href: "/admin/winners", label: "Winners", icon: FileCheck2 },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/audit", label: "Audit log", icon: ShieldCheck },
];

export function AppShell({
  children,
  admin = false,
  userLabel,
}: {
  children: React.ReactNode;
  admin?: boolean;
  userLabel: string;
}) {
  const links = admin ? adminLinks : subscriberLinks;
  return (
    <div className="min-h-screen bg-muted/35 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="hidden min-h-screen flex-col bg-[#071b35] p-5 text-white lg:flex">
        <Logo className="px-2 text-white" />
        <nav className="mt-10 flex flex-col gap-1">
          {links.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white",
                index === 0 && "bg-primary text-white hover:bg-primary",
              )}
            >
              <item.icon />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 pt-5">
          <div className="flex items-center gap-3 px-2">
            <span className="grid size-10 place-items-center rounded-full bg-white/10">
              {admin ? <ShieldCheck /> : <UserRound />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{userLabel}</p>
              <p className="text-xs text-white/50">
                {admin ? "Administrator" : "GoodRound member"}
              </p>
            </div>
          </div>
          <form action={signOut} className="mt-4">
            <Button
              variant="ghost"
              className="w-full justify-start text-white/65 hover:bg-white/10 hover:text-white"
            >
              <LogOut data-icon="inline-start" /> Sign out
            </Button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex h-18 items-center justify-between border-b bg-white px-5 py-4 lg:px-8">
          <div className="lg:hidden">
            <Logo compact />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {userLabel}
            </span>
            <Button variant="outline" size="icon" className="lg:hidden">
              <Menu />
            </Button>
          </div>
        </header>
        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
