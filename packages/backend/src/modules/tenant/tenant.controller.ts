/**
 * Tenant Controller
 * 
 * Handles HTTP requests for tenant management (super admin only).
 */

import { Request, Response, NextFunction } from 'express';
import {
  createTenant,
  getTenantById,
  listTenants,
  updateTenant,
  deleteTenant,
} from './tenant.service';
import { validateBody, validateQuery, validateParams } from '../../middleware/validation';
import {
  CreateTenantSchema,
  UpdateTenantSchema,
  TenantListQuerySchema,
  IdParamsSchema,
} from '@vyaparflow/shared-types';
import logger from '../../utils/logger';

/**
 * POST /tenants
 */
export async function createTenantController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = CreateTenantSchema.parse(req.body);
    const tenant = await createTenant(input);

    logger.info({ tenantId: tenant.id }, 'Tenant created');

    res.status(201).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /tenants/:id
 */
export async function getTenantController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const tenant = await getTenantById(id);

    res.json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /tenants
 */
export async function listTenantsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = TenantListQuerySchema.parse(req.query);
    const result = await listTenants(query);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /tenants/:id
 */
export async function updateTenantController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const input = UpdateTenantSchema.parse(req.body);
    const tenant = await updateTenant(id, input);

    logger.info({ tenantId: id }, 'Tenant updated');

    res.json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /tenants/:id
 */
export async function deleteTenantController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    await deleteTenant(id);

    logger.info({ tenantId: id }, 'Tenant deleted');

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}