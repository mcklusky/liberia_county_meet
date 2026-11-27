# Liberia County Meet

Next.js App Router foundation for rebuilding the public Liberia National Counties Meet website and the competition operations surfaces described in `docs/`.

## Start locally

1. Install the package dependencies with `npm install`.
2. Copy `.env.example` to `.env` for local configuration.
3. Run `npm run dev` and open `http://localhost:3000`.

The public competition information and fixtures currently come from a checked-in provisional snapshot. Ticket prices, stock, authentication, approvals, scoring writes, and admission records are not live. Provider and organiser decisions in `docs/RISKS_AND_ASSUMPTIONS.md` remain open.

## Routes

- `/` public season home
- `/fixtures`, `/standings`, `/counties`, `/news`, `/giving-race`, `/fan-zone`, `/tickets`
- `/admin` competition operations
- `/admin/fixtures`, `/admin/entries`, `/admin/results`, `/admin/ticketing`
- `/portal/county` county roster submission
- `/official` match official workspace
- `/gate` gate admission interface

The earlier standalone HTML prototypes remain in the workspace as interaction references. The Next.js app is the intended application entry point.

## Database foundation

`prisma/schema.prisma` captures the core competition, roster, scoring, ticketing, admission, role and audit entities. Configure a PostgreSQL `DATABASE_URL` before running migrations or enabling database-backed routes.
