create extension if not exists pgcrypto;

create type public.profile_status as enum ('active', 'suspended', 'deactivated');
create type public.app_role as enum ('subscriber', 'admin', 'super_admin', 'support');
create type public.charity_status as enum ('draft', 'published', 'archived');
create type public.draw_mode as enum ('random', 'most_frequent', 'least_frequent');
create type public.draw_status as enum (
  'draft', 'entries_frozen', 'simulated', 'executed', 'published', 'settled'
);
create type public.eligibility_status as enum ('eligible', 'ineligible');
create type public.verification_status as enum (
  'not_required', 'pending', 'approved', 'rejected'
);
create type public.payout_status as enum ('not_ready', 'pending', 'paid', 'failed');
create type public.claim_status as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  country_code text not null default 'GB' check (char_length(country_code) = 2),
  timezone text not null default 'Europe/London',
  status public.profile_status not null default 'active',
  onboarding_completed boolean not null default false,
  terms_accepted_at timestamptz,
  draw_rules_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null default 'subscriber',
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  reason text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create table public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  summary text not null,
  description text not null,
  country_code text not null default 'GB' check (char_length(country_code) = 2),
  category text not null,
  website_url text,
  hero_image_url text,
  status public.charity_status not null default 'draft',
  is_featured boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.charity_media (
  id uuid primary key default gen_random_uuid(),
  charity_id uuid not null references public.charities(id) on delete cascade,
  storage_path text not null,
  media_type text not null check (media_type in ('image', 'video')),
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.charity_events (
  id uuid primary key default gen_random_uuid(),
  charity_id uuid not null references public.charities(id) on delete cascade,
  title text not null,
  description text,
  venue text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.charity_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  charity_id uuid not null references public.charities(id) on delete restrict,
  percentage integer not null check (percentage between 10 and 100),
  effective_from timestamptz not null default now(),
  effective_to timestamptz,
  created_at timestamptz not null default now(),
  check (effective_to is null or effective_to > effective_from)
);

create unique index charity_preferences_one_active_idx
  on public.charity_preferences(user_id) where effective_to is null;
create index charity_preferences_charity_id_idx on public.charity_preferences(charity_id);

create table public.golf_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  score smallint not null check (score between 1 and 45),
  score_date date not null check (score_date <= current_date),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, score_date)
);

create index golf_scores_user_date_idx on public.golf_scores(user_id, score_date desc);

create table public.score_change_logs (
  id uuid primary key default gen_random_uuid(),
  score_id uuid,
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  operation text not null check (operation in ('insert', 'update', 'delete')),
  old_data jsonb,
  new_data jsonb,
  reason text,
  created_at timestamptz not null default now()
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  billing_interval text not null check (billing_interval in ('month', 'year')),
  amount_pence integer not null check (amount_pence > 0),
  currency text not null default 'GBP' check (char_length(currency) = 3),
  prize_pool_percentage integer not null default 45 check (prize_pool_percentage between 0 and 100),
  charity_minimum_percentage integer not null default 10 check (charity_minimum_percentage between 10 and 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid references public.subscription_plans(id) on delete set null,
  provider text not null default 'manual',
  provider_customer_id text,
  provider_subscription_id text unique,
  status text not null default 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_status_idx on public.subscriptions(user_id, status);

create table public.billing_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  provider_transaction_id text unique,
  amount_pence integer not null check (amount_pence >= 0),
  currency text not null default 'GBP',
  status text not null,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create table public.draws (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  period_start date not null,
  period_end date not null,
  cutoff_at timestamptz not null,
  mode public.draw_mode not null default 'random',
  status public.draw_status not null default 'draft',
  algorithm_version text not null default 'v1',
  config_snapshot jsonb not null default '{}'::jsonb,
  official_numbers smallint[],
  execution_hash text,
  prize_pool_pence integer not null default 0 check (prize_pool_pence >= 0),
  rollover_pence integer not null default 0 check (rollover_pence >= 0),
  executed_by uuid references public.profiles(id) on delete set null,
  executed_at timestamptz,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (period_start, period_end),
  check (period_end >= period_start),
  check (official_numbers is null or cardinality(official_numbers) = 5)
);

create table public.draw_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  scores smallint[] not null check (cardinality(scores) = 5),
  eligibility_status public.eligibility_status not null,
  ineligibility_reason text,
  match_count smallint check (match_count between 0 and 5),
  created_at timestamptz not null default now(),
  unique (draw_id, user_id)
);

create index draw_entries_user_idx on public.draw_entries(user_id, created_at desc);

create table public.draw_simulations (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  mode public.draw_mode not null,
  iterations integer not null check (iterations between 1 and 10000),
  generated_numbers smallint[] not null check (cardinality(generated_numbers) = 5),
  expected_winners jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.draw_tier_pools (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  tier smallint not null check (tier in (3, 4, 5)),
  pool_pence integer not null check (pool_pence >= 0),
  winner_count integer not null default 0 check (winner_count >= 0),
  prize_per_winner_pence integer not null default 0 check (prize_per_winner_pence >= 0),
  remainder_pence integer not null default 0 check (remainder_pence >= 0),
  unique (draw_id, tier)
);

create table public.winners (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  draw_entry_id uuid not null references public.draw_entries(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  tier smallint not null check (tier in (3, 4, 5)),
  prize_pence integer not null check (prize_pence >= 0),
  verification_status public.verification_status not null default 'pending',
  payout_status public.payout_status not null default 'not_ready',
  payout_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (draw_id, user_id, tier)
);

create index winners_user_idx on public.winners(user_id, created_at desc);

create table public.winner_claims (
  id uuid primary key default gen_random_uuid(),
  winner_id uuid not null unique references public.winners(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status public.claim_status not null default 'pending',
  declaration_accepted_at timestamptz not null,
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  reviewer_notes text
);

create table public.winner_proofs (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.winner_claims(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  file_size integer not null check (file_size > 0 and file_size <= 8388608),
  created_at timestamptz not null default now()
);

create table public.financial_allocations (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid references public.billing_transactions(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete cascade,
  charity_id uuid references public.charities(id) on delete restrict,
  draw_id uuid references public.draws(id) on delete set null,
  allocation_type text not null check (allocation_type in ('charity', 'prize_pool', 'platform')),
  percentage numeric(5,2) not null check (percentage between 0 and 100),
  amount_pence integer not null check (amount_pence >= 0),
  currency text not null default 'GBP',
  created_at timestamptz not null default now()
);

create index financial_allocations_charity_idx on public.financial_allocations(charity_id);
create index financial_allocations_draw_idx on public.financial_allocations(draw_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  status text not null default 'pending',
  attempts integer not null default 0,
  processed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
for each row execute function public.touch_updated_at();
create trigger charities_touch before update on public.charities
for each row execute function public.touch_updated_at();
create trigger golf_scores_touch before update on public.golf_scores
for each row execute function public.touch_updated_at();
create trigger subscriptions_touch before update on public.subscriptions
for each row execute function public.touch_updated_at();
create trigger draws_touch before update on public.draws
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  insert into public.user_roles (user_id, role)
  values (new.id, 'subscriber');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid())
      and role in ('admin', 'super_admin')
  );
$$;

create or replace function public.upsert_golf_score(
  p_user_id uuid,
  p_score smallint,
  p_score_date date
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_user_id <> (select auth.uid()) and not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  if p_score not between 1 and 45 or p_score_date > current_date then
    raise exception 'Invalid Stableford score or date';
  end if;

  insert into public.golf_scores (user_id, score, score_date)
  values (p_user_id, p_score, p_score_date)
  on conflict (user_id, score_date)
  do update set score = excluded.score, updated_at = now()
  returning id into v_id;

  delete from public.golf_scores
  where id in (
    select id from public.golf_scores
    where user_id = p_user_id
    order by score_date desc, created_at desc
    offset 5
  );
  return v_id;
end;
$$;

create or replace function public.set_charity_preference(
  p_user_id uuid,
  p_charity_id uuid,
  p_percentage integer
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_user_id <> (select auth.uid()) and not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  if p_percentage not between 10 and 100 then
    raise exception 'Contribution percentage must be between 10 and 100';
  end if;
  if not exists (
    select 1 from public.charities where id = p_charity_id and status = 'published'
  ) then
    raise exception 'Charity is not available';
  end if;

  update public.charity_preferences
  set effective_to = now()
  where user_id = p_user_id and effective_to is null;

  insert into public.charity_preferences(user_id, charity_id, percentage)
  values (p_user_id, p_charity_id, p_percentage)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.match_count(p_scores smallint[], p_drawn smallint[])
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_remaining smallint[] := p_drawn;
  v_score smallint;
  v_position integer;
  v_matches integer := 0;
begin
  foreach v_score in array p_scores loop
    v_position := array_position(v_remaining, v_score);
    if v_position is not null then
      v_matches := v_matches + 1;
      v_remaining := v_remaining[1:v_position - 1] || v_remaining[v_position + 1:cardinality(v_remaining)];
    end if;
  end loop;
  return v_matches;
end;
$$;

create or replace function public.generate_draw_numbers(
  p_mode public.draw_mode,
  p_draw_id uuid
)
returns smallint[]
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_result smallint[] := '{}'::smallint[];
  v_number smallint;
  v_scores smallint[];
begin
  select coalesce(array_agg(score), '{}'::smallint[])
  into v_scores
  from (
    select unnest(scores)::smallint as score
    from public.draw_entries
    where draw_id = p_draw_id and eligibility_status = 'eligible'
  ) s;

  for i in 1..5 loop
    if p_mode = 'random' or cardinality(v_scores) = 0 then
      v_number := floor(random() * 45 + 1)::smallint;
    elsif p_mode = 'most_frequent' then
      select score into v_number
      from unnest(v_scores) score
      group by score
      order by count(*) * random() desc
      limit 1;
    else
      select candidate into v_number
      from generate_series(1, 45) candidate
      left join (
        select score, count(*) frequency
        from unnest(v_scores) score
        group by score
      ) f on f.score = candidate
      order by coalesce(f.frequency, 0) + random()
      limit 1;
    end if;
    v_result := array_append(v_result, v_number);
  end loop;
  return v_result;
end;
$$;

create or replace function public.freeze_draw_entries(
  p_draw_id uuid,
  p_actor_id uuid
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;
  perform pg_advisory_xact_lock(hashtext(p_draw_id::text));
  if not exists (select 1 from public.draws where id = p_draw_id and status = 'draft') then
    raise exception 'Draw is not in draft';
  end if;

  insert into public.draw_entries(draw_id, user_id, scores, eligibility_status, ineligibility_reason)
  select
    p_draw_id,
    p.id,
    array_agg(gs.score order by gs.score_date desc)::smallint[],
    'eligible'::public.eligibility_status,
    null
  from public.profiles p
  join public.golf_scores gs on gs.user_id = p.id
  where p.status = 'active'
    and gs.score_date <= (select cutoff_at::date from public.draws where id = p_draw_id)
  group by p.id
  having count(*) = 5
  on conflict (draw_id, user_id) do nothing;

  get diagnostics v_count = row_count;
  update public.draws set status = 'entries_frozen' where id = p_draw_id;
  insert into public.admin_audit_logs(actor_id, action, entity_type, entity_id, after_data)
  values (p_actor_id, 'freeze_entries', 'draw', p_draw_id, jsonb_build_object('entries', v_count));
  return v_count;
end;
$$;

create or replace function public.simulate_draw(
  p_draw_id uuid,
  p_mode public.draw_mode,
  p_iterations integer,
  p_actor_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_numbers smallint[];
  v_id uuid;
  v_three integer;
  v_four integer;
  v_five integer;
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;
  if p_iterations not between 1 and 10000 then
    raise exception 'Iterations must be between 1 and 10000';
  end if;
  if not exists (
    select 1 from public.draws where id = p_draw_id and status in ('entries_frozen', 'simulated')
  ) then raise exception 'Freeze entries first'; end if;

  v_numbers := public.generate_draw_numbers(p_mode, p_draw_id);
  select
    count(*) filter (where public.match_count(scores, v_numbers) = 3),
    count(*) filter (where public.match_count(scores, v_numbers) = 4),
    count(*) filter (where public.match_count(scores, v_numbers) = 5)
  into v_three, v_four, v_five
  from public.draw_entries
  where draw_id = p_draw_id and eligibility_status = 'eligible';

  insert into public.draw_simulations(draw_id, mode, iterations, generated_numbers, expected_winners, created_by)
  values (
    p_draw_id, p_mode, p_iterations, v_numbers,
    jsonb_build_object('3', v_three, '4', v_four, '5', v_five),
    p_actor_id
  ) returning id into v_id;
  update public.draws set status = 'simulated', mode = p_mode where id = p_draw_id;
  return v_id;
end;
$$;

create or replace function public.execute_official_draw(
  p_draw_id uuid,
  p_actor_id uuid
)
returns smallint[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_numbers smallint[];
  v_pool integer;
  v_rollover integer;
  v_tier integer;
  v_tier_pool integer;
  v_winner_count integer;
  v_each integer;
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;
  perform pg_advisory_xact_lock(hashtext(p_draw_id::text));
  select prize_pool_pence, rollover_pence into v_pool, v_rollover
  from public.draws
  where id = p_draw_id and status in ('entries_frozen', 'simulated')
  for update;
  if not found then raise exception 'Draw cannot be executed'; end if;

  v_numbers := public.generate_draw_numbers(
    (select mode from public.draws where id = p_draw_id), p_draw_id
  );
  update public.draw_entries
  set match_count = public.match_count(scores, v_numbers)
  where draw_id = p_draw_id;

  foreach v_tier in array array[3, 4, 5] loop
    v_tier_pool := case v_tier
      when 5 then floor(v_pool * 0.40)::integer + v_rollover
      when 4 then floor(v_pool * 0.35)::integer
      else floor(v_pool * 0.25)::integer
    end;
    select count(*) into v_winner_count
    from public.draw_entries
    where draw_id = p_draw_id and match_count = v_tier;
    v_each := case when v_winner_count > 0 then floor(v_tier_pool::numeric / v_winner_count)::integer else 0 end;

    insert into public.draw_tier_pools(
      draw_id, tier, pool_pence, winner_count, prize_per_winner_pence, remainder_pence
    ) values (
      p_draw_id, v_tier, v_tier_pool, v_winner_count, v_each,
      v_tier_pool - (v_each * v_winner_count)
    );

    if v_winner_count > 0 then
      insert into public.winners(draw_id, draw_entry_id, user_id, tier, prize_pence)
      select p_draw_id, id, user_id, v_tier, v_each
      from public.draw_entries
      where draw_id = p_draw_id and match_count = v_tier;
    end if;
  end loop;

  update public.draws set
    official_numbers = v_numbers,
    execution_hash = encode(digest(p_draw_id::text || v_numbers::text || now()::text, 'sha256'), 'hex'),
    status = 'executed',
    executed_by = p_actor_id,
    executed_at = now()
  where id = p_draw_id;
  insert into public.admin_audit_logs(actor_id, action, entity_type, entity_id, after_data)
  values (p_actor_id, 'execute_draw', 'draw', p_draw_id, jsonb_build_object('numbers', v_numbers));
  return v_numbers;
end;
$$;

create or replace function public.publish_draw(p_draw_id uuid, p_actor_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;
  update public.draws
  set status = 'published', published_by = p_actor_id, published_at = now()
  where id = p_draw_id and status = 'executed';
  if not found then raise exception 'Execute the draw before publishing'; end if;
  insert into public.notifications(user_id, type, title, body)
  select user_id, 'draw_result', 'Draw result published', 'Your draw result is ready to review.'
  from public.draw_entries where draw_id = p_draw_id;
  insert into public.admin_audit_logs(actor_id, action, entity_type, entity_id)
  values (p_actor_id, 'publish_draw', 'draw', p_draw_id);
end;
$$;

create or replace function public.review_winner_claim(
  p_claim_id uuid,
  p_status public.claim_status,
  p_notes text,
  p_actor_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_winner_id uuid;
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;
  update public.winner_claims
  set status = p_status, reviewer_notes = p_notes, reviewed_by = p_actor_id, reviewed_at = now()
  where id = p_claim_id returning winner_id into v_winner_id;
  update public.winners
  set verification_status = p_status::text::public.verification_status,
      payout_status = case when p_status = 'approved' then 'pending' else 'not_ready' end
  where id = v_winner_id;
  insert into public.admin_audit_logs(actor_id, action, entity_type, entity_id, reason)
  values (p_actor_id, 'review_claim_' || p_status::text, 'winner_claim', p_claim_id, p_notes);
end;
$$;

create or replace function public.mark_winner_paid(
  p_winner_id uuid,
  p_reference text,
  p_actor_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;
  update public.winners
  set payout_status = 'paid', payout_reference = p_reference, paid_at = now()
  where id = p_winner_id and verification_status = 'approved';
  if not found then raise exception 'Winner must be approved before payout'; end if;
  insert into public.admin_audit_logs(actor_id, action, entity_type, entity_id, reason)
  values (p_actor_id, 'mark_paid', 'winner', p_winner_id, p_reference);
end;
$$;

create view public.active_charity_preferences
with (security_invoker = true)
as
select cp.*, c.name as charity_name
from public.charity_preferences cp
join public.charities c on c.id = cp.charity_id
where cp.effective_to is null;

create view public.charity_contribution_totals
with (security_invoker = true)
as
select c.id as charity_id, c.name as charity_name, coalesce(sum(fa.amount_pence), 0)::bigint as total_pence
from public.charities c
left join public.financial_allocations fa
  on fa.charity_id = c.id and fa.allocation_type = 'charity'
group by c.id, c.name;

grant execute on function public.upsert_golf_score(uuid, smallint, date) to authenticated;
grant execute on function public.set_charity_preference(uuid, uuid, integer) to authenticated;
grant execute on function public.freeze_draw_entries(uuid, uuid) to authenticated;
grant execute on function public.simulate_draw(uuid, public.draw_mode, integer, uuid) to authenticated;
grant execute on function public.execute_official_draw(uuid, uuid) to authenticated;
grant execute on function public.publish_draw(uuid, uuid) to authenticated;
grant execute on function public.review_winner_claim(uuid, public.claim_status, text, uuid) to authenticated;
grant execute on function public.mark_winner_paid(uuid, text, uuid) to authenticated;
