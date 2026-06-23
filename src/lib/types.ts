export type Profile = {
  id: string;
  full_name: string | null;
  country_code: string;
  timezone: string;
  status: "active" | "suspended" | "deactivated";
  onboarding_completed: boolean;
};

export type Charity = {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  country_code: string;
  category: string;
  website_url: string | null;
  hero_image_url: string | null;
  is_featured: boolean;
  status: "draft" | "published" | "archived";
};

export type GolfScore = {
  id: string;
  user_id: string;
  score: number;
  score_date: string;
  created_at: string;
  updated_at: string;
};

export type Draw = {
  id: string;
  name: string;
  period_start: string;
  period_end: string;
  cutoff_at: string;
  mode: "random" | "most_frequent" | "least_frequent";
  status:
    | "draft"
    | "entries_frozen"
    | "simulated"
    | "executed"
    | "published"
    | "settled";
  official_numbers: number[] | null;
  prize_pool_pence: number;
  rollover_pence: number;
  published_at: string | null;
};
