/**
 * Tenant Resolution Middleware
 *
 * Extracts tenant from the request path (/api/v1/:tenantSlug/...)
 * or X-Tenant-Slug header, attaches it to req, and runs the remainder
 * of the request inside AsyncLocalStorage tenant context for Prisma RLS.
 */

import { Request, Response, NextFunction } from 'express';
import prisma, { runWithTenant } from '../prisma/client';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { ErrorCode } from '@vyaparflow/shared-types';

const RESERVED_ROOT_SEGMENTS = new Set([
  'health',
  'ready',
  'auth',
  'tenants',
  'users',
  'api-docs',
  'api-docs.json',
]);

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      tenant?: {
        id: string;
        slug: string;
        name: string;
        status: string;
      };
      tenantId?: string;
    }
  }
}

/**
 * Extract tenant slug from path (/api/v1/:tenantSlug/...) or X-Tenant-Slug header.
 */
export function extractTenantSlug(req: Request): string | undefined {
  const pathParts = req.path.split('/').filter(Boolean);
  const apiPrefixIndex = pathParts.findIndex((part) => part === 'api');

  if (apiPrefixIndex !== -1 && apiPrefixIndex + 2 < pathParts.length) {
    const candidate = pathParts[apiPrefixIndex + 2];
    if (candidate && !RESERVED_ROOT_SEGMENTS.has(candidate)) {
      return candidate;
    }
  }

  const headerSlug = req.get('x-tenant-slug');
  if (headerSlug && headerSlug.trim().length > 0) {
    return headerSlug.trim().toLowerCase();
  }

  return undefined;
}

/**
 * Middleware to resolve tenant from path parameter or header
 */
export async function resolveTenant(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tenantSlug = extractTenantSlug(req);

    if (!tenantSlug) {
      return next();
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      select: {
        id: true,
        slug: true,
        name: true,
        status: true,
      },
    });

    if (!tenant) {
      throw new NotFoundError('Tenant', ErrorCode.TENANT_NOT_FOUND);
    }

    if (tenant.status !== 'ACTIVE' && tenant.status !== 'TRIAL') {
      throw new ForbiddenError('Tenant is not active');
    }

    req.tenant = tenant;
    req.tenantId = tenant.id;

    runWithTenant(tenant.id, () => next());
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware to ensure tenant is resolved (for tenant-scoped routes)
 */
export function requireTenant(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.tenant || !req.tenantId) {
    throw new ForbiddenError('Tenant context required');
  }
  next();
}

/**
 * Get current tenant ID from request
 */
export function getTenantId(req: Request): string {
  if (!req.tenantId) {
    throw new Error('Tenant not resolved. Ensure resolveTenant middleware is applied.');
  }
  return req.tenantId;
}
