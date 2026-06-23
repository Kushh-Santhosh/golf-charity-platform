# GoodRound

GoodRound is a complete trainee-assignment MVP that combines Stableford score tracking, charity selection, monthly reward draws, winner verification, and administrative reporting.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS and shadcn/ui-style source components
- Supabase Auth, PostgreSQL, Row-Level Security, and Storage
- Vercel deployment and monthly Cron
- Vitest and Playwright

No secret or service credential is committed. All database operations use Supabase.

## Implemented product areas

- Email/password authentication, verification callback, password recovery, and profile settings
- Public charity directory, search, profiles, and events
- Subscriber dashboard with draw readiness, scores, charity preference, entries, winnings, and claims
- Transactional five-score rolling logic with one score per date
- Monthly draw lifecycle: draft, frozen, simulated, executed, published, settled
- Random, most-frequent, and least-frequent draw modes
- Multiset score matching, tier pools, equal winner splits, and jackpot rollover
- Private winner-proof upload and admin review
- Admin users, charities, draws, winners, reports, and immutable audit log
- Responsive public, subscriber, authentication, and admin UI
- Supabase migrations, RLS policies, Storage policies, seed data, and database tests
- Health and protected monthly-Cron API routes

## Local setup

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and provide:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CRON_SECRET=
```

### 3. Create Supabase

Create a new Supabase project, then use either the Supabase CLI or SQL Editor:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
npx supabase db seed
```

The migrations:

1. Create all tables, views, enums, indexes, functions, and draw procedures.
2. Enable RLS and install table and Storage policies.
3. Create the private `winner-proofs` bucket.

In Supabase Authentication:

- Set Site URL to the deployed domain.
- Add `http://localhost:3000/auth/callback` for local development.
- Add `https://YOUR_DOMAIN/auth/callback` for production.
- Keep email confirmation enabled.

### 4. Create the first admin

Sign up normally, then run this in Supabase SQL Editor using the user UUID:

```sql
insert into public.user_roles (user_id, role)
values ('USER_UUID', 'admin')
on conflict (user_id, role) do nothing;
```

### 5. Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Commands

```bash
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

Database tests require pgTAP in the local Supabase stack:

```bash
npx supabase test db
```

## Draw operating procedure

1. A monthly draft is created by Vercel Cron or seeded manually.
2. An administrator freezes entries after the cutoff.
3. Only users with five valid scores are snapshotted.
4. Administrators can run any number of non-binding simulations.
5. Official execution acquires a PostgreSQL advisory transaction lock.
6. Numbers, result matches, tier pools, and winners are committed atomically.
7. An administrator separately publishes the result.
8. Winners upload private proof and administrators approve or reject it.
9. Approved payouts are manually marked paid with a reference.

Production launch requires jurisdiction-specific legal approval for the paid-entry and draw model.

## Repository structure

```text
src/
  app/
    (auth)/             authentication and password recovery
    (public)/           landing, charities, draws, legal
    (subscriber)/       member dashboard and workflows
    admin/              administration and reports
    api/                health, auth callback, cron
  components/
    ui/                 reusable shadcn-style primitives
  lib/
    supabase/           browser, server, and service-role clients
    auth.ts             server authorization
    draw-engine.ts      tested domain calculations
supabase/
  migrations/           schema, functions, RLS, Storage
  tests/                pgTAP database checks
  seed.sql              plans, charities, events, current draw
tests/
  e2e/                  Playwright smoke tests
  draw-engine.test.ts   unit tests
```

## Vercel deployment

1. Import `Kushh-Santhosh/golf-charity-platform` into a new Vercel account/project.
2. Select Next.js and keep the repository root as the project root.
3. Add every variable from `.env.example` in Preview and Production.
4. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
5. Deploy.
6. Add the production callback URL in Supabase Authentication.
7. Confirm `/api/health` returns `status: "ok"`.
8. Confirm the Cron appears under Vercel project settings.

`vercel.json` creates the monthly draw draft at 06:00 UTC on the first day of each month. Vercel calls Cron endpoints with the configured `CRON_SECRET`.

## Git workflows

Clone:

```bash
git clone https://github.com/Kushh-Santhosh/golf-charity-platform.git
cd golf-charity-platform
```

Connect an existing local checkout:

```bash
git init
git branch -M main
git remote add origin https://github.com/Kushh-Santhosh/golf-charity-platform.git
git fetch origin
```

Commit and push:

```bash
git status
git add .
git commit -m "feat: complete GoodRound MVP"
git push -u origin main
```

Pull updates:

```bash
git pull --rebase origin main
```

If `origin` already exists:

```bash
git remote set-url origin https://github.com/Kushh-Santhosh/golf-charity-platform.git
```

## Acceptance checklist

- [ ] Sign up, verify email, sign in, sign out, and reset password
- [ ] Set profile country/timezone and choose a charity at 10–100%
- [ ] Add five scores, reject invalid values, update a duplicate date, and add a sixth score
- [ ] Confirm only the latest five dated scores remain
- [ ] Freeze a draw and confirm score snapshots remain unchanged after score edits
- [ ] Run simulations in all three modes without changing official state
- [ ] Execute the official draw once and reject a second execution
- [ ] Confirm 3/4/5-match prize calculations and equal winner splitting
- [ ] Publish results and view them publicly and in the subscriber dashboard
- [ ] Upload winner proof and approve/reject it as admin
- [ ] Mark approved payout paid with a reference
- [ ] Confirm non-admins cannot access `/admin`
- [ ] Confirm users cannot read another user’s scores, entries, winnings, claims, or proof
- [ ] Test desktop and mobile layouts
- [ ] Verify `/api/health`, Vercel Cron, Supabase logs, and audit records
