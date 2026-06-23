# Next steps

## Exact stopping point

Implementation stopped after:

- all requested source, SQL, RLS, seed, API, UI, test, and documentation files were saved;
- TypeScript verification passed;
- all four draw-engine unit tests passed;
- the Next.js production build compiled successfully and generated all static pages;
- the build entered final trace collection.

The remaining work is provider setup, authenticated integration testing, final browser QA with real Supabase data, and deployment.

## Required next actions

### 1. Install locally

```bash
npm ci
```

If the project is stored in a OneDrive-synchronized directory and npm stalls, clone it into a normal local development directory such as `C:\dev\golf-charity-platform`.

### 2. Create Supabase

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
npx supabase db seed
```

Then configure Auth URLs and create the first admin as documented in `README.md`.

### 3. Configure environment

Create `.env.local` from `.env.example` and provide real values:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CRON_SECRET=
```

### 4. Re-run verification

```bash
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

### 5. Deploy

Follow `DEPLOYMENT.md` to import the GitHub repository into a new Vercel account/project and configure the environment.

### 6. Verify scheduled Cron invocation

`vercel.json` schedules `/api/cron/create-monthly-draw`, and the route supports Vercel Cron `GET` requests plus authorized `POST` requests for manual testing. After deployment, confirm successful execution in Vercel Cron logs.

## Known issues and required fixes

- No real Supabase project was available in this session, so authenticated database flows could not be exercised end-to-end.
- Browser QA with live charity data and authenticated member/admin sessions remains to be run after credentials are configured.
- The repository was developed inside OneDrive. Local npm extraction repeatedly stalled there; a clean copy under the Windows local temp directory installed correctly. This is an environment issue, not a source-code failure.
- The production build reached final trace collection but the automation command exceeded its execution window. Run `npm run build` once more in a non-OneDrive directory to capture the final exit code.
- Vercel Cron is configured, but production execution still needs to be verified in Vercel logs after deployment.
- Stripe was part of the longer-term approved architecture but was not included in the user’s supplied environment contract for this MVP. Subscription tables and access-ready data structures exist; live Stripe Checkout/webhooks require Stripe keys and a separate implementation milestone.
- Production draw operation requires jurisdiction-specific legal review.

## Deployment status

- Supabase: not created or linked
- Vercel: not created or deployed
- Vercel Cron: configured in `vercel.json`; production execution not yet verified
- Production domain: not configured
- GitHub remote: configured during handoff if local authentication permits

## Recommended first continuation task

Create the new Supabase project, apply both migrations and the seed, then run the subscriber score flow and admin draw flow against real data before deploying to Vercel.
