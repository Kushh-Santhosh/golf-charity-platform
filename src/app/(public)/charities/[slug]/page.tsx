import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ExternalLink, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export default async function CharityProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: charity } = await supabase
    .from("charities")
    .select("*, charity_events(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!charity) notFound();

  return (
    <div className="container py-14 sm:py-20">
      <Button asChild variant="ghost">
        <Link href="/charities">
          <ArrowLeft data-icon="inline-start" /> All charities
        </Link>
      </Button>
      <div className="mt-8 grid gap-12 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <Badge variant="secondary">{charity.category}</Badge>
          <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight">
            {charity.name}
          </h1>
          <p className="mt-5 text-xl leading-8 text-muted-foreground">
            {charity.summary}
          </p>
          <div className="prose prose-slate mt-10 max-w-none whitespace-pre-line leading-8">
            {charity.description}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/signup">
                <Heart data-icon="inline-start" /> Support this charity
              </Link>
            </Button>
            {charity.website_url ? (
              <Button asChild variant="outline">
                <a href={charity.website_url} target="_blank" rel="noreferrer">
                  Visit website <ExternalLink data-icon="inline-end" />
                </a>
              </Button>
            ) : null}
          </div>
        </div>
        <div>
          <Card className="bg-[#071b35] text-white">
            <CardHeader>
              <span className="grid size-12 place-items-center rounded-xl bg-primary">
                <CalendarDays />
              </span>
              <CardTitle className="pt-3 text-2xl">Upcoming events</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {charity.charity_events?.length ? (
                charity.charity_events.map(
                  (event: {
                    id: string;
                    title: string;
                    starts_at: string;
                    venue: string | null;
                  }) => (
                    <div key={event.id} className="rounded-2xl bg-white/8 p-4">
                      <p className="font-semibold">{event.title}</p>
                      <p className="mt-1 text-sm text-white/60">
                        {formatDate(event.starts_at)}
                        {event.venue ? ` · ${event.venue}` : ""}
                      </p>
                    </div>
                  ),
                )
              ) : (
                <p className="text-sm text-white/60">
                  No events are currently scheduled.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
