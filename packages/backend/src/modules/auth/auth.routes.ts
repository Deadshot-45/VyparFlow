/**
 * Authentication Routes
 */

import { Router } from 'express';
import {
  loginController,
  registerController,
  refreshController,
  logoutController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController,
  meController,
} from './auth.controller';
import { authenticate } from '../../middleware/auth';
import { requireTenant } from '../../middleware/tenant';
import { validateBody } from '../../middleware/validation';
import {
  LoginSchema,
  RegisterSchema,
  ChangePasswordSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
} from '@vyaparflow/shared-types';

const router: Router = Router();

/**
 * Public routes (no authentication required)
 */

// POST /auth/login (requires tenant context via path or X-Tenant-Slug)
router.post('/login', requireTenant, validateBody(LoginSchema), loginController);

// POST /auth/register
router.post('/register', validateBody(RegisterSchema), registerController);

// POST /auth/refresh (accepts refreshToken from httpOnly cookie or request body)
router.post('/refresh', refreshController);

// POST /auth/forgot-password
router.post('/forgot-password', validateBody(ForgotPasswordSchema), forgotPasswordController);

// POST /auth/reset-password
router.post('/reset-password', validateBody(ResetPasswordSchema), resetPasswordController);

/**
 * Protected routes (authentication required)
 */

// POST /auth/logout
router.post('/logout', authenticate, logoutController);

// POST /auth/change-password
router.post('/change-password', authenticate, validateBody(ChangePasswordSchema), changePasswordController);

// GET /auth/me
router.get('/me', authenticate, meController);

export default router;