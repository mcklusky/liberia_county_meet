# System Architecture
## Liberia County Meets Platform

## Architecture style
TypeScript modular monolith using Next.js App Router, deployed to Vercel. Managed services provide PostgreSQL, realtime messaging, durable background processing, storage and communications.

## Components
1. Next.js public web app — fixtures, scores, standings, counties and ticket checkout.
2. Next.js admin portals — competition, county, team, scoring and ticket management.
3. Next.js Route Handlers — protected business APIs on Node.js Vercel Functions.
4. PostgreSQL — authoritative transactional data through Prisma.
5. Supabase Realtime or Ably — live score/event delivery.
6. Durable queue/workflow service — notifications, reservation expiry and reconciliation.
7. Brevo — transactional email and SMS.
8. Object storage — logos, documents and media.
9. Payment provider — payment initiation and verified webhook events.
10. Monitoring — errors, performance and operational alerts.

## Data flows
### Live score
Official browser → Next.js API route → permission and match-state validation → PostgreSQL transaction → managed realtime publish → spectator clients.

### Ticket purchase
Spectator → checkout API → atomic inventory reservation → payment provider → verified webhook/status check → order paid → ticket issuance → notification job → Brevo email/SMS.

### Gate admission
Scanner → authenticated scan API → ticket/event/venue checks → atomic admission record → valid/used/invalid response. Offline scanning uses an expiring signed local cache and later synchronization.

## Vercel constraint
Vercel Functions are request/response compute and may scale down between requests. Do not run a self-hosted permanent WebSocket server, worker loop or in-memory queue inside a Vercel Function. Use managed realtime and queue/workflow services.

## Trust boundaries
Public internet to Vercel; authenticated users to admin APIs; application to database and managed services; application to payment provider; payment webhook to application; gate device cache to admission API. Validate and authorize at every boundary.

## Recovery
Enable database backups and point-in-time recovery where supported. Keep application stateless, store uploads in object storage, define RPO/RTO and test restoration and rollback.
