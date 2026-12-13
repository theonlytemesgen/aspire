# Initial administrator setup

The ASPIRE app does not grant administrator privileges to the first person who signs in. Every new Google account receives only the `student` role.

After the dedicated ASPIRE Supabase project is created, the initial migration is applied, and the owner has signed in once:

1. Open the ASPIRE Supabase project and go to **SQL Editor**.
2. Replace `OWNER_EMAIL@example.com` below with the exact Google account email that should own ASPIRE.
3. Run this statement once:

```sql
insert into public.user_roles (user_id, role, assigned_by)
select id, 'admin', id
from auth.users
where lower(email) = lower('OWNER_EMAIL@example.com')
on conflict (user_id, role) do nothing;
```

4. Sign out of ASPIRE and sign in again, then open `/admin`.
5. Keep administrator access limited to trusted maintainers. Do not grant editor/admin roles to public contributors.

If the statement inserts zero rows, confirm that the exact account has completed Google sign-in in the ASPIRE project. Never use an existing AI Club or FraudX project for this operation.