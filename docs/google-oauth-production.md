# Production Google sign-in setup

ASPIRE uses Neon Auth. The Google provider currently uses Neon's shared OAuth credentials, which are intended for development and pre-production testing. Do not treat that as a production-ready Google integration.

## Before enabling production sign-in

1. In the Google Cloud project owned by the ASPIRE operator, configure the OAuth consent screen and create an OAuth client for a Web application.
2. Add `https://aspire-ethiopia-students.vercel.app` as an authorized JavaScript origin.
3. In Neon Console, open the ASPIRE project, the `production` branch, and Neon Auth's Google provider settings. Copy the exact redirect/callback URI displayed there into the Google OAuth client's authorized redirect URIs. Use the URI Neon displays; do not guess or substitute the ASPIRE website URL.
4. Save the Google OAuth client ID and client secret in Neon Auth's Google provider settings. Never commit them to GitHub or expose them as `NEXT_PUBLIC_*` variables.
5. Confirm the trusted origin list contains only the production ASPIRE origin for production. Localhost is disabled on the production branch.
6. Test a new Google account, an existing account, sign-out, a denied/cancelled consent, and return-to-dashboard behavior.

## Role assignment

New accounts receive the `student` role only. Do not grant administrator or editor roles through registration or OAuth profile data. Follow [first-admin.md](./first-admin.md) to grant the initial administrator directly in the Neon SQL editor.

## Current configuration

- Neon Auth provider: Google (Neon's shared testing credentials).
- Production trusted origin: `https://aspire-ethiopia-students.vercel.app`.
- Localhost origins: disabled.
- Production Google OAuth credentials: still need to be supplied by the ASPIRE owner.
