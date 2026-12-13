# Grant the first ASPIRE administrator

1. Create an ASPIRE account using the production sign-in page.
2. Verify the account email if verification is enabled.
3. Open the Neon SQL Editor for the ASPIRE production branch.
4. Run the following statement, replacing the email with the exact owner email:

```sql
insert into public.user_roles (user_id, role, assigned_by)
select id, 'admin', id
from neon_auth."user"
where lower(email) = lower('OWNER_EMAIL@example.com')
on conflict (user_id, role) do nothing;
```

Do not expose administrator role assignment through public registration. Only an existing administrator should be able to grant editor or administrator access to another account.
