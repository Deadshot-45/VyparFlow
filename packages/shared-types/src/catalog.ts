/**
 * Catalog, Category, and Supplier schemas (Phase 2)
 */

import { z } from 'zod';
import { PaginationParamsSchema } from './common';

export const BusinessType = {
  RETAIL_GENERAL: 'RETAIL_GENERAL',
  FOOD_BEVERAGE: 'FOOD_BEVERAGE',
  ELECTRONICS: 'ELECTRONICS',
  SERVICE_CENTER: 'SERVICE_CENTER',
} as const;

export type BusinessType = (typeof BusinessType)[keyof typeof BusinessType];

export const ItemType = {
  PRODUCT: 'PRODUCT',
  SERVICE: 'SERVICE',
} as const;

export type ItemType = (typeof ItemType)[keyof typeof ItemType];

export const CreateCategorySchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;

export const CreateSupplierSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(30).optional().nullable(),
  email: z.string().trim().email().optional().nullable(),
  taxId: z.string().trim().max(50).optional().nullable(),
});

export type CreateSupplierInput = z.infer<typeof CreateSupplierSchema>;

export const CreateItemSchema = z
  .object({
    type: z.nativeEnum(ItemType).default(ItemType.PRODUCT),
    name: z.string().trim().min(1, 'Item name is required').max(150),
    categoryId: z.string().uuid().optional().nullable(),
    sku: z.string().trim().max(64).optional().nullable(),
    barcode: z.string().trim().max(64).optional().nullable(),
    unit: z.string().trim().min(1).max(24).default('pcs'),
    buyPrice: z.coerce.number().nonnegative().default(0),
    sellPrice: z.coerce.number().nonnegative().default(0),
    taxRate: z.coerce.number().min(0).max(100).default(0),
    minStock: z.coerce.number().int().nonnegative().default(5),
    openingStock: z.coerce.number().int().nonnegative().default(0),
    metadata: z.record(z.unknown()).optional().nullable(),
  })
  .transform((data) => ({
    ...data,
    openingStock: data.type === ItemType.SERVICE ? 0 : data.openingStock,
    minStock: data.type === ItemType.SERVICE ? 0 : data.minStock,
  }));

export const createProductSchema = CreateItemSchema;
export type CreateItemInput = z.infer<typeof CreateItemSchema>;
export type CreateProductInput = CreateItemInput;

export const UpdateItemSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  categoryId: z.string().uuid().optional().nullable(),
  sku: z.string().trim().max(64).optional().nullable(),
  barcode: z.string().trim().max(64).optional().nullable(),
  unit: z.string().trim().min(1).max(24).optional(),
  buyPrice: z.coerce.number().nonnegative().optional(),
  sellPrice: z.coerce.number().nonnegative().optional(),
  taxRate: z.coerce.number().min(0).max(100).optional(),
  minStock: z.coerce.number().int().nonnegative().optional(),
  metadata: z.record(z.unknown()).optional().nullable(),
});

export type UpdateItemInput = z.infer<typeof UpdateItemSchema>;

export const CatalogListQuerySchema = PaginationParamsSchema.extend({
  q: z.string().trim().optional(),
  type: z.nativeEnum(ItemType).optional(),
  categoryId: z.string().uuid().optional(),
  lowStock: z.coerce.boolean().optional(),
});

export type CatalogListQuery = z.infer<typeof CatalogListQuerySchema>;

export interface CategoryDto {
  id: string;
  tenantId: string;
  name: string;
  createdAt: string;
}

export interface SupplierDto {
  id: string;
  tenantId: string;
  name: string;
  phone: string | null;
  email: string | null;
  taxId: string | null;
  createdAt: string;
}

export interface ProductDto {
  id: string;
  tenantId: string;
  categoryId: string | null;
  category?: { id: string; name: string } | null;
  type: ItemType;
  name: string;
  sku: string | null;
  barcode: string | null;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  taxRate: number;
  currentStock: number;
  minStock: number;
  metadata: Record<string, unknown> | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
