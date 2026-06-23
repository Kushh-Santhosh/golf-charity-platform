# Deployment guide

This guide assumes the MVP source has already been built and committed. It does not require committing secrets, creating external resources from the codebase, or changing application code during deployment.

## Supabase

1. Create a brand-new Supabase project.
2. Link the repository with `npx supabase link --project-ref ...`.
3. Apply migrations with `npx supabase db push`.
4. Apply seed data with `npx supabase db seed`.
5. Configure Auth Site URL and redirect URLs:
   - Local Site URL while developing: `http://localhost:3000`
   - Local redirect URL: `http://localhost:3000/auth/callback`
   - Production Site URL: the exact deployed `NEXT_PUBLIC_SITE_URL`
   - Production redirect URL: `https://YOUR_DOMAIN/auth/callback`
6. Create the first admin role using the SQL in `README.md`.
7. Verify the private `winner-proofs` bucket and its policies.
8. Keep the service-role key private. It belongs only in `.env.local` and server-side Vercel environment variables.

## Vercel

1. Create a new Vercel account/project as required by the assignment.
2. Import the GitHub repository.
3. Set the framework preset to Next.js.
4. Keep the root directory as the repository root.
5. Add the required environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
   - `CRON_SECRET`
6. Scope environment variables deliberately:
   - Production should point at the production Supabase project.
   - Preview should use a separate Supabase project when testing writes from pull requests or shared preview URLs.
   - Development values can be pulled locally with `vercel env pull .env.local --yes` after the project is linked.
7. Deploy a Preview build.
8. Run the acceptance checklist against Preview.
9. Promote the verified deployment to Production.
10. After production deploy, update Supabase Auth URLs to the production domain and redeploy if `NEXT_PUBLIC_SITE_URL` changed.

## Cron readiness

`vercel.json` currently defines one monthly schedule:

```json
{
  "path": "/api/cron/create-monthly-draw",
  "schedule": "0 6 1 * *"
}
```

Vercel Cron invokes the configured path with `GET` and includes `Authorization: Bearer $CRON_SECRET` when `CRON_SECRET` is configured in the project.

The route supports both Vercel Cron `GET` requests and authorized `POST` requests for manual testing. Verify Cron execution logs after deployment before relying on automated production draw creation.

## Verification checklist

Run these before production promotion:

```bash
npm ci
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

Then verify against the configured deployment:

- `/api/health` returns `status: "ok"` with database connectivity.
- A user can sign up, confirm email, sign in, reset password, and sign out.
- A non-admin cannot access `/admin`.
- The first admin can access reports, users, charities, draws, winners, and audit logs.
- Subscriber scores enforce one score per date and retain only the latest five scores.
- Draw simulations do not mutate official draw state.
- Official draw execution is single-use and winner proof upload stays private.
- Supabase logs show no RLS policy failures for allowed flows.
- Vercel Function logs show no unhandled errors.
- Vercel Cron logs show the monthly draw endpoint executing successfully.

## GitHub handoff commands

Clone a fresh copy:

```bash
git clone https://github.com/Kushh-Santhosh/golf-charity-platform.git
cd golf-charity-platform
```

Connect an existing checkout:

```bash
git init
git branch -M main
git remote add origin https://github.com/Kushh-Santhosh/golf-charity-platform.git
git fetch origin
```

If the remote already exists:

```bash
git remote set-url origin https://github.com/Kushh-Santhosh/golf-charity-platform.git
```

Commit and push documentation/config changes only:

```bash
git status
git add .env.example vercel.json README.md DEPLOYMENT.md README_PROGRESS.md NEXT_STEPS.md
git commit -m "docs: audit deployment readiness"
git push -u origin main
```

Pull updates safely:

```bash
git pull --rebase origin main
```

Never expose the service-role key in browser code or commit any `.env` file.
