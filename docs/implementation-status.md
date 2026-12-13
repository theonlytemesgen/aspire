# ASPIRE implementation and release status

Last reviewed: 2026-12-13

## Implemented

- Next.js App Router, TypeScript, React and Tailwind application.
- Responsive public landing page and public course/opportunity discovery routes.
- Neon PostgreSQL schema with 17 application tables.
- Row Level Security enabled on all 17 application tables, with 31 policies checked on the production branch.
- Neon Auth email/password integration through the app's same-origin auth route.
- Google sign-in action connected in the login UI; production OAuth credentials are not yet configured.
- Student account/profile initialization and student-role assignment on authenticated server requests.
- Protected student dashboard, profile settings and server-side editor/admin role guards.
- Student saved courses/opportunities, application tracker, checklist tasks, in-app reminders and notifications.
- Community course/opportunity submissions, staff review decisions and reviewer feedback.
- Approved-submission conversion to an unverified catalogue draft through a database function.
- Editor/admin verification and publishing workflow; only verified and published courses, and verified/published/open opportunities, are shown publicly.
- Eligibility matching with explicit unknown/needs-review handling and unit tests.
- GitHub Actions pipeline for dependency audit, unit tests, lint, TypeScript checks and production build.
- Production environment variables configured in Vercel without committing secrets.
- Neon production branch provisioned, Data API enabled, Neon Auth configured, and production trusted origin set to the ASPIRE domain.
- Node.js 22 selected for the Vercel project.
- Production domain verified and assigned: https://aspire-ethiopia-students.vercel.app.

## Verified operational checks

- Production database currently contains 17 application tables.
- RLS is enabled on all 17 application tables.
- 31 PostgreSQL policies are present.
- The earlier commit `e51dfeef` passed CI: tests, lint, TypeScript, build and dependency audit.
- Later commits added the Google sign-in action, removed an obsolete callback route and updated setup documentation. The newest CI run for the current branch is still in progress/queued and must finish green before release.

## Release blockers

1. **Production deployment:** The latest Vercel deployment remains an older failed deployment. Vercel previously rejected new deployment requests because the account hit its daily deployment API limit. The current source has not been deployed or smoke-tested.
2. **Google OAuth:** Neon Auth currently reports a shared Google provider with no customer-specific client ID/secret. The ASPIRE owner must configure their own Google OAuth credentials using the exact callback URI shown in Neon Console. See [google-oauth-production.md](./google-oauth-production.md).
3. **End-to-end verification:** Real signup, login, Google callback, sign-out, profile creation, student saves, application tracking, content submission, staff review and publish flows still need testing on the deployed application.
4. **Initial administrator:** The owner must create their account and then assign the first admin role using the instructions in [first-admin.md](./first-admin.md).
5. **Catalogue content:** Categories are seeded, but no real course or opportunity listings are currently seeded/published. Editors must research and verify each listing before publication. ASPIRE intentionally avoids fabricated listings.
6. **Reminder delivery:** In-app reminders are stored and visible in the dashboard. Automated email/push delivery requires a scheduled worker/provider and is not implemented as a live delivery service.
7. **Operational readiness:** Add monitoring/alerting, backups/restore checks, privacy/terms pages and a support contact before a broad public launch.

## Owner actions required

- Configure customer-owned Google OAuth credentials in Neon Auth.
- Create the first account after deployment and grant it administrator role using the documented SQL.
- Review and publish authentic catalogue listings with official source URLs, eligibility details, funding, deadlines and documents.
- Test all critical user and staff workflows on the deployed production domain.

## Security boundaries

- Never expose `DATABASE_URL`, Neon privileged credentials or the auth cookie secret in browser code.
- Never grant staff roles from user-editable profile metadata or public signup.
- Do not publish an opportunity until source and current status have been checked.
- Eligibility matching is guidance, not an official eligibility decision.
