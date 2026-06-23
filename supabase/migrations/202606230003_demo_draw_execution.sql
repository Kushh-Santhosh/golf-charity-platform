-- One-click demo draw execution. This intentionally remains separate from the
-- multi-step official draw functions so the production-oriented workflow is
-- preserved while the trainee demo can exercise the full lifecycle safely.
create or replace function public.run_demo_draw(
  p_draw_id uuid,
  p_actor_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_draw public.draws%rowtype;
  v_winning_entry public.draw_entries%rowtype;
  v_entry_count integer;
  v_prize_pence integer;
begin
  if not public.is_admin() or p_actor_id <> (select auth.uid()) then
    raise exception 'Admin access required';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_draw_id::text));

  select * into v_draw
  from public.draws
  where id = p_draw_id
    and status in ('draft', 'entries_frozen', 'simulated')
  for update;

  if not found then
    raise exception 'Only an unpublished draw can be run as a demo';
  end if;

  -- Freeze each active member's latest five scores into this draw. Existing
  -- snapshots are retained, making retries before execution non-destructive.
  insert into public.draw_entries(
    draw_id,
    user_id,
    scores,
    eligibility_status,
    ineligibility_reason
  )
  select
    p_draw_id,
    profile.id,
    array_agg(score.score order by score.score_date desc, score.created_at desc)::smallint[],
    'eligible'::public.eligibility_status,
    null
  from public.profiles profile
  join public.golf_scores score on score.user_id = profile.id
  where profile.status = 'active'
    and score.score_date <= v_draw.cutoff_at::date
  group by profile.id
  having count(*) = 5
  on conflict (draw_id, user_id) do nothing;

  select count(*) into v_entry_count
  from public.draw_entries
  where draw_id = p_draw_id
    and eligibility_status = 'eligible';

  if v_entry_count = 0 then
    raise exception 'No eligible entries have five scores before the draw cutoff';
  end if;

  -- PostgreSQL random() is sufficient for this explicitly non-production demo.
  select * into v_winning_entry
  from public.draw_entries
  where draw_id = p_draw_id
    and eligibility_status = 'eligible'
  order by random()
  limit 1;

  v_prize_pence := v_draw.prize_pool_pence + v_draw.rollover_pence;

  update public.draw_entries
  set match_count = case when id = v_winning_entry.id then 5 else 0 end
  where draw_id = p_draw_id;

  insert into public.draw_tier_pools(
    draw_id,
    tier,
    pool_pence,
    winner_count,
    prize_per_winner_pence,
    remainder_pence
  ) values
    (p_draw_id, 3, 0, 0, 0, 0),
    (p_draw_id, 4, 0, 0, 0, 0),
    (p_draw_id, 5, v_prize_pence, 1, v_prize_pence, 0)
  on conflict (draw_id, tier) do update set
    pool_pence = excluded.pool_pence,
    winner_count = excluded.winner_count,
    prize_per_winner_pence = excluded.prize_per_winner_pence,
    remainder_pence = excluded.remainder_pence;

  insert into public.winners(
    draw_id,
    draw_entry_id,
    user_id,
    tier,
    prize_pence,
    verification_status,
    payout_status
  ) values (
    p_draw_id,
    v_winning_entry.id,
    v_winning_entry.user_id,
    5,
    v_prize_pence,
    'not_required',
    'pending'
  );

  update public.draws
  set
    mode = 'random',
    status = 'published',
    algorithm_version = 'demo-random-entry-v1',
    config_snapshot = coalesce(config_snapshot, '{}'::jsonb) || jsonb_build_object(
      'demo', true,
      'selection', 'random eligible entry',
      'eligibleEntryCount', v_entry_count
    ),
    official_numbers = v_winning_entry.scores,
    execution_hash = encode(
      public.digest(
        p_draw_id::text || v_winning_entry.id::text || v_winning_entry.scores::text || clock_timestamp()::text,
        'sha256'
      ),
      'hex'
    ),
    executed_by = p_actor_id,
    executed_at = now(),
    published_by = p_actor_id,
    published_at = now()
  where id = p_draw_id;

  insert into public.notifications(user_id, type, title, body)
  select
    user_id,
    'draw_result',
    'Demo draw result published',
    case
      when id = v_winning_entry.id then 'You won the demo draw. View your winnings for details.'
      else 'The demo draw result is ready to review.'
    end
  from public.draw_entries
  where draw_id = p_draw_id;

  insert into public.admin_audit_logs(
    actor_id,
    action,
    entity_type,
    entity_id,
    after_data
  ) values (
    p_actor_id,
    'run_demo_draw',
    'draw',
    p_draw_id,
    jsonb_build_object(
      'winnerEntryId', v_winning_entry.id,
      'winnerUserId', v_winning_entry.user_id,
      'scores', v_winning_entry.scores,
      'eligibleEntryCount', v_entry_count,
      'prizePence', v_prize_pence
    )
  );

  return jsonb_build_object(
    'drawId', p_draw_id,
    'winnerUserId', v_winning_entry.user_id,
    'eligibleEntryCount', v_entry_count,
    'prizePence', v_prize_pence
  );
end;
$$;

revoke all on function public.run_demo_draw(uuid, uuid) from public;
grant execute on function public.run_demo_draw(uuid, uuid) to authenticated;
