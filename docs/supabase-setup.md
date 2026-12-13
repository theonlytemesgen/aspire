# Supabase setup checklist

ASPIRE must use its own Supabase project. Do not reuse the St. John AI Club or FraudX projects.

## Current blocker

The connected Supabase organization has reached its two-active-project free-plan limit. The ASPIRE project has not been created. Do not pause, delete, or repurpose another project without the owner's explicit choice.

## When the dedicated project is available

1. Create a Supabase project named \`ASPIRE\` in the approved organization.
2. Keep the database password in a password manager. Never commit it.
3. Apply the migration in \`supabase/migrations/\` using the Supabase CLI or SQL editor.
4. Review the resulting tables, indexes, triggers and RLS policies in the dashboard.
5. Test access as anonymous, a normal student, an editor and an administrator before publishing any data.

## Google authentication

1. In Supabase Authentication settings, enable Google as a provider.
2. Configure the Google OAuth client in Google Cloud.
3. Add the Supabase-provided callback URL to the Google OAuth client's authorized redirect URIs.
4. Add the deployed ASPIRE origin and local development origin to Supabase's allowed redirect URLs.
5. The application callback route is \`/auth/callback\`; the Google provider should return to the Supabase callback URL, which then redirects to the application callback URL.
6. Add the public Supabase URL, anon/publishable key and \`NEXT_PUBLIC_SITE_URL\` to the deployment environment.

## First administrator

New accounts receive only the \`student\` role. Do not grant administrator access through editable user metadata.

After the intended administrator has signed in once, run this SQL in the Supabase SQL editor, replacing the email with the verified account email:

\`\`\`sql
insert into public.user_roles (user_id, role)
select id, 'admin'
from auth.users
where email = lower('YOUR_VERIFIED_ADMIN_EMAIL')
on conflict (user_id, role) do nothing;
\`\`\`

Confirm exactly one row was inserted. Keep administrator assignment restricted to trusted project owners.

## Environment variables

- \`NEXT_PUBLIC_SITE_URL\`: public application origin, e.g. \`https://your-domain.example\`.
- \`NEXT_PUBLIC_SUPABASE_URL\`: dedicated ASPIRE Supabase project URL.
- \`NEXT_PUBLIC_SUPABASE_ANON_KEY\`: project anon/publishable key; safe for browser use when RLS is correct.
- \`SUPABASE_SERVICE_ROLE_KEY\`: server-only privileged key. Never expose it to browser code or commit it.

## Release gate

Do not describe authentication or the database as production-ready until the project is provisioned, Google OAuth is configured, the migration is applied, and RLS behavior has been tested with multiple roles.
