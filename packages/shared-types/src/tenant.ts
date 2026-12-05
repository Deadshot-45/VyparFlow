/**
 * Tenant-related types and schemas
 */

import { z } from 'zod';
import { IdParamSchema, PaginationParamsSchema } from './common';

/**
 * Tenant role enum
 */
export const TenantRole = {
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
  VIEWER: 'VIEWER',
} as const;

export type TenantRole = (typeof TenantRole)[keyof typeof TenantRole];

/**
 * Tenant status enum
 */
export const TenantStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  TRIAL: 'TRIAL',
} as const;

export type TenantStatus = (typeof TenantStatus)[keyof typeof TenantStatus];

/**
 * Tenant settings schema
 */
export const TenantSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  language: z.string().default('en'),
  timezone: z.string().default('UTC'),
  features: z.record(z.boolean()).default({}),
  branding: z
    .object({
      logoUrl: z.string().url().optional(),
      primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      companyName: z.string().optional(),
    })
    .optional(),
});

export type TenantSettings = z.infer<typeof TenantSettingsSchema>;

/**
 * Tenant schema
 */
export const TenantSchema = z.object({
  id: z.string().cuid(),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(100),
  domain: z.string().optional().nullable(),
  settings: TenantSettingsSchema.default({}),
  status: z.nativeEnum(TenantStatus).default(TenantStatus.ACTIVE),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Tenant = z.infer<typeof TenantSchema>;

/**
 * Create tenant input
 */
export const CreateTenantSchema = z.object({
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(100),
  domain: z.string().optional().nullable(),
  settings: TenantSettingsSchema.optional(),
});

export type CreateTenantInput = z.infer<typeof CreateTenantSchema>;

/**
 * Update tenant input
 */
export const UpdateTenantSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  domain: z.string().optional().nullable(),
  settings: TenantSettingsSchema.partial().optional(),
  status: z.nativeEnum(TenantStatus).optional(),
});

export type UpdateTenantInput = z.infer<typeof UpdateTenantSchema>;

/**
 * Tenant list query params
 */
export const TenantListQuerySchema = PaginationParamsSchema.extend({
  status: z.nativeEnum(TenantStatus).optional(),
  search: z.string().optional(),
});

export type TenantListQuery = z.infer<typeof TenantListQuerySchema>;

/**
 * Tenant with user count
 */
export const TenantWithStatsSchema = TenantSchema.extend({
  _count: z.object({
    users: z.number().int().nonnegative(),
  }).optional(),
});

export type TenantWithStats = z.infer<typeof TenantWithStatsSchema>;

/**
 * Tenant member (user + role in tenant)
 */
export const TenantMemberSchema = z.object({
  userId: z.string().cuid(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.nativeEnum(TenantRole),
  isActive: z.boolean(),
  lastLoginAt: z.string().datetime().nullable().optional(),
  createdAt: z.string().datetime(),
});

export type TenantMember = z.infer<typeof TenantMemberSchema>;