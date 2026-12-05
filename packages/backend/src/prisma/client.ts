/**
 * Prisma Client Singleton with Tenant Row-Level Security (RLS) Extension
 *
 * Uses AsyncLocalStorage to propagate the active tenantId across async
 * request boundaries and automatically scopes tenant-owned models.
 */

import { AsyncLocalStorage } from 'node:async_hooks';
import { PrismaClient } from '@prisma/client';

const tenantStorage = new AsyncLocalStorage<string>();

/**
 * Run a callback with an active tenant context for automatic Prisma query scoping.
 */
export function runWithTenant<T>(tenantId: string, fn: () => T): T {
  return tenantStorage.run(tenantId, fn);
}

/**
 * Get the current tenantId from AsyncLocalStorage, if any.
 */
export function getCurrentTenantId(): string | undefined {
  return tenantStorage.getStore();
}

const TENANT_SCOPED_MODELS = new Set(['User', 'RefreshToken']);

function createPrismaClient() {
  const baseClient = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

  return baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const tenantId = getCurrentTenantId();
          if (!tenantId || !model || !TENANT_SCOPED_MODELS.has(model)) {
            return query(args);
          }

          const typedArgs = (args ?? {}) as Record<string, unknown>;

          if (
            operation === 'findMany' ||
            operation === 'findFirst' ||
            operation === 'findFirstOrThrow' ||
            operation === 'count' ||
            operation === 'aggregate' ||
            operation === 'groupBy' ||
            operation === 'updateMany' ||
            operation === 'deleteMany'
          ) {
            typedArgs.where = {
              ...((typedArgs.where as Record<string, unknown>) ?? {}),
              tenantId,
            };
          } else if (operation === 'create') {
            typedArgs.data = {
              ...((typedArgs.data as Record<string, unknown>) ?? {}),
              tenantId,
            };
          } else if (operation === 'createMany' && Array.isArray(typedArgs.data)) {
            typedArgs.data = typedArgs.data.map((item: Record<string, unknown>) => ({
              ...item,
              tenantId,
            }));
          }

          return query(typedArgs);
        },
      },
    },
  });
}

export type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined;
};

export const prisma: ExtendedPrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
