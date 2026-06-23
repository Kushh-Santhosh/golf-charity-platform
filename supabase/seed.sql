insert into public.subscription_plans (
  id, name, billing_interval, amount_pence, prize_pool_percentage, charity_minimum_percentage
) values
  ('10000000-0000-0000-0000-000000000001', 'Monthly', 'month', 999, 45, 10),
  ('10000000-0000-0000-0000-000000000002', 'Yearly', 'year', 9999, 45, 10)
on conflict (id) do nothing;

insert into public.charities (
  id, name, slug, summary, description, country_code, category, website_url, status, is_featured
) values
  (
    '20000000-0000-0000-0000-000000000001',
    'Bright Futures Education',
    'bright-futures-education',
    'Helping young people build confidence, practical skills, and a clearer route into opportunity.',
    'Bright Futures Education works with young people facing structural barriers to education and employment. Its mentoring, practical workshops, and community partnerships help participants build confidence and move toward sustainable opportunities.',
    'GB',
    'Education',
    'https://example.org/bright-futures',
    'published',
    true
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'Community Food Works',
    'community-food-works',
    'Turning local produce and volunteer time into dignified food support for families.',
    'Community Food Works coordinates local growers, volunteers, and neighbourhood organisations to deliver fresh food boxes while investing in long-term food resilience.',
    'GB',
    'Food security',
    'https://example.org/community-food',
    'published',
    false
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'Mindful Miles',
    'mindful-miles',
    'Accessible outdoor programmes that reduce isolation and strengthen mental wellbeing.',
    'Mindful Miles provides guided outdoor activity, peer support, and referral pathways for people who would otherwise struggle to access community-based mental health support.',
    'GB',
    'Mental health',
    'https://example.org/mindful-miles',
    'published',
    false
  )
on conflict (id) do nothing;

insert into public.charity_events (
  id, charity_id, title, description, venue, starts_at, ends_at
) values
  (
    '21000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000001',
    'Mentor open day',
    'Meet programme leads and learn how volunteer mentors support young people.',
    'Birmingham Community Hub',
    '2026-08-15 10:00:00+00',
    '2026-08-15 14:00:00+00'
  ),
  (
    '21000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000002',
    'Harvest packing morning',
    'A volunteer morning preparing produce boxes for neighbourhood delivery.',
    'Northside Community Garden',
    '2026-07-18 08:30:00+00',
    '2026-07-18 12:00:00+00'
  )
on conflict (id) do nothing;

insert into public.draws (
  id, name, period_start, period_end, cutoff_at, mode, status, prize_pool_pence, rollover_pence
) values (
  '30000000-0000-0000-0000-000000000001',
  'July 2026 Draw',
  '2026-07-01',
  '2026-07-31',
  '2026-07-28 20:00:00+00',
  'random',
  'draft',
  842050,
  0
) on conflict (id) do nothing;
