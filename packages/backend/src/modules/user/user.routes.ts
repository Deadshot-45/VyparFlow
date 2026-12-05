/**
 * User Routes (Tenant-scoped)
 */

import { Router } from 'express';
import {
  createUserController,
  getUserController,
  listUsersController,
  updateUserController,
  changeUserRoleController,
  deleteUserController,
} from './user.controller';
import { authenticate, authorize } from '../../middleware/auth';
import { validateBody, validateQuery, validateParams } from '../../middleware/validation';
import {
  CreateUserSchema,
  UpdateUserSchema,
  ChangeUserRoleSchema,
  UserListQuerySchema,
  IdParamsSchema,
} from '@vyaparflow/shared-types';

const router: Router = Router();

// All user routes require authentication
router.use(authenticate);

/**
 * POST /users
 */
router.post('/', authorize('OWNER', 'ADMIN'), validateBody(CreateUserSchema), createUserController);

/**
 * GET /users
 */
router.get('/', validateQuery(UserListQuerySchema), listUsersController);

/**
 * GET /users/:id
 */
router.get('/:id', validateParams(IdParamsSchema), getUserController);

/**
 * PATCH /users/:id
 */
router.patch('/:id', validateParams(IdParamsSchema), validateBody(UpdateUserSchema), updateUserController);

/**
 * POST /users/:id/role
 */
router.post('/:id/role', authorize('OWNER', 'ADMIN'), validateParams(IdParamsSchema), validateBody(ChangeUserRoleSchema), changeUserRoleController);

/**
 * DELETE /users/:id
 */
router.delete('/:id', authorize('OWNER', 'ADMIN'), validateParams(IdParamsSchema), deleteUserController);

export default router;