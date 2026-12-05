/**
 * User-related types and schemas
 */

import { z } from 'zod';
import { IdParamSchema, PaginationParamsSchema } from './common';
import { TenantRole } from './tenant';

/**
 * User role enum (same as TenantRole for now)
 */
export const UserRole = TenantRole;

export type UserRole = TenantRole;

/**
 * User status enum
 */
export const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  SUSPENDED: 'SUSPENDED',
} as const;

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

/**
 * User schema
 */
export const UserSchema = z.object({
  id: z.string().cuid(),
  email: z.string().email(),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  role: z.nativeEnum(UserRole).default(UserRole.MEMBER),
  status: z.nativeEnum(UserStatus).default(UserStatus.ACTIVE),
  tenantId: z.string().cuid(),
  lastLoginAt: z.string().datetime().nullable().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;

/**
 * User without sensitive fields (for API responses)
 */
export const PublicUserSchema = UserSchema;

export type PublicUser = z.infer<typeof PublicUserSchema>;

/**
 * Create user input (invitation)
 */
export const CreateUserSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  role: z.nativeEnum(UserRole).default(UserRole.MEMBER),
  sendInvitation: z.boolean().default(true),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

/**
 * Update user input
 */
export const UpdateUserSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  role: z.nativeEnum(UserRole).optional(),
  status: z.nativeEnum(UserStatus).optional(),
});

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

/**
 * Change user role input
 */
export const ChangeUserRoleSchema = z.object({
  role: z.nativeEnum(UserRole),
});

export type ChangeUserRoleInput = z.infer<typeof ChangeUserRoleSchema>;

/**
 * User list query params
 */
export const UserListQuerySchema = PaginationParamsSchema.extend({
  role: z.nativeEnum(UserRole).optional(),
  status: z.nativeEnum(UserStatus).optional(),
  search: z.string().optional(),
});

export type UserListQuery = z.infer<typeof UserListQuerySchema>;

/**
 * User with tenant info
 */
export const UserWithTenantSchema = UserSchema.extend({
  tenant: z.object({
    id: z.string().cuid(),
    slug: z.string(),
    name: z.string(),
  }).optional(),
});

export type UserWithTenant = z.infer<typeof UserWithTenantSchema>;