# Technical Stack Decisions
## Liberia County Meets Platform

**Status:** User-selected direction with supporting recommendations  
**Date:** 27 November 2026

## Confirmed
- Hosting: Vercel.
- Language: JavaScript/TypeScript; TypeScript preferred.
- Frontend: React + Next.js.
- Backend: Node.js server-side code through Next.js Route Handlers.
- Messaging: Brevo for transactional email and SMS.
- No Python or Django.

## Recommended
| Area | Choice |
|---|---|
| Database | Managed PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| Authentication | Auth.js or Clerk |
| Realtime | Supabase Realtime or Ably |
| Background jobs | Durable managed queue/workflow |
| UI | Tailwind CSS |
| Testing | Vitest + Playwright |
| Monitoring | Vercel Observability + Sentry |
| Storage | Vercel Blob or S3-compatible storage |

## Important architecture caveat
Do not build live scores around a WebSocket server running inside a Vercel Function. Persist score events first, then publish through a managed realtime provider. PostgreSQL remains authoritative.

## Brevo integration
Install `@getbrevo/brevo` and call it from server-side TypeScript. Store `BREVO_API_KEY` as a private environment variable. Use transactional email for receipts and ticket delivery, and transactional SMS for important alerts. Queue delivery so temporary messaging failures do not interrupt core transactions.

## Decisions still open
PostgreSQL provider, auth provider, realtime provider, queue provider, payment provider available to the organizer in Liberia, object storage and expected match-day traffic.

## Official references
- https://vercel.com/docs/functions/runtimes
- https://vercel.com/docs/functions/limitations
- https://developers.brevo.com/guides/node-js
- https://developers.brevo.com/docs/transactional-sms-endpoints
