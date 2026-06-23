alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.charities enable row level security;
alter table public.charity_media enable row level security;
alter table public.charity_events enable row level security;
alter table public.charity_preferences enable row level security;
alter table public.golf_scores enable row level security;
alter table public.score_change_logs enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_transactions enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.draw_simulations enable row level security;
alter table public.draw_tier_pools enable row level security;
alter table public.winners enable row level security;
alter table public.winner_claims enable row level security;
alter table public.winner_proofs enable row level security;
alter table public.financial_allocations enable row level security;
alter table public.notifications enable row level security;
alter table public.webhook_events enable row level security;

create policy profiles_self_select on public.profiles for select to authenticated
using ((select auth.uid()) = id or public.is_admin());
create policy profiles_self_update on public.profiles for update to authenticated
using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy user_roles_self_select on public.user_roles for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());

create policy audit_admin_select on public.admin_audit_logs for select to authenticated
using (public.is_admin());

create policy charities_public_select on public.charities for select to anon, authenticated
using (status = 'published' or public.is_admin());
create policy charities_admin_all on public.charities for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy charity_media_public_select on public.charity_media for select to anon, authenticated
using (exists (select 1 from public.charities c where c.id = charity_id and c.status = 'published') or public.is_admin());
create policy charity_events_public_select on public.charity_events for select to anon, authenticated
using (exists (select 1 from public.charities c where c.id = charity_id and c.status = 'published') or public.is_admin());

create policy charity_preferences_owner_select on public.charity_preferences for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy charity_preferences_owner_insert on public.charity_preferences for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy charity_preferences_owner_update on public.charity_preferences for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy golf_scores_owner_select on public.golf_scores for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy golf_scores_owner_insert on public.golf_scores for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy golf_scores_owner_update on public.golf_scores for update to authenticated
using ((select auth.uid()) = user_id or public.is_admin())
with check ((select auth.uid()) = user_id or public.is_admin());
create policy golf_scores_owner_delete on public.golf_scores for delete to authenticated
using ((select auth.uid()) = user_id or public.is_admin());

create policy plans_read on public.subscription_plans for select to anon, authenticated
using (active or public.is_admin());
create policy subscriptions_owner_select on public.subscriptions for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy transactions_owner_select on public.billing_transactions for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());

create policy draws_public_select on public.draws for select to anon, authenticated
using (status = 'published' or public.is_admin());
create policy draws_member_upcoming_select on public.draws for select to authenticated
using (status in ('draft', 'entries_frozen', 'simulated') or public.is_admin());
create policy draw_entries_owner_select on public.draw_entries for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy draw_simulations_admin_select on public.draw_simulations for select to authenticated
using (public.is_admin());
create policy draw_tier_public_select on public.draw_tier_pools for select to anon, authenticated
using (exists (select 1 from public.draws d where d.id = draw_id and d.status = 'published') or public.is_admin());

create policy winners_owner_select on public.winners for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy claims_owner_select on public.winner_claims for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy claims_owner_insert on public.winner_claims for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy claims_owner_update on public.winner_claims for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy proofs_owner_select on public.winner_proofs for select to authenticated
using (
  exists (
    select 1 from public.winner_claims c
    where c.id = claim_id and (c.user_id = (select auth.uid()) or public.is_admin())
  )
);
create policy proofs_owner_insert on public.winner_proofs for insert to authenticated
with check (
  exists (
    select 1 from public.winner_claims c
    where c.id = claim_id and c.user_id = (select auth.uid())
  )
);

create policy allocations_owner_select on public.financial_allocations for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());
create policy notifications_owner_all on public.notifications for all to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'winner-proofs',
  'winner-proofs',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
) on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy winner_proofs_storage_insert on storage.objects for insert to authenticated
with check (
  bucket_id = 'winner-proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy winner_proofs_storage_select on storage.objects for select to authenticated
using (
  bucket_id = 'winner-proofs'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.is_admin()
  )
);
create policy winner_proofs_storage_delete on storage.objects for delete to authenticated
using (
  bucket_id = 'winner-proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
