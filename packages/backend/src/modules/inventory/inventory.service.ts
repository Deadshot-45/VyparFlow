import {
  BatchInboundInput,
  BatchStockMovementInput,
  ErrorCode,
  HttpStatus,
  MovementListQuery,
  MovementType,
  SingleMovementInput,
} from '@vyaparflow/shared-types';
import prisma from '../../prisma/client';
import { Prisma } from '../../generated/prisma/client';
import { AppError, NotFoundError } from '../../utils/errors';
import { assertStockFloor, computeSignedDelta } from './inventory.math';

interface LockedProductRow {
  id: string;
  name: string;
  type: string;
  currentStock: number;
  buyPrice: unknown;
  isActive: boolean;
}

function formatMovement(row: {
  id: string;
  tenantId: string;
  productId: string;
  supplierId: string | null;
  type: string;
  quantity: number;
  balanceAfter: number;
  unitCost: unknown;
  referenceNo: string | null;
  notes: string | null;
  createdById: string;
  createdAt: Date;
  product?: { id: string; name: string; sku: string | null; unit: string };
  supplier?: { id: string; name: string } | null;
}) {
  return {
    id: row.id,
    tenantId: row.tenantId,
    productId: row.productId,
    product: row.product,
    supplierId: row.supplierId,
    supplier: row.supplier ?? null,
    type: row.type,
    quantity: row.quantity,
    balanceAfter: row.balanceAfter,
    unitCost:
      row.unitCost !== null && row.unitCost !== undefined
        ? Number(row.unitCost)
        : null,
    referenceNo: row.referenceNo,
    notes: row.notes,
    createdById: row.createdById,
    createdAt: row.createdAt.toISOString(),
  };
}

function computeDecimalWeightedBuyPrice(
  currentStock: number,
  oldBuyPrice: string | number | Prisma.Decimal,
  inboundQty: number,
  unitCost: number
): Prisma.Decimal {
  if (currentStock <= 0) {
    return new Prisma.Decimal(unitCost).toDecimalPlaces(2);
  }
  const currentVal = new Prisma.Decimal(oldBuyPrice).mul(currentStock);
  const inboundVal = new Prisma.Decimal(unitCost).mul(inboundQty);
  return currentVal
    .add(inboundVal)
    .div(currentStock + inboundQty)
    .toDecimalPlaces(2);
}

export async function recordBatchMovements(
  tenantId: string,
  userId: string,
  input: BatchStockMovementInput
) {
  return prisma.$transaction(
    async (tx) => {
      const tenant = await tx.tenant.findUnique({
        where: { id: tenantId },
        select: { allowNegativeStock: true },
      });
      if (!tenant) {
        throw new NotFoundError('Tenant', ErrorCode.TENANT_NOT_FOUND);
      }

      if (input.supplierId) {
        const supplier = await tx.supplier.findFirst({
          where: { id: input.supplierId, tenantId },
          select: { id: true },
        });
        if (!supplier) {
          throw new AppError(
            'Supplier not found in this workspace',
            HttpStatus.NOT_FOUND,
            ErrorCode.INVALID_INPUT
          );
        }
      }

      const productIds = [...new Set(input.items.map((i) => i.productId))];
      const lockedRows = await tx.$queryRaw<LockedProductRow[]>`
        SELECT "id", "name", "type"::text, "currentStock", "buyPrice", "isActive"
        FROM "Product"
        WHERE "id" IN (${Prisma.join(productIds)})
          AND "tenantId" = ${tenantId}
          AND "isActive" = true
        FOR UPDATE
      `;

      const productMap = new Map(lockedRows.map((p) => [p.id, p]));
      const createdMovements = [];

      for (const item of input.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new AppError(
            `Product ${item.productId} not found`,
            HttpStatus.NOT_FOUND,
            ErrorCode.INVALID_INPUT
          );
        }
        if (product.type === 'SERVICE') {
          throw new AppError(
            `Cannot record stock movements for service item "${product.name}"`,
            HttpStatus.BAD_REQUEST,
            ErrorCode.INVALID_INPUT
          );
        }

        const delta = computeSignedDelta(input.type, item.quantity);
        const balanceAfter = assertStockFloor(
          product.currentStock,
          delta,
          tenant.allowNegativeStock
        );

        let nextBuyPrice = new Prisma.Decimal(
          product.buyPrice as string | number | Prisma.Decimal
        );
        if (
          input.type === MovementType.INBOUND &&
          item.unitCost !== undefined &&
          delta > 0
        ) {
          nextBuyPrice = computeDecimalWeightedBuyPrice(
            product.currentStock,
            nextBuyPrice,
            delta,
            item.unitCost
          );
        }

        const updatedProduct = await tx.product.update({
          where: { id: product.id },
          data: {
            currentStock: balanceAfter,
            buyPrice: nextBuyPrice,
          },
          select: {
            id: true,
            name: true,
            type: true,
            currentStock: true,
            buyPrice: true,
            isActive: true,
          },
        });

        productMap.set(product.id, {
          ...updatedProduct,
          type: String(updatedProduct.type),
        });

        const movement = await tx.stockMovement.create({
          data: {
            tenantId,
            productId: product.id,
            supplierId: input.supplierId ?? null,
            type: input.type,
            quantity: delta,
            balanceAfter,
            unitCost:
              item.unitCost !== undefined
                ? new Prisma.Decimal(item.unitCost)
                : null,
            referenceNo: input.referenceNo ?? null,
            notes: item.notes ?? input.notes ?? null,
            createdById: userId,
          },
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true } },
            supplier: { select: { id: true, name: true } },
          },
        });

        createdMovements.push(formatMovement(movement));
      }

      return createdMovements;
    },
    { maxWait: 5000, timeout: 10000 }
  );
}

export async function recordMovement(
  tenantId: string,
  userId: string,
  input: SingleMovementInput
) {
  const [movement] = await recordBatchMovements(tenantId, userId, {
    type: input.type,
    supplierId: input.supplierId ?? null,
    referenceNo: input.referenceNo ?? null,
    notes: input.notes ?? null,
    items: [
      {
        productId: input.productId,
        quantity: input.quantity,
        unitCost: input.unitCost,
        notes: input.notes ?? null,
      },
    ],
  });
  return movement;
}

export async function recordInboundBatch(
  tenantId: string,
  userId: string,
  input: BatchInboundInput
) {
  return recordBatchMovements(tenantId, userId, {
    type: MovementType.INBOUND,
    supplierId: input.supplierId ?? null,
    referenceNo: input.referenceNo ?? null,
    notes: input.notes ?? null,
    items: input.items.map((item) => ({
      productId: item.productId,
      quantity: Math.abs(item.quantity),
      unitCost: item.unitCost,
    })),
  });
}

export async function listMovements(tenantId: string, query: MovementListQuery) {
  const { page, limit, productId, type, supplierId, fromDate, toDate } = query;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = { tenantId };
  if (productId) where.productId = productId;
  if (type) where.type = type;
  if (supplierId) where.supplierId = supplierId;
  if (fromDate || toDate) {
    where.createdAt = {
      ...(fromDate ? { gte: new Date(fromDate) } : {}),
      ...(toDate ? { lte: new Date(toDate) } : {}),
    };
  }

  const [rows, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true, sku: true, unit: true } },
        supplier: { select: { id: true, name: true } },
      },
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return {
    items: rows.map(formatMovement),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function listLowStock(tenantId: string) {
  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      sku: string | null;
      unit: string;
      currentStock: number;
      minStock: number;
      sellPrice: unknown;
    }>
  >`
    SELECT "id", "name", "sku", "unit", "currentStock", "minStock", "sellPrice"
    FROM "Product"
    WHERE "tenantId" = ${tenantId}
      AND "isActive" = true
      AND "type" = 'PRODUCT'
      AND "currentStock" <= "minStock"
    ORDER BY ("currentStock" - "minStock") ASC, "name" ASC
  `;

  return rows.map((r) => ({
    ...r,
    sellPrice: Number(r.sellPrice),
  }));
}
