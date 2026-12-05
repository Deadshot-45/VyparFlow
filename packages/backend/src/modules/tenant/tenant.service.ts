/**
 * Tenant Service
 * 
 * Handles tenant CRUD operations (super admin only).
 */

import prisma from '../../prisma/client';
import { NotFoundError, ConflictError } from '../../utils/errors';
import { ErrorCode } from '@vyaparflow/shared-types';
import { CreateTenantInput, UpdateTenantInput, TenantListQuery } from '@vyaparflow/shared-types';

/**
 * Create tenant
 */
export async function createTenant(input: CreateTenantInput) {
  // Check if slug is taken
  const existing = await prisma.tenant.findUnique({
    where: { slug: input.slug.toLowerCase() },
  });

  if (existing) {
    throw new ConflictError('Tenant slug already taken', ErrorCode.TENANT_SLUG_TAKEN);
  }

  return prisma.tenant.create({
    data: {
      slug: input.slug.toLowerCase(),
      name: input.name,
      domain: input.domain?.toLowerCase(),
      settings: input.settings || {},
      status: 'ACTIVE',
    },
  });
}

/**
 * Get tenant by ID
 */
export async function getTenantById(id: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: {
      _count: {
        select: { users: true },
      },
    },
  });

  if (!tenant) {
    throw new NotFoundError('Tenant', ErrorCode.TENANT_NOT_FOUND);
  }

  return tenant;
}

/**
 * Get tenant by slug
 */
export async function getTenantBySlug(slug: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { slug: slug.toLowerCase() },
    include: {
      _count: {
        select: { users: true },
      },
    },
  });

  if (!tenant) {
    throw new NotFoundError('Tenant', ErrorCode.TENANT_NOT_FOUND);
  }

  return tenant;
}

/**
 * List tenants with pagination
 */
export async function listTenants(query: TenantListQuery) {
  const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc', status, search } = query;

  const where: Record<string, unknown> = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [tenants, total] = await Promise.all([
    prisma.tenant.findMany({
      where,
      include: {
        _count: {
          select: { users: true },
        },
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.tenant.count({ where }),
  ]);

  return {
    items: tenants,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Update tenant
 */
export async function updateTenant(id: string, input: UpdateTenantInput) {
  // Check if tenant exists
  await getTenantById(id);

  // Check if domain is taken by another tenant
  if (input.domain) {
    const existing = await prisma.tenant.findFirst({
      where: {
        domain: input.domain.toLowerCase(),
        NOT: { id },
      },
    });

    if (existing) {
      throw new ConflictError('Domain already taken', ErrorCode.TENANT_SLUG_TAKEN);
    }
  }

  return prisma.tenant.update({
    where: { id },
    data: {
      name: input.name,
      domain: input.domain?.toLowerCase(),
      settings: input.settings,
      status: input.status,
    },
    include: {
      _count: {
        select: { users: true },
      },
    },
  });
}

/**
 * Delete tenant
 */
export async function deleteTenant(id: string) {
  await getTenantById(id);

  return prisma.tenant.delete({
    where: { id },
  });
}