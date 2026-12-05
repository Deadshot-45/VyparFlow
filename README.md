# VyaparFlow

Multi-tenant SaaS platform built with Next.js 14+ App Router, Express.js, Prisma, PostgreSQL, and pnpm workspaces.

## Monorepo Structure

```
VyaparFlow/
├── packages/
│   ├── shared-types/   # Shared Zod schemas and TypeScript API contracts
│   ├── backend/        # Express.js + Prisma + PostgreSQL + RLS
│   └── frontend/       # Next.js 14+ App Router + Tailwind CSS
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Quick Start (Local)

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Configure environment variables**
   - Copy `packages/backend/.env.example` to `packages/backend/.env` and set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values (minimum 32 characters).
   - Copy `packages/frontend/.env.example` to `packages/frontend/.env.local`.

3. **Start PostgreSQL & apply schema**
   ```bash
   docker-compose up -d postgres
   pnpm db:generate
   pnpm db:push
   ```
   Optionally apply PostgreSQL Row-Level Security policies from `packages/backend/prisma/migrations/0001_enable_rls.sql`.

4. **Build shared types and start development servers**
   ```bash
   pnpm --filter=@vyaparflow/shared-types build
   pnpm dev
   ```
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:4000/api/v1`

## Quick Start (Docker Compose)

```bash
docker-compose up --build
```

## Multi-Tenancy Architecture

- **Frontend routing**: Path-based tenant routes under `packages/frontend/src/app/[tenant]/...` (`login`, `register`, `dashboard`) with `middleware.ts` slug validation.
- **Backend resolution**: `resolveTenant` middleware resolves `:tenantSlug` from `/api/v1/:tenantSlug/...` (or `X-Tenant-Slug` header), attaches `req.tenant` / `req.tenantId`, and scopes Prisma queries via `AsyncLocalStorage` (`runWithTenant`).
- **Authentication**: Short-lived JWT access tokens (15m) held in memory on the client + httpOnly refresh token cookies (7d) with automatic silent refresh in `packages/frontend/src/lib/api-client.ts`.

## Scripts

- `pnpm build` — Build `shared-types`, `backend`, and `frontend`
- `pnpm lint` — Run lint across all workspace packages
- `pnpm test` — Run backend unit tests
- `pnpm db:generate` / `pnpm db:push` / `pnpm db:migrate` — Prisma commands
