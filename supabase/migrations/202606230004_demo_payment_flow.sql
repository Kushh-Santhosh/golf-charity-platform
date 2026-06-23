-- Demo-only payment storage and join flow. No real payment processing occurs.
create table if not exists public.demo_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  draw_id uuid not null references public.draws(id) on delete cascade,
  draw_entry_id uuid references public.draw_entries(id) on delete set null,
  amount_pence integer not null check (amount_pence > 0),
  charity_contribution_pence integer not null check (
    charity_contribution_pence >= 0
    and charity_contribution_pence <= amount_pence
  ),
  status text not null default 'succeeded' check (status in ('pending', 'succeeded', 'failed')),
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists demo_transactions_user_created_idx
  on public.demo_transactions(user_id, created_at desc);

create unique index if not exists demo_transactions_one_success_per_draw_user_idx
  on public.demo_transactions(draw_id, user_id)
  where status = 'succeeded';

alter table public.demo_transactions enable row level security;

do $$
begin
  create policy "Users read own demo transactions"
    on public.demo_transactions for select
    using ((select auth.uid()) = user_id);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Admins read demo transactions"
    on public.demo_transactions for select
    using (public.is_admin());
exception
  when duplicate_object then null;
end $$;

create or replace function public.join_demo_draw(
  p_draw_id uuid,
  p_user_id uuid,
  p_amount_pence integer,
  p_charity_contribution_pence integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_draw public.draws%rowtype;
  v_scores smallint[];
  v_entry_id uuid;
  v_transaction_id uuid;
  v_inserted_transaction_id uuid;
begin
  if (select auth.uid()) is null or p_user_id <> (select auth.uid()) then
    raise exception 'You must be signed in to join a demo draw';
  end if;

  if p_amount_pence <= 0 then
    raise exception 'Entry amount must be greater than zero';
  end if;

  if p_charity_contribution_pence < 0 or p_charity_contribution_pence > p_amount_pence then
    raise exception 'Charity contribution must be within the entry amount';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_draw_id::text || p_user_id::text));

  select * into v_draw
  from public.draws
  where id = p_draw_id
    and status = 'draft'
  for update;

  if not found then
    raise exception 'This draw is not open for demo entries';
  end if;

  select array(
    select score.score
    from public.golf_scores score
    where score.user_id = p_user_id
      and score.score_date <= v_draw.cutoff_at::date
    order by score.score_date desc, score.created_at desc
    limit 5
  )::smallint[] into v_scores;

  if cardinality(v_scores) <> 5 then
    raise exception 'Add five scores before joining this demo draw';
  end if;

  insert into public.draw_entries(
    draw_id,
    user_id,
    scores,
    eligibility_status,
    ineligibility_reason
  ) values (
    p_draw_id,
    p_user_id,
    v_scores,
    'eligible',
    null
  )
  on conflict (draw_id, user_id) do nothing
  returning id into v_entry_id;

  if v_entry_id is null then
    select id into v_entry_id
    from public.draw_entries
    where draw_id = p_draw_id
      and user_id = p_user_id;
  end if;

  insert into public.demo_transactions(
    user_id,
    draw_id,
    draw_entry_id,
    amount_pence,
    charity_contribution_pence,
    status,
    metadata
  ) values (
    p_user_id,
    p_draw_id,
    v_entry_id,
    p_amount_pence,
    p_charity_contribution_pence,
    'succeeded',
    jsonb_build_object('demo', true, 'note', 'No real payment processing occurs.')
  )
  on conflict do nothing
  returning id into v_inserted_transaction_id;

  if v_inserted_transaction_id is not null then
    v_transaction_id := v_inserted_transaction_id;

    update public.draws
    set prize_pool_pence = prize_pool_pence + (p_amount_pence - p_charity_contribution_pence)
    where id = p_draw_id;
  else
    select id into v_transaction_id
    from public.demo_transactions
    where draw_id = p_draw_id
      and user_id = p_user_id
      and status = 'succeeded'
    limit 1;
  end if;

  return jsonb_build_object(
    'drawId', p_draw_id,
    'drawEntryId', v_entry_id,
    'transactionId', v_transaction_id,
    'amountPence', p_amount_pence,
    'charityContributionPence', p_charity_contribution_pence,
    'status', 'succeeded'
  );
end;
$$;

revoke all on function public.join_demo_draw(uuid, uuid, integer, integer) from public;
grant execute on function public.join_demo_draw(uuid, uuid, integer, integer) to authenticated;
