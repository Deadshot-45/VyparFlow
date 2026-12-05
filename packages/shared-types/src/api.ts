/**
 * API route definitions and schemas
 * 
 * This file defines the contract between frontend and backend.
 * Both packages import from here for type-safe API calls.
 */

import { z } from 'zod';
import {
  TenantSchema,
  CreateTenantSchema,
  UpdateTenantSchema,
  TenantListQuerySchema,
  TenantWithStatsSchema,
  TenantMemberSchema,
} from './tenant';
import {
  UserSchema,
  PublicUserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  ChangeUserRoleSchema,
  UserListQuerySchema,
} from './user';
import {
  LoginSchema,
  RegisterSchema,
  RefreshTokenSchema,
  ChangePasswordSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  AuthResponseSchema,
  AuthTokensSchema,
  JwtPayloadSchema,
} from './auth';
import { ApiResponseSchema, PaginatedResponseSchema } from './common';

/**
 * API version prefix
 */
export const API_PREFIX = '/api/v1';

/**
 * Auth routes
 */
export const AuthRoutes = {
  login: `${API_PREFIX}/auth/login`,
  register: `${API_PREFIX}/auth/register`,
  refresh: `${API_PREFIX}/auth/refresh`,
  logout: `${API_PREFIX}/auth/logout`,
  changePassword: `${API_PREFIX}/auth/change-password`,
  forgotPassword: `${API_PREFIX}/auth/forgot-password`,
  resetPassword: `${API_PREFIX}/auth/reset-password`,
} as const;

/**
 * Tenant routes (super admin)
 */
export const TenantRoutes = {
  list: `${API_PREFIX}/tenants`,
  create: `${API_PREFIX}/tenants`,
  get: (id: string) => `${API_PREFIX}/tenants/${id}`,
  update: (id: string) => `${API_PREFIX}/tenants/${id}`,
  delete: (id: string) => `${API_PREFIX}/tenants/${id}`,
} as const;

/**
 * User routes (tenant-scoped)
 */
export const UserRoutes = {
  list: `${API_PREFIX}/users`,
  create: `${API_PREFIX}/users`,
  get: (id: string) => `${API_PREFIX}/users/${id}`,
  update: (id: string) => `${API_PREFIX}/users/${id}`,
  delete: (id: string) => `${API_PREFIX}/users/${id}`,
  changeRole: (id: string) => `${API_PREFIX}/users/${id}/role`,
} as const;

/**
 * Health check route
 */
export const HealthRoutes = {
  check: `${API_PREFIX}/health`,
  ready: `${API_PREFIX}/ready`,
} as const;

/**
 * Request/Response schemas for each endpoint
 */

// Auth
export const LoginRequestSchema = LoginSchema;
export const LoginResponseSchema = ApiResponseSchema(AuthResponseSchema);

export const RegisterRequestSchema = RegisterSchema;
export const RegisterResponseSchema = ApiResponseSchema(AuthResponseSchema);

export const RefreshRequestSchema = RefreshTokenSchema;
export const RefreshResponseSchema = ApiResponseSchema(AuthTokensSchema);

export const LogoutResponseSchema = ApiResponseSchema(z.object({}));

export const ChangePasswordRequestSchema = ChangePasswordSchema;
export const ChangePasswordResponseSchema = ApiResponseSchema(z.object({}));

export const ForgotPasswordRequestSchema = ForgotPasswordSchema;
export const ForgotPasswordResponseSchema = ApiResponseSchema(z.object({}));

export const ResetPasswordRequestSchema = ResetPasswordSchema;
export const ResetPasswordResponseSchema = ApiResponseSchema(z.object({}));

// Tenants
export const CreateTenantRequestSchema = CreateTenantSchema;
export const CreateTenantResponseSchema = ApiResponseSchema(TenantSchema);

export const UpdateTenantRequestSchema = UpdateTenantSchema;
export const UpdateTenantResponseSchema = ApiResponseSchema(TenantSchema);

export const GetTenantResponseSchema = ApiResponseSchema(TenantWithStatsSchema);

export const ListTenantsQuerySchema = TenantListQuerySchema;
export const ListTenantsResponseSchema = ApiResponseSchema(
  PaginatedResponseSchema(TenantWithStatsSchema)
);

// Users
export const CreateUserRequestSchema = CreateUserSchema;
export const CreateUserResponseSchema = ApiResponseSchema(PublicUserSchema);

export const UpdateUserRequestSchema = UpdateUserSchema;
export const UpdateUserResponseSchema = ApiResponseSchema(PublicUserSchema);

export const ChangeUserRoleRequestSchema = ChangeUserRoleSchema;
export const ChangeUserRoleResponseSchema = ApiResponseSchema(PublicUserSchema);

export const GetUserResponseSchema = ApiResponseSchema(PublicUserSchema);

export const ListUsersQuerySchema = UserListQuerySchema;
export const ListUsersResponseSchema = ApiResponseSchema(
  PaginatedResponseSchema(PublicUserSchema)
);

// Health
export const HealthResponseSchema = ApiResponseSchema(
  z.object({
    status: z.literal('ok'),
    timestamp: z.string().datetime(),
    uptime: z.number(),
    version: z.string(),
  })
);

/**
 * Type exports for convenience
 */
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;

export type RefreshRequest = z.infer<typeof RefreshRequestSchema>;
export type RefreshResponse = z.infer<typeof RefreshResponseSchema>;

export type LogoutResponse = z.infer<typeof LogoutResponseSchema>;

export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;
export type ChangePasswordResponse = z.infer<typeof ChangePasswordResponseSchema>;

export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;
export type ForgotPasswordResponse = z.infer<typeof ForgotPasswordResponseSchema>;

export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type ResetPasswordResponse = z.infer<typeof ResetPasswordResponseSchema>;

export type CreateTenantRequest = z.infer<typeof CreateTenantRequestSchema>;
export type CreateTenantResponse = z.infer<typeof CreateTenantResponseSchema>;

export type UpdateTenantRequest = z.infer<typeof UpdateTenantRequestSchema>;
export type UpdateTenantResponse = z.infer<typeof UpdateTenantResponseSchema>;

export type GetTenantResponse = z.infer<typeof GetTenantResponseSchema>;

export type ListTenantsQuery = z.infer<typeof ListTenantsQuerySchema>;
export type ListTenantsResponse = z.infer<typeof ListTenantsResponseSchema>;

export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;
export type CreateUserResponse = z.infer<typeof CreateUserResponseSchema>;

export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>;
export type UpdateUserResponse = z.infer<typeof UpdateUserResponseSchema>;

export type ChangeUserRoleRequest = z.infer<typeof ChangeUserRoleRequestSchema>;
export type ChangeUserRoleResponse = z.infer<typeof ChangeUserRoleResponseSchema>;

export type GetUserResponse = z.infer<typeof GetUserResponseSchema>;

export type ListUsersQuery = z.infer<typeof ListUsersQuerySchema>;
export type ListUsersResponse = z.infer<typeof ListUsersResponseSchema>;

export type HealthResponse = z.infer<typeof HealthResponseSchema>;