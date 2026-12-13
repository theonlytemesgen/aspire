# ASPIRE

**Learn. Discover. Achieve.**

ASPIRE is an educational and opportunity discovery platform created by St. John AI Club. It is designed to help Ethiopian students—and eventually learners worldwide—discover high-quality courses, scholarships, research programs, internships, competitions and other opportunities.

## Product direction

- Course discovery with clear pricing and certificate information.
- Scholarship and opportunity discovery, prioritizing Ethiopian eligibility.
- Student accounts, saved resources and application tracking.
- Eligibility explanations that distinguish confirmed, possible and unmet requirements.
- A protected content administration and verification workflow.

## Technology

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase (PostgreSQL, Auth and Row Level Security)
- Vercel
- GitHub

## Development

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

See `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the deployed origin, then configure the Supabase URL and anon key. Never commit real credentials. Configure Google as an OAuth provider in Supabase and register the Supabase callback URL with Google Cloud. Supabase service-role credentials are server-only and must never use a `NEXT_PUBLIC_` prefix.

## Project status

Repository and Next.js application foundations are committed. The codebase now includes Supabase SSR and Google OAuth scaffolding, protected student/admin routes, database-backed verified course and opportunity catalog pages, save and application-tracking actions, an explainable eligibility evaluator with unit tests, student profile settings and a profile-based opportunity matching page, authenticated community content submissions, editor review and verification/publishing workflows, structured opportunity eligibility and funding requirements, application status and personal checklist tools, and a GitHub Actions pipeline for tests, lint, type-check, dependency audit and production build. The newest workflow runs have not yet been confirmed successful. Authentication and database operations are not live yet: a dedicated Supabase project and Google OAuth provider configuration are still required. The organization has reached its two-active-project free-tier limit, so ASPIRE's project has not yet been created. A committed npm lockfile, full runtime/RLS testing, end-to-end testing of content review and application workflows, full content-editing forms, and production deployment remain outstanding.

## Security principles

- Row Level Security on exposed Supabase tables.
- Server-side role checks for privileged operations.
- No administrator permissions from user-editable metadata.
- Validate inputs on the server.
- Keep secrets out of source control and browser bundles.

## License

All rights reserved. No open-source license has been added.
