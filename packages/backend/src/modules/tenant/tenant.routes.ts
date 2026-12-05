/**
 * Tenant Routes (Super Admin only)
 */

import { Router } from 'express';
import {
  createTenantController,
  getTenantController,
  listTenantsController,
  updateTenantController,
  deleteTenantController,
} from './tenant.controller';
import { authenticate, authorize } from '../../middleware/auth';
import { validateBody, validateQuery, validateParams } from '../../middleware/validation';
import {
  CreateTenantSchema,
  UpdateTenantSchema,
  TenantListQuerySchema,
  IdParamsSchema,
} from '@vyaparflow/shared-types';

const router: Router = Router();

// All tenant routes require authentication and admin/owner role
router.use(authenticate);
router.use(authorize('OWNER', 'ADMIN'));

/**
 * POST /tenants
 */
router.post('/', validateBody(CreateTenantSchema), createTenantController);

/**
 * GET /tenants
 */
router.get('/', validateQuery(TenantListQuerySchema), listTenantsController);

/**
 * GET /tenants/:id
 */
router.get('/:id', validateParams(IdParamsSchema), getTenantController);

/**
 * PATCH /tenants/:id
 */
router.patch('/:id', validateParams(IdParamsSchema), validateBody(UpdateTenantSchema), updateTenantController);

/**
 * DELETE /tenants/:id
 */
router.delete('/:id', validateParams(IdParamsSchema), deleteTenantController);

export default router;