# VyaparFlow - Multi-Tenant SaaS Platform Plan

## Project Overview
- **Frontend**: Next.js 14+ App Router + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript + Prisma ORM + PostgreSQL
- **Architecture**: Path-based multi-tenancy (`/tenant-slug/...`)
- **Database**: Shared PostgreSQL with `tenant_id` column + row-level security
- **Auth**: JWT (access 15min + refresh 7d) with httpOnly cookies
- **Monorepo**: pnpm workspaces with shared types package

---

## Directory Structure

```
VyaparFlow/
├── package.json              # pnpm workspace root
├── pnpm-workspace.yaml
├── docker-compose.yml
├── turbo.json                # Turborepo config
├── PLAN.md                   # This file
├── packages/
│   ├── shared-types/         # Shared TypeScript types & Zod schemas
│   ├── backend/              # Express.js + Prisma + PostgreSQL
│   │   ├── src/
│   │   │   ├── config/       # Environment config
│   │   │   ├── middleware/   # Tenant resolution, auth, validation
│   │   │   ├── modules/      # Feature modules (tenants, users, auth)
│   │   │   ├── prisma/       # Prisma client & schema
│   │   │   ├── utils/        # JWT, errors, logging
│   │   │   └── app.ts        # Express app setup
│   │   └── prisma/schema.prisma
│   └── frontend/             # Next.js 14+ App Router
│       ├── src/
│       │   ├── app/
│       │   │   ├── [tenant]/     # Multi-tenant routes
│       │   │   │   ├── login/
│       │   │   │   ├── register/
│       │   │   │   ├── dashboard/
│       │   │   │   └── layout.tsx
│       │   │   └── api/          # API routes (proxy to backend)
│       │   ├── components/
│       │   ├── lib/              # API client, auth context
│       │   └── types/
│       └── tailwind.config.ts
```

---

## Implementation Phases

### Phase 1: Monorepo Setup
- [ ] Root `package.json` with pnpm workspaces
- [ ] `pnpm-workspace.yaml` configuration
- [ ] `turbo.json` for build orchestration
- [ ] Shared TypeScript config
- [ ] Docker Compose for PostgreSQL, backend, frontend

### Phase 2: Shared Types Package
- [ ] API response types
- [ ] Request/Response Zod schemas
- [ ] Tenant, User, Auth types
- [ ] Build output as ESM + CJS

### Phase 3: Backend - Core Setup
- [ ] Express.js + TypeScript setup
- [ ] Prisma schema with multi-tenant models
- [ ] Environment configuration (Zod validated)
- [ ] Logging (Pino), Error handling
- [ ] Health check endpoint with Api Documentation

### Phase 4: Backend - Multi-Tenant Middleware
- [ ] Path-based tenant resolution middleware
- [ ] Tenant context attachment to request
- [ ] Prisma middleware for automatic `tenant_id` filtering
- [ ] Tenant validation & 404 handling

### Phase 5: Backend - Authentication
- [ ] JWT access token (15min) + refresh token (7d)
- [ ] httpOnly secure cookies
- [ ] Password hashing (bcrypt/argon2)
- [ ] Login, Register, Refresh, Logout endpoints
- [ ] Auth guard middleware

### Phase 6: Backend - Tenant & User Management
- [ ] Tenant CRUD (super-admin only)
- [ ] User management within tenant
- [ ] Role-based access control (RBAC)
- [ ] Invitation flow

### Phase 7: Frontend - Core Setup
- [ ] Next.js 14+ App Router + TypeScript
- [ ] Tailwind CSS configuration
- [ ] ESLint + Prettier
- [ ] Path aliases

### Phase 8: Frontend - Multi-Tenant Routing
- [ ] `[tenant]` dynamic route segment
- [ ] Tenant layout with provider
- [ ] Middleware for tenant validation
- [ ] Redirect logic for unknown tenants

### Phase 9: Frontend - Authentication
- [ ] Auth Context (React Context + useReducer)
- [ ] JWT token management (memory + cookies)
- [ ] Automatic token refresh
- [ ] Protected route HOC/wrapper
- [ ] Login/Register forms with validation

### Phase 10: Frontend - Dashboard & UI
- [ ] Tenant-aware dashboard layout
- [ ] Navigation/sidebar per tenant
- [ ] User profile/settings
- [ ] Responsive design

### Phase 11: Integration & Polish
- [ ] API client with tenant awareness
- [ ] Error boundaries
- [ ] Loading states
- [ ] Environment-specific configs
- [ ] Documentation

---

## Database Schema (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Tenant {
  id        String   @id @default(cuid())
  slug      String   @unique
  name      String
  domain    String?  @unique // For future subdomain support
  settings  Json?    @default("{}")
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  users     User[]
  // Add other tenant-scoped models here
}

model User {
  id            String   @id @default(cuid())
  email         String
  passwordHash  String
  firstName     String
  lastName      String
  role          Role     @default(MEMBER)
  isActive      Boolean  @default(true)
  lastLoginAt   DateTime?
  tenantId      String
  tenant        Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  refreshTokens RefreshToken[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@unique([email, tenantId])
  @@index([tenantId])
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
  revokedAt DateTime?

  @@index([userId])
  @@index([token])
}

enum Role {
  OWNER
  ADMIN
  MEMBER
  VIEWER
}
```

---

## API Endpoints

### Auth (Public)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/login` | Login - returns access + refresh tokens |
| POST | `/api/v1/auth/register` | Register new user + tenant |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Revoke refresh token |

### Tenants (Super Admin)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/tenants` | List all tenants |
| POST | `/api/v1/tenants` | Create tenant |
| GET | `/api/v1/tenants/:id` | Get tenant |
| PATCH | `/api/v1/tenants/:id` | Update tenant |
| DELETE | `/api/v1/tenants/:id` | Delete tenant |

### Users (Tenant-scoped)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/users` | List users in tenant |
| POST | `/api/v1/users` | Invite user to tenant |
| GET | `/api/v1/users/:id` | Get user |
| PATCH | `/api/v1/users/:id` | Update user |
| DELETE | `/api/v1/users/:id` | Remove user |
| POST | `/api/v1/users/:id/role` | Change user role |

---

## Environment Variables

### Backend (.env)
```env
# Server
NODE_ENV=development
PORT=4000
API_PREFIX=/api/v1

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/vyaparflow

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Cookies
COOKIE_DOMAIN=localhost
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: vyaparflow
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./packages/backend
      dockerfile: Dockerfile.dev
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@postgres:5432/vyaparflow
      - NODE_ENV=development
    ports:
      - "4000:4000"
    volumes:
      - ./packages/backend:/app
      - /app/node_modules
    depends_on:
      postgres:
        condition: service_healthy
    command: pnpm dev

  frontend:
    build:
      context: ./packages/frontend
      dockerfile: Dockerfile.dev
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
    ports:
      - "3000:3000"
    volumes:
      - ./packages/frontend:/app
      - /app/node_modules
      - /app/.next
    depends_on:
      - backend
    command: pnpm dev

volumes:
  postgres_data:
```

---

## Key Implementation Details

### Tenant Resolution Middleware (Backend)
```typescript
// Extract tenant from path: /api/v1/tenant-slug/users
// Validate tenant exists and is active
// Attach tenant to request: req.tenant = tenant
// Prisma middleware automatically adds tenantId to all queries
```

### Prisma Middleware for Row-Level Security
```typescript
prisma.$use(async (params, next) => {
  if (params.model && tenantModels.includes(params.model)) {
    if (params.action === 'findMany' || params.action === 'findFirst') {
      params.args.where = { ...params.args.where, tenantId: currentTenantId };
    }
    if (params.action === 'create') {
      params.args.data.tenantId = currentTenantId;
    }
  }
  return next(params);
});
```

### Frontend Auth Flow
1. User visits `/tenant-slug/login`
2. Submit credentials → backend sets httpOnly cookies
3. Frontend stores access token in memory (React Context)
4. API client auto-attaches Authorization header
5. On 401 → call refresh endpoint → retry original request
6. On refresh failure → redirect to login

---

## Next Steps

1. **Approve this plan** - Confirm the architecture matches your vision
2. **Switch to Code mode** - Begin implementation starting with Phase 1
3. **Iterate** - Each phase can be reviewed before proceeding

---

*Generated on 2026-12-05 | VyaparFlow Multi-Tenant SaaS Platform*