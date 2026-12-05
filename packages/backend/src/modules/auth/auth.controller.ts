/**
 * Authentication Controller
 * 
 * Handles HTTP requests for authentication endpoints.
 */

import { Request, Response, NextFunction } from 'express';
import {
  login,
  register,
  refresh,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
} from './auth.service';
import {
  LoginSchema,
  RegisterSchema,
  RefreshTokenSchema,
  ChangePasswordSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
} from '@vyaparflow/shared-types';
import { config } from '../../config';
import logger from '../../utils/logger';

/**
 * Set auth cookies on response
 */
function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  const cookieOptions = {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite as 'strict' | 'lax' | 'none',
    domain: config.cookie.domain,
  };

  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

/**
 * Clear auth cookies
 */
function clearAuthCookies(res: Response): void {
  const cookieOptions = {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite as 'strict' | 'lax' | 'none',
    domain: config.cookie.domain,
  };

  res.clearCookie('accessToken', cookieOptions);
  res.clearCookie('refreshToken', cookieOptions);
}

/**
 * POST /auth/login
 */
export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = LoginSchema.parse(req.body);
    const tenantId = req.tenantId!;

    const result = await login(input, tenantId);

    // Fill in tenant slug
    result.user.tenantSlug = req.tenant!.slug;

    // Set cookies
    setAuthCookies(res, result.tokens.accessToken, result.tokens.refreshToken);

    logger.info({ userId: result.user.id, tenantId }, 'User logged in');

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/register
 */
export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = RegisterSchema.parse(req.body);

    const result = await register(input);

    // Set cookies
    setAuthCookies(res, result.tokens.accessToken, result.tokens.refreshToken);

    logger.info({ userId: result.user.id, tenantId: result.user.tenantId }, 'User registered');

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/refresh
 */
export async function refreshController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Get refresh token from cookie or body
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Refresh token required',
        },
      });
      return;
    }

    const tokens = await refresh(refreshToken);

    // Set new cookies
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    res.json({
      success: true,
      data: tokens,
    });
  } catch (error) {
    // Clear cookies on refresh failure
    clearAuthCookies(res);
    next(error);
  }
}

/**
 * POST /auth/logout
 */
export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (refreshToken) {
      await logout(refreshToken);
    }

    clearAuthCookies(res);

    logger.info({ userId: req.user?.id }, 'User logged out');

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/change-password
 */
export async function changePasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = ChangePasswordSchema.parse(req.body);
    const userId = req.user!.id;

    await changePassword(userId, input.currentPassword, input.newPassword);

    // Clear cookies to force re-login
    clearAuthCookies(res);

    logger.info({ userId }, 'Password changed');

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/forgot-password
 */
export async function forgotPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = ForgotPasswordSchema.parse(req.body);

    await forgotPassword(input.email, input.tenantSlug);

    // Always return success to prevent email enumeration
    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/reset-password
 */
export async function resetPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = ResetPasswordSchema.parse(req.body);

    await resetPassword(input.token, input.password);

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /auth/me - Get current user
 */
export async function meController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authenticated',
        },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        user: {
          id: req.user.id,
          firstName: req.user.firstName,
          lastName: req.user.lastName,
          email: req.user.email,
          role: req.user.role,
          tenantId: req.user.tenantId,
          tenantSlug: req.user.tenantSlug,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}