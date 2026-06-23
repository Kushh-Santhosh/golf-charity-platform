# Deployment guide

## Supabase

1. Create a brand-new Supabase project.
2. Link the repository with `npx supabase link --project-ref ...`.
3. Apply migrations with `npx supabase db push`.
4. Apply seed data with `npx supabase db seed`.
5. Configure Auth Site URL and redirect URLs.
6. Create the first admin role using the SQL in `README.md`.
7. Verify the private `winner-proofs` bucket and its policies.

## Vercel

1. Create a new Vercel account/project as required by the assignment.
2. Import the GitHub repository.
3. Set the framework preset to Next.js.
4. Add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`
   - `CRON_SECRET`
5. Deploy a Preview build.
6. Run the acceptance checklist against Preview.
7. Promote the verified deployment to Production.

Never expose the service-role key in browser code or commit any `.env` file.
