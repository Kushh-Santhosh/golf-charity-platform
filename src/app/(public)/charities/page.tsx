import { Search } from "lucide-react";
import { CharityCard } from "@/components/charity-card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/server";
import type { Charity } from "@/lib/types";

export default async function CharitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from("charities")
    .select("*")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("name");
  if (q) query = query.ilike("name", `%${q}%`);
  if (category) query = query.eq("category", category);
  const { data: charities } = await query;

  return (
    <div className="container py-16 sm:py-24">
      <div className="max-w-2xl">
        <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight">
          Find the cause that feels like yours
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          Explore verified charities and choose where your monthly contribution
          should make a difference.
        </p>
      </div>
      <form className="mt-10 flex max-w-xl items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search charities"
            className="pl-10"
          />
        </div>
      </form>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(charities as Charity[] | null)?.map((charity) => (
          <CharityCard key={charity.id} charity={charity} />
        ))}
      </div>
      {!charities?.length ? (
        <div className="mt-12 rounded-3xl border border-dashed p-14 text-center text-muted-foreground">
          No published charities match your search.
        </div>
      ) : null}
    </div>
  );
}
