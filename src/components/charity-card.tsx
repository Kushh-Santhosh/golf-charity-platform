import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Charity } from "@/lib/types";

export function CharityCard({ charity }: { charity: Charity }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="surface-grid grid h-44 place-items-center bg-secondary">
        <span className="grid size-16 place-items-center rounded-2xl bg-white text-primary shadow-soft">
          <Heart className="size-8" />
        </span>
      </div>
      <CardHeader>
        <div className="mb-2 flex items-center justify-between gap-3">
          <Badge variant="secondary">{charity.category}</Badge>
          <span className="text-xs font-medium text-muted-foreground">
            {charity.country_code}
          </span>
        </div>
        <CardTitle>{charity.name}</CardTitle>
        <CardDescription>{charity.summary}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1" />
      <CardFooter>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/charities/${charity.slug}`}>
            View charity <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
