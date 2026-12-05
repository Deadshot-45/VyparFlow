/**
 * Authentication Middleware
 * 
 * Verifies JWT access tokens and attaches user to request.
 * Handles token refresh via refresh token cookie.
 */

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, extractTokenFromHeader } from '../utils/jwt';
import prisma from '../prisma/client';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { ErrorCode, JwtPayload } from '@vyaparflow/shared-types';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        id: string;
        firstName: string;
        lastName: string;
      };
    }
  }
}

/**
 * Middleware to verify access token and attach user
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      throw new UnauthorizedError('Access token required', ErrorCode.UNAUTHORIZED);
    }

    const payload = verifyAccessToken(token);
    
    if (!payload) {
      throw new UnauthorizedError('Invalid or expired access token', ErrorCode.TOKEN_INVALID);
    }

    if (payload.type !== 'access') {
      throw new UnauthorizedError('Invalid token type', ErrorCode.TOKEN_INVALID);
    }

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        tenantId: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('User not found', ErrorCode.USER_NOT_FOUND);
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError('User account is inactive');
    }

    // Verify tenant matches (for tenant-scoped routes)
    if (req.tenantId && user.tenantId !== req.tenantId) {
      throw new ForbiddenError('User does not belong to this tenant');
    }

    // Attach user to request
    req.user = {
      ...payload,
      id: payload.sub,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Optional authentication - doesn't throw if no token
 */
export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      return next();
    }

    const payload = verifyAccessToken(token);
    
    if (!payload || payload.type !== 'access') {
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        tenantId: true,
      },
    });

    if (user && user.status === 'ACTIVE') {
      req.user = {
        ...payload,
        id: payload.sub,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    }

    next();
  } catch {
    // Ignore errors in optional auth
    next();
  }
}

/**
 * Role-based authorization middleware
 */
export function authorize(...allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }

    next();
  };
}

/**
 * Check if user is tenant owner
 */
export function requireOwner(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  if (req.user.role !== 'OWNER') {
    throw new ForbiddenError('Owner access required');
  }

  next();
}

/**
 * Check if user is admin or owner
 */
export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  if (!['OWNER', 'ADMIN'].includes(req.user.role)) {
    throw new ForbiddenError('Admin access required');
  }

  next();
}