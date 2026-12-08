import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validateBody, validateParams, validateQuery } from '../../middleware/validation';
import {
  CatalogListQuerySchema,
  CreateCategorySchema,
  CreateItemSchema,
  CreateSupplierSchema,
  IdParamsSchema,
  UpdateItemSchema,
} from '@vyaparflow/shared-types';
import {
  createCatalogItemController,
  createCategoryController,
  createSupplierController,
  deleteCatalogItemController,
  listCatalogController,
  listCategoriesController,
  listSuppliersController,
  updateCatalogItemController,
} from './catalog.controller';

export const catalogRouter: Router = Router();
catalogRouter.use(authenticate);
catalogRouter.get('/', validateQuery(CatalogListQuerySchema), listCatalogController);
catalogRouter.post(
  '/',
  authorize('OWNER', 'ADMIN'),
  validateBody(CreateItemSchema),
  createCatalogItemController
);
catalogRouter.patch(
  '/:id',
  authorize('OWNER', 'ADMIN'),
  validateParams(IdParamsSchema),
  validateBody(UpdateItemSchema),
  updateCatalogItemController
);
catalogRouter.delete(
  '/:id',
  authorize('OWNER', 'ADMIN'),
  validateParams(IdParamsSchema),
  deleteCatalogItemController
);

export const categoryRouter: Router = Router();
categoryRouter.use(authenticate);
categoryRouter.get('/', listCategoriesController);
categoryRouter.post(
  '/',
  authorize('OWNER', 'ADMIN'),
  validateBody(CreateCategorySchema),
  createCategoryController
);

export const supplierRouter: Router = Router();
supplierRouter.use(authenticate);
supplierRouter.get('/', listSuppliersController);
supplierRouter.post(
  '/',
  authorize('OWNER', 'ADMIN'),
  validateBody(CreateSupplierSchema),
  createSupplierController
);
