# Liberia County Meets — Documentation

A TypeScript-first, Vercel-hosted platform for county-level sports competitions in Liberia.

## Documents
- PRD.md — product requirements
- TRD.md — technical requirements
- SRS.md — software requirements
- SYSTEM_ARCHITECTURE.md — architecture
- DATA_MODEL.md — database entities
- API_SPECIFICATION.md — API and realtime events
- UI_UX_SPECIFICATION.md — interface requirements
- TICKETING_AND_PAYMENTS.md — ticket sales and payment lifecycle
- LIVE_SCORING_OPERATIONS.md — match operations
- SECURITY_AND_PRIVACY.md — security and privacy
- QA_AND_TEST_PLAN.md — testing
- DEVOPS_AND_DEPLOYMENT.md — Vercel deployment
- PROJECT_ROADMAP.md — delivery phases
- RISKS_AND_ASSUMPTIONS.md — open decisions
- GLOSSARY.md — terminology
- TECH_STACK_DECISIONS.md — stack decisions

## Stack direction
Next.js + React + TypeScript, Node.js Vercel Functions, PostgreSQL + Prisma, Brevo transactional email/SMS, and a managed realtime service. No Python or Django.

**Important:** Vercel Functions are request/response compute, not permanently running servers. Use managed realtime (e.g. Supabase Realtime or Ably) for live scores and a durable queue/workflow service for background jobs. Do not host a permanent WebSocket server or worker loop inside a Vercel Function.

Draft v0.2 — 27 November 2026.
