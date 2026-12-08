/**
 * Inventory & Immutable Stock Ledger schemas (Phase 2)
 */

import { z } from 'zod';
import { PaginationParamsSchema } from './common';

export const MovementType = {
  INBOUND: 'INBOUND',
  OUTBOUND: 'OUTBOUND',
  ADJUSTMENT: 'ADJUSTMENT',
  DAMAGED: 'DAMAGED',
  RETURN: 'RETURN',
} as const;

export type MovementType = (typeof MovementType)[keyof typeof MovementType];

export const SingleMovementSchema = z.object({
  productId: z.string().uuid(),
  type: z.nativeEnum(MovementType),
  quantity: z.coerce.number().int().refine((v) => v !== 0, {
    message: 'Quantity must be non-zero',
  }),
  unitCost: z.coerce.number().nonnegative().optional(),
  supplierId: z.string().uuid().optional().nullable(),
  referenceNo: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type SingleMovementInput = z.infer<typeof SingleMovementSchema>;

export const BatchInboundItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
  unitCost: z.coerce.number().nonnegative(),
});

export const BatchInboundSchema = z.object({
  supplierId: z.string().uuid().optional().nullable(),
  referenceNo: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  items: z.array(BatchInboundItemSchema).min(1, 'At least one item is required'),
});

export type BatchInboundInput = z.infer<typeof BatchInboundSchema>;

export const BatchMovementItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().refine((v) => v !== 0, {
    message: 'Quantity must be non-zero',
  }),
  unitCost: z.coerce.number().nonnegative().optional(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const BatchStockMovementSchema = z.object({
  type: z.nativeEnum(MovementType),
  supplierId: z.string().uuid().optional().nullable(),
  referenceNo: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  items: z.array(BatchMovementItemSchema).min(1, 'At least one item is required'),
});

export const batchStockMovementSchema = BatchStockMovementSchema;
export type BatchStockMovementInput = z.infer<typeof BatchStockMovementSchema>;

export const MovementListQuerySchema = PaginationParamsSchema.extend({
  productId: z.string().uuid().optional(),
  type: z.nativeEnum(MovementType).optional(),
  supplierId: z.string().uuid().optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
});

export type MovementListQuery = z.infer<typeof MovementListQuerySchema>;

export interface StockMovementDto {
  id: string;
  tenantId: string;
  productId: string;
  product?: { id: string; name: string; sku: string | null; unit: string };
  supplierId: string | null;
  supplier?: { id: string; name: string } | null;
  type: MovementType;
  quantity: number;
  balanceAfter: number;
  unitCost: number | null;
  referenceNo: string | null;
  notes: string | null;
  createdById: string;
  createdAt: string;
}
