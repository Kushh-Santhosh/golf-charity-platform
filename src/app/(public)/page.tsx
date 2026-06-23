import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

const steps = [
  {
    icon: Check,
    title: "Record your five",
    copy: "Add your latest five Stableford scores. Your newest score always replaces the oldest.",
  },
  {
    icon: CalendarDays,
    title: "Join the monthly draw",
    copy: "Active members with five valid scores are frozen into a transparent monthly draw.",
  },
  {
    icon: Heart,
    title: "Create local impact",
    copy: "Choose where your contribution goes and see the difference your community makes.",
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const { data: featured } = await supabase
    .from("charities")
    .select("name, slug, summary, category")
    .eq("status", "published")
    .eq("is_featured", true)
    .limit(1)
    .maybeSingle();

  return (
    <>
      <section className="overflow-hidden">
        <div className="container grid min-h-[680px] items-center gap-12 py-16 lg:grid-cols-[0.86fr_1.14fr] lg:py-24">
          <div className="relative z-10">
            <h1 className="max-w-2xl font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Play with
              <br />
              <span className="text-primary">purpose.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground">
              Track your game, support extraordinary charities, and enter our
              transparent monthly prize draw. One honest score at a time.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">
                  Join the next draw <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#how-it-works">See how it works</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <ShieldCheck className="text-emerald-600" /> Transparent rules
              </span>
              <span className="flex items-center gap-2">
                <Heart className="text-primary" /> 10% minimum to charity
              </span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-8 -z-10 rounded-full bg-secondary/70 blur-3xl" />
            <Image
              src="/community-impact.png"
              alt="Volunteers preparing fresh food boxes for local families"
              width={1536}
              height={1024}
              priority
              className="aspect-[6/5] w-full rounded-[2rem] object-cover shadow-soft"
            />
            <div className="absolute -bottom-5 left-5 rounded-2xl bg-white p-4 shadow-soft sm:left-8 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                  <Heart />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Community impact
                  </p>
                  <p className="font-[family-name:var(--font-display)] text-xl font-bold">
                    Shared every month
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y bg-white py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight">
              A better rhythm for your game
            </h2>
            <p className="mt-4 text-muted-foreground">
              Three simple actions connect performance, possibility, and real
              community benefit.
            </p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="relative px-4 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                  <step.icon />
                </span>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                  Step {index + 1}
                </p>
                <h3 className="mt-2 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-7 text-muted-foreground">
                  {step.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container">
          <Card className="overflow-hidden border-0 bg-[#071b35] text-white">
            <div className="grid lg:grid-cols-[1fr_0.8fr]">
              <div className="p-8 sm:p-12">
                <Sparkles className="text-primary" />
                <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-white/55">
                  Featured charity
                </p>
                <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold">
                  {featured?.name ?? "Bright Futures Education"}
                </h2>
                <p className="mt-5 max-w-xl text-lg leading-8 text-white/70">
                  {featured?.summary ??
                    "Helping young people build confidence, practical skills, and a clearer route into opportunity."}
                </p>
                <Button asChild className="mt-8" variant="secondary">
                  <Link href={`/charities/${featured?.slug ?? "bright-futures-education"}`}>
                    Meet this charity <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
              </div>
              <div className="surface-grid grid min-h-72 place-items-center border-t border-white/10 bg-white/5 p-8 lg:border-l lg:border-t-0">
                <div className="max-w-xs text-center">
                  <span className="mx-auto grid size-20 place-items-center rounded-full bg-primary text-white">
                    <Heart className="size-9" />
                  </span>
                  <p className="mt-5 font-[family-name:var(--font-display)] text-3xl font-bold">
                    Give deliberately
                  </p>
                  <p className="mt-2 text-sm leading-6 text-white/60">
                    Your charity choice is visible, adjustable, and recorded
                    against each contribution period.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
