import test from 'node:test';
import assert from 'node:assert/strict';
import type { Request } from 'express';
import { extractTenantSlug } from '../src/middleware/tenant';
import { getCurrentTenantId, runWithTenant } from '../src/prisma/client';

function mockRequest(path: string, headers: Record<string, string> = {}): Request {
  return {
    path,
    get(name: string) {
      return headers[name.toLowerCase()];
    },
  } as unknown as Request;
}

test('extractTenantSlug extracts slug from path-based tenant routes', () => {
  assert.equal(extractTenantSlug(mockRequest('/api/v1/acme/users')), 'acme');
  assert.equal(extractTenantSlug(mockRequest('/api/v1/acme/auth/login')), 'acme');
});

test('extractTenantSlug skips reserved root segments and falls back to header', () => {
  assert.equal(extractTenantSlug(mockRequest('/api/v1/health')), undefined);
  assert.equal(extractTenantSlug(mockRequest('/api/v1/auth/register')), undefined);
  assert.equal(extractTenantSlug(mockRequest('/api/v1/tenants')), undefined);
  assert.equal(
    extractTenantSlug(mockRequest('/api/v1/users', { 'x-tenant-slug': 'Acme-Corp' })),
    'acme-corp'
  );
});

test('runWithTenant isolates tenant context across async boundaries', async () => {
  assert.equal(getCurrentTenantId(), undefined);
  const result = await runWithTenant('tenant_123', async () => {
    await Promise.resolve();
    return getCurrentTenantId();
  });
  assert.equal(result, 'tenant_123');
  assert.equal(getCurrentTenantId(), undefined);
});
