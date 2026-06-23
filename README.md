# GoodRound — Golf Charity Platform

## Live Demo

[View the deployed application](https://golf-charity-platform-ne0c7ojt9-kushalyforus-projects.vercel.app)

## Project Overview

GoodRound is a full-stack golf score tracking platform that supports charitable giving and monthly draw participation. Users can register, verify their email, track Stableford scores, select a charity allocation, participate in monthly draws, and manage winnings. Admins can manage users, charities, draw lifecycle operations, winner verification, reports, and audit records.

This project was built as a professional full-stack internship submission using a production-oriented Next.js, Supabase, and Vercel architecture.

## Features

- User Registration
- Email Verification
- Authentication
- Dashboard
- Score Management
- Charity Selection
- Draw Participation
- Winnings Tracking
- Profile Management
- Admin user, charity, draw, winner, report, and audit management
- 5-score rolling logic with one score per date
- Monthly draw simulation and official execution
- Winner proof upload and admin verification

## User Flow

```text
Register → Verify Email → Login → Add Scores → Select Charity → Participate in Draws → View Dashboard
```

## Technology Stack

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui-style component primitives
- Supabase Auth
- Supabase PostgreSQL
- Supabase Row-Level Security
- Supabase Storage
- Vercel Functions and Cron
- Vitest
- Playwright
- pgTAP database tests

## Architecture

### System Architecture

```mermaid
flowchart LR
  User["User / Admin"] --> Frontend["Next.js Frontend"]
  Frontend --> Auth["Supabase Auth"]
  Frontend --> API["Next.js API Routes / Server Actions"]
  API --> Database["Supabase PostgreSQL + RLS"]
  API --> Storage["Supabase Storage"]
  VercelCron["Vercel Cron"] --> API
```

### User Flow

```mermaid
flowchart LR
  Register["Register"] --> Verify["Verify Email"]
  Verify --> Login["Login"]
  Login --> Scores["Add Scores"]
  Scores --> Charity["Select Charity"]
  Charity --> Draws["Draw Participation"]
  Draws --> Dashboard["View Dashboard"]
```

### Application Layers

- Frontend: App Router pages, server components, responsive Tailwind UI, reusable shadcn-style primitives.
- Backend: Next.js Server Actions and API routes for authenticated workflows, health checks, auth callback handling, and scheduled draw creation.
- Database: Supabase PostgreSQL tables, views, functions, indexes, seed data, and pgTAP tests.
- Authentication: Supabase email/password auth with email verification, password recovery, route protection, and admin role checks.
- Storage: Private Supabase bucket for winner verification proof uploads.
- Deployment: Vercel-hosted Next.js app with environment variables and monthly Cron configuration.

## Project Structure

```text
src/
  app/
    (auth)/             login, signup, password recovery
    (public)/           landing page, charities, draws, legal pages
    (subscriber)/       user dashboard, scores, charity, winnings, settings
    admin/              admin dashboard, reports, draws, winners, audit
    api/                health check, auth callback, scheduled draw route
  components/           shared UI and layout components
  lib/                  auth helpers, Supabase clients, draw engine, validation
supabase/
  migrations/           schema, functions, RLS policies, storage policies
  tests/                pgTAP database tests
  seed.sql              sample plans, charities, events, and current draw
tests/
  e2e/                  Playwright smoke tests
  draw-engine.test.ts   draw calculation unit tests
```

## Screenshots

<img width="1357" height="652" alt="image" src="https://github.com/user-attachments/assets/ce48800d-879c-4af8-98de-c817ed6728fd" />
- Landing page screenshot
  
  <img width="1349" height="652" alt="image" src="https://github.com/user-attachments/assets/0d333586-c998-4988-8c18-5a939311c8af" />
- User dashboard screenshot
  
  <img width="1366" height="652" alt="image" src="https://github.com/user-attachments/assets/f14272dc-0fd0-4f28-b900-a96a792fa03e" />
- Score management screenshot
  
  <img width="1366" height="650" alt="image" src="https://github.com/user-attachments/assets/3dfb2bd0-a376-4395-befa-45f65371d8ec" />
- Charity profile screenshot

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Kushh-Santhosh/golf-charity-platform.git
cd golf-charity-platform
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the required values from your Supabase and deployment setup.

### 4. Set up Supabase

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
npx supabase db seed
```

In Supabase Authentication:

- Set the Site URL to `NEXT_PUBLIC_SITE_URL`.
- Add `http://localhost:3000/auth/callback` for local development.
- Add `https://YOUR_DOMAIN/auth/callback` for production.
- Keep email confirmation enabled.

### 5. Create the first admin

After signing up normally, run this in the Supabase SQL Editor using the user UUID:

```sql
insert into public.user_roles (user_id, role)
values ('USER_UUID', 'admin')
on conflict (user_id, role) do nothing;
```

### 6. Start the development server

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CRON_SECRET=
```

- `NEXT_PUBLIC_SUPABASE_URL`: public Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: public Supabase anonymous key.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only key for trusted admin operations.
- `NEXT_PUBLIC_SITE_URL`: canonical app URL used for auth redirects and absolute links.
- `CRON_SECRET`: server-only token used to protect scheduled maintenance endpoints.

Never commit `.env.local`, production secrets, passwords, or API keys.

## Verification Commands

```bash
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
npx supabase test db
```

## Deployment

The app is designed for Vercel deployment.

1. Import `Kushh-Santhosh/golf-charity-platform` into Vercel.
2. Select the Next.js framework preset.
3. Keep the repository root as the project root.
4. Add all variables from `.env.example` in Vercel Project Settings.
5. Set `NEXT_PUBLIC_SITE_URL` to the deployed URL.
6. Deploy.
7. Add the deployed callback URL in Supabase Authentication.
8. Verify `/api/health`.
9. Confirm Vercel Cron is configured for `/api/cron/create-monthly-draw`.

`vercel.json` schedules monthly draw draft creation at 06:00 UTC on the first day of each month.

## Future Improvements

- Add Stripe Checkout and webhook-backed subscription billing.
- Add richer email notifications for draw results and winner verification.
- Add admin-exportable CSV reports.
- Add production observability through Vercel Analytics or another monitoring tool.
- Add screenshot assets and a short demo video for portfolio presentation.
- Complete jurisdiction-specific legal review before operating any paid-entry draw in production.

## GitHub Commands

```bash
git status
git add .
git commit -m "docs: improve recruiter-facing presentation"
git push origin main
```

If the remote is missing:

```bash
git remote add origin https://github.com/Kushh-Santhosh/golf-charity-platform.git
git branch -M main
git push -u origin main
```

## Author

Kushal Santhosh P
