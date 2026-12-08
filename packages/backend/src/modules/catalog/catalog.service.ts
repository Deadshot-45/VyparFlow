import { randomBytes } from 'node:crypto';
import {
  CatalogListQuery,
  CreateCategoryInput,
  CreateItemInput,
  CreateSupplierInput,
  ErrorCode,
  HttpStatus,
  ItemType,
  MovementType,
  UpdateItemInput,
} from '@vyaparflow/shared-types';
import prisma from '../../prisma/client';
import { Prisma } from '../../generated/prisma/client';
import { AppError, ConflictError, NotFoundError } from '../../utils/errors';

function formatProduct(row: {
  id: string;
  tenantId: string;
  categoryId: string | null;
  category?: { id: string; name: string } | null;
  type: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  unit: string;
  buyPrice: unknown;
  sellPrice: unknown;
  taxRate: unknown;
  currentStock: number;
  minStock: number;
  metadata: unknown;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: row.id,
    tenantId: row.tenantId,
    categoryId: row.categoryId,
    category: row.category ?? null,
    type: row.type,
    name: row.name,
    sku: row.sku,
    barcode: row.barcode,
    unit: row.unit,
    buyPrice: Number(row.buyPrice),
    sellPrice: Number(row.sellPrice),
    taxRate: Number(row.taxRate),
    currentStock: row.currentStock,
    minStock: row.minStock,
    metadata: (row.metadata as Record<string, unknown> | null) ?? null,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listCatalog(tenantId: string, query: CatalogListQuery) {
  const { page, limit, q, type, categoryId, lowStock } = query;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {
    tenantId,
    isActive: true,
  };

  if (type) where.type = type;
  if (categoryId) where.categoryId = categoryId;
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
      { barcode: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  const items = rows
    .map(formatProduct)
    .filter((item) => (!lowStock ? true : item.type === 'PRODUCT' && item.currentStock <= item.minStock));

  return {
    items,
    pagination: {
      page,
      limit,
      total: lowStock ? items.length : total,
      totalPages: Math.ceil((lowStock ? items.length : total) / limit),
    },
  };
}

export function buildSkuCandidate(type: ItemType, name: string): string {
  const prefix = type === ItemType.SERVICE ? 'SRV' : 'PRD';
  const cleaned = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 3)
    .padEnd(3, 'X');
  const suffix = randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${cleaned}-${suffix}`;
}

async function resolveUniqueSku(
  tenantId: string,
  type: ItemType,
  name: string,
  providedSku?: string | null
): Promise<string> {
  const trimmed = providedSku?.trim();
  if (trimmed) {
    const existing = await prisma.product.findFirst({
      where: { tenantId, sku: trimmed },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictError('SKU already exists in this workspace');
    }
    return trimmed;
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = buildSkuCandidate(type, name);
    const existing = await prisma.product.findFirst({
      where: { tenantId, sku: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
  }

  return `${buildSkuCandidate(type, name)}-${Date.now().toString(36).toUpperCase().slice(-4)}`;
}

export async function createCatalogItem(
  tenantId: string,
  userId: string,
  input: CreateItemInput
) {
  const sku = await resolveUniqueSku(tenantId, input.type, input.name, input.sku);

  return prisma.$transaction(async (tx) => {
    const isService = input.type === ItemType.SERVICE;
    const initialStock = isService ? 0 : input.openingStock;

    const product = await tx.product.create({
      data: {
        tenantId,
        categoryId: input.categoryId ?? null,
        type: input.type,
        name: input.name,
        sku,
        barcode: input.barcode || null,
        unit: isService ? 'service' : input.unit,
        buyPrice: isService ? 0 : input.buyPrice,
        sellPrice: input.sellPrice,
        taxRate: input.taxRate,
        currentStock: initialStock,
        minStock: isService ? 0 : input.minStock,
        metadata: (input.metadata ?? Prisma.JsonNull) as Prisma.InputJsonValue,
      },
      include: { category: { select: { id: true, name: true } } },
    });

    if (!isService && initialStock > 0) {
      await tx.stockMovement.create({
        data: {
          tenantId,
          productId: product.id,
          type: MovementType.INBOUND,
          quantity: initialStock,
          balanceAfter: initialStock,
          unitCost: input.buyPrice,
          referenceNo: 'OPENING-STOCK',
          notes: 'Opening stock recorded at item creation',
          createdById: userId,
        },
      });
    }

    return formatProduct(product);
  });
}

export async function updateCatalogItem(
  tenantId: string,
  productId: string,
  input: UpdateItemInput
) {
  const existing = await prisma.product.findFirst({
    where: { id: productId, tenantId, isActive: true },
    select: { id: true, type: true },
  });

  if (!existing) {
    throw new NotFoundError('Product');
  }

  if (input.sku) {
    const skuConflict = await prisma.product.findFirst({
      where: { tenantId, sku: input.sku, NOT: { id: productId } },
      select: { id: true },
    });
    if (skuConflict) {
      throw new ConflictError('SKU already exists in this workspace');
    }
  }

  const updated = await prisma.product.update({
    where: { id: productId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
      ...(input.sku !== undefined ? { sku: input.sku || null } : {}),
      ...(input.barcode !== undefined ? { barcode: input.barcode || null } : {}),
      ...(input.unit !== undefined ? { unit: input.unit } : {}),
      ...(input.buyPrice !== undefined ? { buyPrice: input.buyPrice } : {}),
      ...(input.sellPrice !== undefined ? { sellPrice: input.sellPrice } : {}),
      ...(input.taxRate !== undefined ? { taxRate: input.taxRate } : {}),
      ...(input.minStock !== undefined ? { minStock: input.minStock } : {}),
      ...(input.metadata !== undefined
        ? { metadata: (input.metadata ?? Prisma.JsonNull) as Prisma.InputJsonValue }
        : {}),
    },
    include: { category: { select: { id: true, name: true } } },
  });

  return formatProduct(updated);
}

export async function softDeleteCatalogItem(tenantId: string, productId: string) {
  const existing = await prisma.product.findFirst({
    where: { id: productId, tenantId, isActive: true },
    select: { id: true },
  });
  if (!existing) {
    throw new AppError('Product not found', HttpStatus.NOT_FOUND, ErrorCode.INVALID_INPUT);
  }

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: false },
  });
}

export async function listCategories(tenantId: string) {
  const rows = await prisma.category.findMany({
    where: { tenantId },
    orderBy: { name: 'asc' },
  });
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export async function createCategory(tenantId: string, input: CreateCategoryInput) {
  const existing = await prisma.category.findFirst({
    where: { tenantId, name: input.name },
    select: { id: true },
  });
  if (existing) {
    throw new ConflictError('Category already exists');
  }

  const created = await prisma.category.create({
    data: { tenantId, name: input.name },
  });
  return { ...created, createdAt: created.createdAt.toISOString() };
}

export async function listSuppliers(tenantId: string) {
  const rows = await prisma.supplier.findMany({
    where: { tenantId },
    orderBy: { name: 'asc' },
  });
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export async function createSupplier(tenantId: string, input: CreateSupplierInput) {
  const created = await prisma.supplier.create({
    data: {
      tenantId,
      name: input.name,
      phone: input.phone ?? null,
      email: input.email ?? null,
      taxId: input.taxId ?? null,
    },
  });
  return { ...created, createdAt: created.createdAt.toISOString() };
}
