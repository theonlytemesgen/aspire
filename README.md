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

See `.env.example`. Never commit real credentials. Supabase service-role credentials are server-only and must never use a `NEXT_PUBLIC_` prefix.

## Project status

Phase 1 repository and initial Next.js application scaffolding have been committed. Dependency installation, lockfile generation, linting, type checking and production build verification remain pending because the current execution environment cannot reach the npm registry. Authentication, database-backed content, eligibility matching, administration, automated tests and production deployment are not yet complete.

## Security principles

- Row Level Security on exposed Supabase tables.
- Server-side role checks for privileged operations.
- No administrator permissions from user-editable metadata.
- Validate inputs on the server.
- Keep secrets out of source control and browser bundles.

## License

All rights reserved. No open-source license has been added.
