# Fly High for Charity Fun Run 2026

A full-stack event management platform for the **Batangas City Supreme Gentlefolks Eagles Club** charity fun run. Covers public registration, participant dashboards, admin command center, QR check-in, raffle, and more.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/fly-high-fun-run run dev` — run the frontend (port 18122)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + framer-motion + recharts
- API: Express 5, OpenAPI-first with Orval codegen
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Routing: wouter

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle table definitions (participants, payments, checkins, announcements, sponsors, raffle)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/fly-high-fun-run/src/` — React frontend

## Product

**Public facing:**
- `/` — Landing page with Eagles Club logo, countdown, stats, race categories, schedule, FAQ
- `/register` — 7-step registration wizard (personal info → emergency contact → category → shirt size → payment → waiver → confirmation)
- `/participant/:id` — Participant dashboard with QR pass, status cards, download actions

**Admin (under /admin):**
- `/admin` — Command center with real-time stats cards + 4 recharts (daily registrations, category distribution, payment summary, shirt sizes)
- `/admin/participants` — Searchable/filterable table with approve/reject/assign-bib actions + CSV export
- `/admin/payments` — Payment verification workflow
- `/admin/checkin` — QR scanner UI + manual entry check-in
- `/admin/raffle` — Animated raffle draw
- `/admin/announcements` — Broadcast announcements
- `/admin/sponsors` — Sponsor management

## Architecture decisions

- OpenAPI-first: `lib/api-spec/openapi.yaml` drives all type generation via Orval — never hand-write types that codegen produces
- Registration numbers formatted as `BHFC-XXXX` (auto-generated on participant creation)
- QR codes stored as strings in DB; check-in matches by qrCode, bibNumber, or participantId
- Category fees: 3KM=₱500, 5KM=₱700, 10KM=₱900, VIP=₱1,500
- Payment record auto-created on registration; raffle entry auto-created on registration

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, always run `pnpm --filter @workspace/api-spec run codegen` before building the frontend
- `drizzle-zod`'s `createInsertSchema` omits `id`, `createdAt` auto-fields from insert schemas
- Decimal/numeric DB columns come back as strings from pg — always wrap in `Number()` when returning in API responses
