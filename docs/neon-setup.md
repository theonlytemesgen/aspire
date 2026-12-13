# ASPIRE — Neon infrastructure

## Production resources

- Neon project: `Aspire-ethiopia`
- Database: `neondb`
- Branch: `production`
- Authentication: Neon Managed Better Auth
- Data access: Neon Data API
- Schema migrations: `neon/migrations/202612130001_core_schema.sql`, `202612130002_rls_policies.sql`, `202612130003_submission_conversion.sql`, and `202612130004_staff_notifications.sql`

The schema references `neon_auth."user"(id)`. Supabase-specific `auth.uid()`, roles and triggers are not used.

## Database security

The production branch has row-level security enabled on every ASPIRE application table.

- Anonymous users can read only active taxonomy and verified, published catalogue records.
- Authenticated users can access their own profiles, saved items, applications, checklists, reminders, notifications and submissions.
- Student accounts cannot grant themselves editor or admin roles.
- Editors and admins can manage catalogue records through role-checked policies.
- Admin audit records are restricted to administrators.

The Data API uses the `anon` role for anonymous requests and `authenticated` for signed-in requests. Keep the JWT subject claim mapped to the user's Neon Auth UUID.

## Vercel environment variables

These variables are configured for Preview, Production and Development:

- `DATABASE_URL` — encrypted Neon PostgreSQL connection string; server-only.
- `NEON_AUTH_BASE_URL` — upstream Neon Auth endpoint used by the server proxy.
- `NEON_AUTH_COOKIE_SECRET` — signing secret for Neon Auth session cookies.
- `NEXT_PUBLIC_NEON_AUTH_URL` — same-origin `/api/auth` endpoint used by browser/server compatibility clients.
- `NEON_DATA_API_URL` — server-side Neon Data API URL.
- `NEXT_PUBLIC_NEON_DATA_API_URL` — browser Neon Data API URL.
- `NEXT_PUBLIC_SITE_URL` — canonical ASPIRE website origin.

Never expose `DATABASE_URL`, `NEON_AUTH_COOKIE_SECRET`, or OAuth client secrets through `NEXT_PUBLIC_*`.

## Google sign-in

Neon's shared Google provider is currently available as a development/pre-production entry only. Production Google sign-in requires an OAuth client ID and secret owned by ASPIRE. The Google button remains disabled until production credentials and callback URLs are configured.

## First administrator

After the owner creates an ASPIRE account, run the SQL in `docs/first-admin.md` using the owner's exact account email. Do not expose administrator role assignment through public registration.

## Development and migration

- Use `@neon/neon-js/supabase` for the existing Supabase-compatible query API.
- Use `@neon/auth/next` and `@neon/auth/next/server` for the managed auth flow.
- Keep all Data API access subject to RLS.
- Keep catalogue records in draft/unverified state until reviewed and verified.
