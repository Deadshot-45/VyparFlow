import { NextFunction, Request, Response } from 'express';
import {
  CatalogListQuerySchema,
  CreateCategorySchema,
  CreateItemSchema,
  CreateSupplierSchema,
  IdParamsSchema,
  UpdateItemSchema,
} from '@vyaparflow/shared-types';
import {
  createCatalogItem,
  createCategory,
  createSupplier,
  listCatalog,
  listCategories,
  listSuppliers,
  softDeleteCatalogItem,
  updateCatalogItem,
} from './catalog.service';

export async function listCatalogController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = CatalogListQuerySchema.parse(req.query);
    const result = await listCatalog(req.tenantId!, query);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function createCatalogItemController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = CreateItemSchema.parse(req.body);
    const item = await createCatalogItem(req.tenantId!, req.user!.id, input);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function updateCatalogItemController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    const input = UpdateItemSchema.parse(req.body);
    const item = await updateCatalogItem(req.tenantId!, id, input);
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function deleteCatalogItemController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = IdParamsSchema.parse(req.params);
    await softDeleteCatalogItem(req.tenantId!, id);
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
}

export async function listCategoriesController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listCategories(req.tenantId!);
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

export async function createCategoryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = CreateCategorySchema.parse(req.body);
    const created = await createCategory(req.tenantId!, input);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
}

export async function listSuppliersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listSuppliers(req.tenantId!);
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
}

export async function createSupplierController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = CreateSupplierSchema.parse(req.body);
    const created = await createSupplier(req.tenantId!, input);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
}
