/**
 * User Controller
 * 
 * Handles HTTP requests for user management within a tenant.
 */

import { Request, Response, NextFunction } from 'express';
import {
  createUser,
  getUserById,
  listUsers,
  updateUser,
  changeUserRole,
  deleteUser,
} from './user.service';
import { validateBody, validateQuery, validateParams } from '../../middleware/validation';
import {
  CreateUserSchema,
  UpdateUserSchema,
  ChangeUserRoleSchema,
  UserListQuerySchema,
  IdParamsSchema,
} from '@vyaparflow/shared-types';
import logger from '../../utils/logger';

/**
 * POST /users
 */
export async function createUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = CreateUserSchema.parse(req.body);
    const tenantId = req.tenantId!;
    const inviterId = req.user!.id;

    const user = await createUser(tenantId, input, inviterId);

    logger.info({ userId: user.id, tenantId, inviterId }, 'User created');

    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /users/:id
 */
export async function getUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const tenantId = req.tenantId!;

    const user = await getUserById(tenantId, id);

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /users
 */
export async function listUsersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = UserListQuerySchema.parse(req.query);
    const tenantId = req.tenantId!;

    const result = await listUsers(tenantId, query);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /users/:id
 */
export async function updateUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const input = UpdateUserSchema.parse(req.body);
    const tenantId = req.tenantId!;
    const requesterId = req.user!.id;

    const user = await updateUser(tenantId, id, input, requesterId);

    logger.info({ userId: id, tenantId, requesterId }, 'User updated');

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /users/:id/role
 */
export async function changeUserRoleController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const input = ChangeUserRoleSchema.parse(req.body);
    const tenantId = req.tenantId!;
    const requesterId = req.user!.id;

    const user = await changeUserRole(tenantId, id, input, requesterId);

    logger.info({ userId: id, tenantId, requesterId, newRole: input.role }, 'User role changed');

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /users/:id
 */
export async function deleteUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const tenantId = req.tenantId!;
    const requesterId = req.user!.id;

    await deleteUser(tenantId, id, requesterId);

    logger.info({ userId: id, tenantId, requesterId }, 'User deleted');

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}