# DevOps and Deployment Guide
## Liberia County Meets Platform

## Hosting model
- Git repository connected to Vercel.
- Next.js App Router deployed to Vercel.
- Node.js runtime for server-side Route Handlers.
- Managed PostgreSQL with Prisma.
- Supabase Realtime or Ably for live updates.
- Durable managed queue/workflow for background jobs.
- Brevo for transactional email and SMS.
- Vercel Blob or S3-compatible object storage.

## Suggested repository structure
```text
liberia-county-meets/
  app/
    (public)/
    (admin)/
    api/v1/
  components/
  features/
    auth/ competitions/ counties/ teams/ fixtures/
    scoring/ ticketing/ payments/ admissions/ notifications/
  lib/
    auth/ db/ brevo/ realtime/ validation/ permissions/
  prisma/
    schema.prisma
    migrations/
  tests/
  docs/
  public/
  .env.example
  package.json
  tsconfig.json
```

## Environment variable names
```env
DATABASE_URL=
DIRECT_URL=
AUTH_SECRET=
BREVO_API_KEY=
BREVO_SENDER_EMAIL=
BREVO_SENDER_NAME=
REALTIME_PROVIDER=
REALTIME_API_KEY=
PAYMENT_PROVIDER=
PAYMENT_SECRET_KEY=
PAYMENT_WEBHOOK_SECRET=
APP_BASE_URL=
```
Use placeholders only in `.env.example`. Never commit real secrets or expose them through `NEXT_PUBLIC_` variables.

## Environments
- Local: Next.js dev server, development PostgreSQL, Brevo test setup and payment sandbox.
- Preview: isolated preview database and sandbox integrations.
- Staging: production-like configuration and test accounts.
- Production: restricted credentials, backups, monitoring, verified sender and live payment integration.

## CI pipeline
Install from lockfile; run Prettier, ESLint, TypeScript checks, Vitest, Prisma validation, Next.js build, dependency checks and Playwright smoke tests.

## Vercel deployment
Connect Git repository, configure environment variables by environment, deploy preview, run controlled database migrations, execute smoke tests and promote to production. Keep rollback instructions and migration compatibility.

## Background jobs
Use durable queues/workflows for ticket delivery, Brevo retries, inventory reservation expiry, payment reconciliation and scheduled reminders. Vercel Cron may trigger short scheduled tasks, but should not be treated as a permanent worker.

## Production checklist
- Domain and HTTPS configured.
- Database access restricted and connection pooling configured.
- Backups and restoration tested.
- Secrets stored privately.
- Brevo sender/domain verified and SMS enabled.
- Payment webhook signature verification tested.
- Realtime authorization configured.
- Rate limits enabled.
- Logs, alerts and error tracking active.
- Admin MFA and account recovery tested.
- Match-day support contacts confirmed.
