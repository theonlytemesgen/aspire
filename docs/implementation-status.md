# ASPIRE implementation status

Last updated: 2026-12-13

## Completed in repository
- Private GitHub repository created.
- Next.js App Router, TypeScript, Tailwind CSS and responsive public landing page scaffold.
- Initial PostgreSQL schema migration authored with RLS policies, role helpers, indexes and audit triggers.
- Supabase SSR browser/server clients and session-refresh middleware authored.
- Google OAuth sign-in action and callback route authored.
- Protected student dashboard connected to saved courses, saved opportunities, application records and unread notifications.
- Application tracker actions for changing application status, adding personal checklist tasks and marking tasks complete.
- Students can schedule in-app application reminders and view upcoming reminders on the dashboard. Reminder delivery/notification scheduling still needs a background worker or Supabase scheduled function.
- Authenticated student content-submission page with submission history and reviewer feedback.
- Editor/admin review queue with approve, reject and request-changes decisions; contributor notifications are generated after review.
- Approved course/opportunity suggestions can be converted into structured catalog drafts by an editor. Opportunity drafts capture confirmed age, residence-country, nationality, education-level, academic, document, funding and date requirements. Category selection is backed by starter taxonomy rows; drafts remain unverified and unpublished. Dedicated nullable catalog-link columns plus a unique partial index and conditional update prevent two concurrent conversions from linking duplicate drafts to one submission.
- Dedicated catalog-preparation route has a server-side editor/admin access check; course provider records are reused/created by unique provider name.
- Admin catalog workflow for recording human source verification, publishing verified listings and setting opportunity lifecycle status.
- Course and opportunity catalog pages query only verified/published database records; signed-in students can save listings and track applications.
- Explainable eligibility evaluator with unit tests for match, mismatch, missing data and optional criteria.
- Student profile settings for country of residence, education level and optional age; profile updates are scoped to the authenticated user.
- Profile-based opportunity matching page that screens published/verified/open listings against explicit age, education and residence-country fields, excludes known conflicts, and flags missing or nationality-specific criteria for manual review. This is not an official eligibility determination.
- Public opportunity cards display confirmed academic requirements, funding details and required application documents.
- Protected student dashboard with sign-out action authored.
- Server-side editor/admin role guard and restricted admin workspace shell authored.
- GitHub Actions CI workflow runs unit tests, lint, type-check, dependency audit reporting and production build. The latest code has not yet been confirmed by a completed green run.
- Environment variable template and setup documentation committed.

## External setup still required
- A dedicated Supabase project. The Supabase organization currently has two active free projects, so creation was blocked by the plan limit. Existing AI Club and FraudX projects are not to be changed.
- Google OAuth provider configuration in Supabase and Google Cloud.
- Vercel project creation and environment-variable configuration.
- Applying and validating migrations against a dedicated ASPIRE database.
- A committed npm lockfile and production runtime verification.
- End-to-end testing of submission, draft conversion, verification, publishing, checklist and notification workflows against the live Supabase project.
- Review draft conversion rollback behavior under live database errors and concurrent requests.

## Important implementation boundaries
- No sample scholarships or courses are presented as real listings.
- OAuth cannot complete until Supabase and Google provider credentials are configured.
- Do not expose the Supabase service-role key in browser code or commit secrets.
- Catalog pages and student saved-item/application views are connected to the database schema, but cannot be exercised until the dedicated Supabase project is provisioned and migration applied.
- Database policies and triggers require review and execution tests before production use.
