# ASPIRE

**Learn. Discover. Achieve.**

ASPIRE is an educational and opportunity discovery platform designed to help Ethiopian students discover high-quality courses, scholarships, research programs, internships, competitions and other learning opportunities.

## Product

- Public discovery of verified courses and opportunities.
- Student accounts, saved resources and application tracking.
- Explainable eligibility matching that distinguishes confirmed, unmet and unknown requirements.
- Student-submitted resources with editorial review.
- Protected editor/admin workflows for verification and publishing.

## Technology

- Next.js App Router, React and TypeScript
- Tailwind CSS
- Neon PostgreSQL, Neon Auth and Neon Data API
- Vercel
- GitHub Actions

## Local development

Requirements: Node.js 22 and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment

Configure the variables listed in `.env.example` in your local environment and Vercel. The production app uses Neon Auth and Neon Data API; the database connection string is server-only. Never commit secrets or expose privileged database credentials through `NEXT_PUBLIC_*` variables.

See:
- [Neon setup](./docs/neon-setup.md)
- [First administrator setup](./docs/first-admin.md)
- [Production Google OAuth setup](./docs/google-oauth-production.md)
- [Implementation status and remaining release gates](./docs/implementation-status.md)

## Catalogue integrity

ASPIRE intentionally does not ship fake scholarships or sample courses as real recommendations. Only listings whose source, eligibility, deadlines and publication state have been checked by an authorized editor should be published. Empty catalogue states are expected until that review work is completed.

## Security

- PostgreSQL Row Level Security on application tables.
- Student-owned records scoped to the authenticated user.
- Server-side role checks for editor and administrator operations.
- Administrator role assignment is not exposed to public registration.
- Secrets stay outside source control and browser bundles.

## License

All rights reserved. No open-source license has been added.
