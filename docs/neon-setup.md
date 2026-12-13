# ASPIRE — Neon infrastructure

## Production branch

- Project: `Aspire-ethiopia`
- Database: `neondb`
- Branch: `production`
- Neon Auth: Better Auth integration
- Schema migration: `neon/migrations/202612130001_core_schema.sql`

The application schema references `neon_auth."user"(id)`. The old Supabase migrations must not be applied unchanged: `auth.uid()`, Supabase roles and Supabase auth triggers are provider-specific.

## Vercel environment

The following variables are configured server-side for the ASPIRE Vercel project:

- `DATABASE_URL` — encrypted Neon PostgreSQL connection string.
- `NEON_AUTH_BASE_URL` — Neon Auth API base URL.
- `NEON_AUTH_COOKIE_SECRET` — secret used to protect auth cookies.
- `NEXT_PUBLIC_SITE_URL` — canonical ASPIRE origin.

Never expose the database URL or cookie secret through `NEXT_PUBLIC_*`.

## Google sign-in

The branch has Neon's shared Google provider entry, intended for development and pre-production only. Production Google sign-in requires an OAuth client ID and secret owned by ASPIRE. The login UI keeps the Google option disabled until those credentials are configured.

## First administrator

After the owner creates and verifies an account, grant the initial administrator role by running this SQL in the Neon SQL Editor, replacing the email:

```sql
insert into public.user_roles (user_id, role, assigned_by)
select id, 'admin', id
from neon_auth."user"
where lower(email) = lower('OWNER_EMAIL@example.com')
on conflict (user_id, role) do nothing;
```

Do not make admin role assignment available from public signup.

## Security implementation

- Use `requireUser()` in server-rendered protected pages and server actions.
- Use `requireRole(["editor", "admin"])` before content management actions.
- Scope student reads and writes by the authenticated user's UUID.
- Keep the Neon database client server-only.
- Keep catalog records in draft/unverified state until reviewed and verified.
