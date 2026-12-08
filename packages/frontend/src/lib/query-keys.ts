/**
 * Tenant-scoped TanStack Query keys.
 * Every key includes `tenantKey` (tenant.id || tenantSlug) so switching
 * workspaces never serves another tenant's cached catalog, stock, or users.
 */

export interface CatalogQueryFilters {
  q?: string;
  type?: string;
  categoryId?: string;
  lowStock?: boolean;
}

export interface LedgerQueryFilters {
  productId?: string;
  type?: string;
  page?: number;
}

export const tenantKeys = {
  all: (tenantKey: string) => ['tenant', tenantKey] as const,
  catalog: (tenantKey: string, filters?: CatalogQueryFilters) =>
    [...tenantKeys.all(tenantKey), 'catalog', filters ?? {}] as const,
  categories: (tenantKey: string) =>
    [...tenantKeys.all(tenantKey), 'categories'] as const,
  suppliers: (tenantKey: string) =>
    [...tenantKeys.all(tenantKey), 'suppliers'] as const,
  ledger: (tenantKey: string, filters?: LedgerQueryFilters) =>
    [...tenantKeys.all(tenantKey), 'ledger', filters ?? {}] as const,
  lowStock: (tenantKey: string) =>
    [...tenantKeys.all(tenantKey), 'low-stock'] as const,
  users: (tenantKey: string) =>
    [...tenantKeys.all(tenantKey), 'users'] as const,
};
