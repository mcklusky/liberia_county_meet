# Technical Requirements Document (TRD)
## Liberia County Meets Platform

**Version:** 0.2 — Vercel / Node.js / TypeScript

## 1. Technical direction
Build a full-stack web application using Next.js, React and TypeScript. Deploy the application and API routes to Vercel using the Node.js runtime. Use managed services for PostgreSQL, realtime delivery, background jobs, object storage and messaging.

**No Python or Django is part of this architecture.**

## 2. Recommended stack
| Layer | Technology |
|---|---|
| Language | TypeScript |
| Framework | Next.js App Router |
| UI | React + Tailwind CSS |
| Hosting | Vercel |
| Server runtime | Node.js Vercel Functions |
| Database | Managed PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| Authentication | Auth.js or Clerk (choose one) |
| Realtime | Supabase Realtime or Ably |
| Background jobs | Durable managed queue/workflow |
| Email and SMS | Brevo Node.js SDK `@getbrevo/brevo` |
| QR generation | `qrcode` or equivalent npm package |
| Storage | Vercel Blob or S3-compatible object storage |
| Testing | Vitest + Playwright |
| Monitoring | Vercel Observability + Sentry |

## 3. Vercel architecture constraints
- Next.js pages and server-side API routes deploy to Vercel.
- Use Node.js runtime for routes requiring Node APIs or SDK compatibility.
- Vercel Functions are request/response functions and may scale down between requests.
- Do not run a permanent WebSocket server, in-memory queue or always-on worker loop inside a Vercel Function.
- Use Supabase Realtime or Ably to broadcast live score changes.
- Use a durable queue/workflow provider for retries, ticket email/SMS, reservation expiry and reconciliation.
- Keep database and compute in nearby regions where possible.
- Use a serverless-compatible PostgreSQL connection/pooling strategy.

## 4. Application modules
`auth`, `access`, `organizations`, `competitions`, `participants`, `venues`, `scheduling`, `scoring`, `ticketing`, `payments`, `admissions`, `notifications`, `audit`, `reporting`.

Start as a modular monolith. Do not introduce microservices until justified by real scale or operational needs.

## 5. Database
- PostgreSQL is the source of truth.
- Prisma schema and migrations are committed to source control.
- Use transactions for ticket reservations, payment state transitions, ticket issuance and admission scans.
- Enforce unique constraints for ticket tokens, provider transaction IDs and idempotency keys.
- Store money as integer minor units or fixed-precision decimal, never floating point.
- Use connection pooling/serverless-compatible connections.

## 6. API
- Next.js Route Handlers under `/api/v1/`.
- JSON over HTTPS.
- Zod validation at API boundaries.
- UUID or opaque public IDs.
- Pagination and allowlisted filters.
- Object-level authorization for every protected resource.
- Idempotency keys for payment/order creation and retry-sensitive writes.
- Generate OpenAPI documentation from route schemas where practical.

## 7. Live scoring
1. Official submits a match event to a protected Next.js API route.
2. Server validates role, match assignment, event type and match version.
3. Event and updated score are committed to PostgreSQL in a transaction.
4. Server publishes a small update to Supabase Realtime or Ably.
5. Public clients receive the update.
6. Reconnecting clients fetch authoritative state from the API.

The database is authoritative; realtime is only the delivery channel. Use event sequence/version numbers.

## 8. Brevo email and SMS
Use the official `@getbrevo/brevo` SDK or Brevo HTTPS API from server-side TypeScript only.

Use cases:
- Ticket purchase confirmations and ticket delivery.
- Account verification and security messages.
- Schedule changes and competition announcements.
- Essential SMS alerts and order notifications.

Requirements:
- Store `BREVO_API_KEY` as a private Vercel environment variable.
- Never expose the key in browser code or a `NEXT_PUBLIC_` variable.
- Verify the sending domain and sender identity before production.
- Use Brevo transactional email and transactional SMS services.
- Centralize messaging in a notification service module.
- Queue messages and retry transient failures with backoff.
- Do not block ticket issuance or score updates while waiting for messaging delivery.
- Record provider message IDs and delivery status while minimizing personal data.
- Respect opt-out and consent requirements for promotional messages.

## 9. Ticketing and payments
- Reserve inventory atomically in PostgreSQL with an expiry.
- Initiate payment through a replaceable provider adapter.
- Confirm payment only through a verified webhook or server-to-server status check.
- A browser redirect is not proof of payment.
- Verify webhook signature, amount, currency and reference.
- Make webhook processing idempotent and replay-resistant.
- Issue tickets once, after confirmed payment.
- Never store raw card number or CVV.
- Confirm merchant onboarding, supported payment rails, settlement destination and currencies for Liberia before choosing a provider.

## 10. Offline scanning
- Cache only an event-scoped, signed, expiring ticket allowlist on authorized gate devices.
- Store offline scans securely and synchronize later.
- Disconnected gates cannot guarantee global duplicate prevention. Provide a conflict-resolution procedure and supervisor escalation.
- Keep payment confirmation and ticket issuance online in the first release.

## 11. Performance and operations
Initial targets, to be load-tested:
- Public API p95 under 500 ms at expected normal load.
- Score updates visible within 2 seconds under normal connectivity.
- No overselling during concurrent checkout.
- Set actual capacity targets after estimating concurrent fans, matches and gate scans.
- Cache public static assets; never publicly cache personal, payment or authorization-sensitive responses.
- Monitor API errors, function duration, database health, realtime delivery, payment webhooks and Brevo delivery.

## 12. Official technical references
- Vercel Node.js runtime: https://vercel.com/docs/functions/runtimes
- Vercel function limits: https://vercel.com/docs/functions/limitations
- Brevo Node.js SDK: https://developers.brevo.com/guides/node-js
- Brevo transactional SMS: https://developers.brevo.com/docs/transactional-sms-endpoints
