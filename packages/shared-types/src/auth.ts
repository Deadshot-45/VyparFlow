/**
 * Authentication-related types and schemas
 */

import { z } from 'zod';
import { ApiResponseSchema } from './common';

/**
 * Login input
 */
export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  rememberMe: z.boolean().default(false),
});

export type LoginInput = z.infer<typeof LoginSchema>;

/**
 * Register input (creates tenant + user)
 */
export const RegisterSchema = z.object({
  // Tenant info
  tenantSlug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
  tenantName: z.string().min(1).max(100),
  // User info
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

/**
 * Refresh token input
 */
export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export type RefreshTokenInput = z.infer<typeof RefreshTokenSchema>;

/**
 * Auth tokens response
 */
export const AuthTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.number().int().positive(), // seconds
  tokenType: z.literal('Bearer'),
});

export type AuthTokens = z.infer<typeof AuthTokensSchema>;

/**
 * Auth response (tokens + user)
 */
export const AuthResponseSchema = z.object({
  user: z.object({
    id: z.string().cuid(),
    email: z.string().email(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.string(),
    tenantId: z.string().cuid(),
    tenantSlug: z.string(),
  }),
  tokens: AuthTokensSchema,
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

/**
 * JWT payload
 */
export const JwtPayloadSchema = z.object({
  sub: z.string().cuid(), // user id
  email: z.string().email(),
  role: z.string(),
  tenantId: z.string().cuid(),
  tenantSlug: z.string(),
  type: z.enum(['access', 'refresh']),
  iat: z.number().int().optional(),
  exp: z.number().int().optional(),
});

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;

/**
 * Password change input
 */
export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;

/**
 * Forgot password input
 */
export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
  tenantSlug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
});

export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

/**
 * Reset password input
 */
export const ResetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;