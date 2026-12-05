/**
 * Authentication Service
 * 
 * Handles login, registration, token refresh, logout, and password management.
 */

import bcrypt from 'bcryptjs';
import prisma from '../../prisma/client';
import {
  generateTokens,
  verifyRefreshToken,
  getTokenExpiry,
} from '../../utils/jwt';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../utils/errors';
import { ErrorCode } from '@vyaparflow/shared-types';
import { LoginInput, RegisterInput, AuthResponse, AuthTokens } from '@vyaparflow/shared-types';

const SALT_ROUNDS = 12;

/**
 * Hash password
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify password
 */
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Create refresh token record in database
 */
async function createRefreshTokenRecord(
  userId: string,
  tenantId: string,
  token: string,
  expiresIn: string
): Promise<void> {
  // Parse expiry (e.g., "7d" -> days)
  const match = expiresIn.match(/^(\d+)([dhms])$/);
  if (!match) {
    throw new Error('Invalid expiry format');
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  let milliseconds: number;
  switch (unit) {
    case 'd':
      milliseconds = value * 24 * 60 * 60 * 1000;
      break;
    case 'h':
      milliseconds = value * 60 * 60 * 1000;
      break;
    case 'm':
      milliseconds = value * 60 * 1000;
      break;
    case 's':
      milliseconds = value * 1000;
      break;
    default:
      throw new Error('Invalid expiry unit');
  }

  const expiresAt = new Date(Date.now() + milliseconds);

  await prisma.refreshToken.create({
    data: {
      token,
      userId,
      tenantId,
      expiresAt,
    },
  });
}

/**
 * Revoke refresh token
 */
async function revokeRefreshToken(token: string): Promise<void> {
  await prisma.refreshToken.update({
    where: { token },
    data: { revokedAt: new Date() },
  });
}

/**
 * Revoke all refresh tokens for a user
 */
async function revokeAllUserRefreshTokens(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/**
 * Login user
 */
export async function login(input: LoginInput, tenantId: string): Promise<AuthResponse> {
  // Find user by email within tenant
  const user = await prisma.user.findFirst({
    where: {
      email: input.email.toLowerCase(),
      tenantId,
    },
  });

  if (!user) {
    throw new UnauthorizedError('Invalid credentials', ErrorCode.INVALID_CREDENTIALS);
  }

  if (user.status !== 'ACTIVE') {
    throw new UnauthorizedError('Account is inactive', ErrorCode.USER_INACTIVE);
  }

  // Verify password
  const isValid = await verifyPassword(input.password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError('Invalid credentials', ErrorCode.INVALID_CREDENTIALS);
  }

  // Generate tokens
  const tokens = generateTokens({
    sub: user.id,
    email: user.email,
    role: user.role,
    tenantId: user.tenantId,
    tenantSlug: '', // Will be filled by controller
  });

  // Store refresh token
  await createRefreshTokenRecord(
    user.id,
    user.tenantId,
    tokens.refreshToken,
    process.env.JWT_REFRESH_EXPIRY || '7d'
  );

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      tenantId: user.tenantId,
      tenantSlug: '', // Will be filled by controller
    },
    tokens,
  };
}

/**
 * Register new tenant and user
 */
export async function register(input: RegisterInput): Promise<AuthResponse> {
  // Check if tenant slug is taken
  const existingTenant = await prisma.tenant.findUnique({
    where: { slug: input.tenantSlug.toLowerCase() },
  });

  if (existingTenant) {
    throw new ConflictError('Tenant slug already taken', ErrorCode.TENANT_SLUG_TAKEN);
  }

  // Create tenant and user in transaction
  const result = await prisma.$transaction(async (tx) => {
    // Create tenant
    const tenant = await tx.tenant.create({
      data: {
        slug: input.tenantSlug.toLowerCase(),
        name: input.tenantName,
        status: 'ACTIVE',
      },
    });

    // Hash password
    const passwordHash = await hashPassword(input.password);

    // Create user (owner)
    const user = await tx.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        role: 'OWNER',
        status: 'ACTIVE',
        tenantId: tenant.id,
      },
    });

    return { tenant, user };
  });

  // Generate tokens
  const tokens = generateTokens({
    sub: result.user.id,
    email: result.user.email,
    role: result.user.role,
    tenantId: result.user.tenantId,
    tenantSlug: result.tenant.slug,
  });

  // Store refresh token
  await createRefreshTokenRecord(
    result.user.id,
    result.user.tenantId,
    tokens.refreshToken,
    process.env.JWT_REFRESH_EXPIRY || '7d'
  );

  return {
    user: {
      id: result.user.id,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      role: result.user.role,
      tenantId: result.user.tenantId,
      tenantSlug: result.tenant.slug,
    },
    tokens,
  };
}

/**
 * Refresh access token
 */
export async function refresh(refreshToken: string): Promise<AuthTokens> {
  // Verify refresh token
  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    throw new UnauthorizedError('Invalid refresh token', ErrorCode.REFRESH_TOKEN_EXPIRED);
  }

  if (payload.type !== 'refresh') {
    throw new UnauthorizedError('Invalid token type', ErrorCode.TOKEN_INVALID);
  }

  // Check if token exists in database and not revoked
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  });

  if (!storedToken || storedToken.revokedAt) {
    throw new UnauthorizedError('Refresh token revoked', ErrorCode.REFRESH_TOKEN_REVOKED);
  }

  if (storedToken.expiresAt < new Date()) {
    throw new UnauthorizedError('Refresh token expired', ErrorCode.REFRESH_TOKEN_EXPIRED);
  }

  // Verify user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      tenantId: true,
    },
  });

  if (!user || user.status !== 'ACTIVE') {
    throw new UnauthorizedError('User not found or inactive', ErrorCode.USER_NOT_FOUND);
  }

  // Generate new tokens
  const tokens = generateTokens({
    sub: user.id,
    email: user.email,
    role: user.role,
    tenantId: user.tenantId,
    tenantSlug: payload.tenantSlug,
  });

  // Revoke old refresh token and create new one
  await revokeRefreshToken(refreshToken);
  await createRefreshTokenRecord(
    user.id,
    user.tenantId,
    tokens.refreshToken,
    process.env.JWT_REFRESH_EXPIRY || '7d'
  );

  return tokens;
}

/**
 * Logout user
 */
export async function logout(refreshToken: string): Promise<void> {
  await revokeRefreshToken(refreshToken);
}

/**
 * Logout from all devices
 */
export async function logoutAll(userId: string): Promise<void> {
  await revokeAllUserRefreshTokens(userId);
}

/**
 * Change password
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundError('User', ErrorCode.USER_NOT_FOUND);
  }

  const isValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError('Current password is incorrect', ErrorCode.INVALID_CREDENTIALS);
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  // Revoke all refresh tokens (force re-login)
  await revokeAllUserRefreshTokens(userId);
}

/**
 * Request password reset
 */
export async function forgotPassword(email: string, tenantSlug: string): Promise<void> {
  // Find tenant
  const tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug.toLowerCase() },
  });

  if (!tenant) {
    // Don't reveal if tenant exists
    return;
  }

  // Find user
  const user = await prisma.user.findFirst({
    where: {
      email: email.toLowerCase(),
      tenantId: tenant.id,
    },
  });

  if (!user) {
    // Don't reveal if user exists
    return;
  }

  // TODO: Send password reset email with token
  // For now, just log it
  console.log(`Password reset requested for ${email} in tenant ${tenantSlug}`);
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, password: string): Promise<void> {
  // TODO: Verify reset token from database/email
  // For now, not implemented
  throw new ValidationError('Password reset not implemented yet');
}