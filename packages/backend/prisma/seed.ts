import bcrypt from 'bcryptjs';
import prisma from '../src/prisma/client';
import {
  BusinessType,
  ItemType,
  MovementType,
  Role,
  TenantStatus,
  UserStatus,
} from '../src/generated/prisma/client';

async function main() {
  // 1. Ensure acme-corp tenant exists
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'acme-corp' },
    update: {},
    create: {
      slug: 'acme-corp',
      name: 'Acme Corporation',
      businessType: BusinessType.RETAIL_GENERAL,
      status: TenantStatus.ACTIVE,
      allowNegativeStock: false,
    },
  });

  // 2. Ensure default users exist
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const seedUsers = [
    {
      email: 'owner@acme.com',
      firstName: 'Aarav',
      lastName: 'Mehta',
      role: Role.OWNER,
    },
    {
      email: 'manager@acme.com',
      firstName: 'Priya',
      lastName: 'Nair',
      role: Role.ADMIN,
    },
    {
      email: 'cashier@acme.com',
      firstName: 'Rohan',
      lastName: 'Kapoor',
      role: Role.MEMBER,
    },
  ];

  let ownerId = '';
  for (const u of seedUsers) {
    const user = await prisma.user.upsert({
      where: {
        email_tenantId: {
          email: u.email,
          tenantId: tenant.id,
        },
      },
      update: {},
      create: {
        tenantId: tenant.id,
        email: u.email,
        passwordHash,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        status: UserStatus.ACTIVE,
      },
    });
    if (u.role === Role.OWNER) ownerId = user.id;
  }

  // 3. Upsert categories
  const categoryNames = [
    'Beverages',
    'Snacks & Bakery',
    'Electronics & Accessories',
    'Repair & Services',
  ];
  const categoryMap = new Map<string, string>();
  for (const name of categoryNames) {
    const cat = await prisma.category.upsert({
      where: { tenantId_name: { tenantId: tenant.id, name } },
      update: {},
      create: { tenantId: tenant.id, name },
    });
    categoryMap.set(name, cat.id);
  }

  // 4. Ensure suppliers exist
  let suppliers = await prisma.supplier.findMany({
    where: { tenantId: tenant.id },
  });
  if (suppliers.length === 0) {
    const sup1 = await prisma.supplier.create({
      data: {
        tenantId: tenant.id,
        name: 'FreshCo Distributors',
        phone: '+91-9876543210',
        email: 'orders@freshco.example.com',
      },
    });
    const sup2 = await prisma.supplier.create({
      data: {
        tenantId: tenant.id,
        name: 'Apex Tech Wholesale',
        phone: '+91-9123456780',
        email: 'supply@apextech.example.com',
      },
    });
    suppliers = [sup1, sup2];
  }

  // 5. Seed products & services if missing by SKU
  const sampleItems = [
    {
      sku: 'ACME-BEV-001',
      name: 'Artisan Cold Brew 250ml',
      category: 'Beverages',
      type: ItemType.PRODUCT,
      unit: 'bottle',
      buyPrice: 65,
      sellPrice: 140,
      taxRate: 5,
      currentStock: 48,
      minStock: 12,
      supplierId: suppliers[0]?.id ?? null,
    },
    {
      sku: 'ACME-BEV-002',
      name: 'Matcha Latte Premix',
      category: 'Beverages',
      type: ItemType.PRODUCT,
      unit: 'box',
      buyPrice: 220,
      sellPrice: 420,
      taxRate: 12,
      currentStock: 4, // Low stock!
      minStock: 10,
      supplierId: suppliers[0]?.id ?? null,
    },
    {
      sku: 'ACME-SNK-001',
      name: 'Butter Croissant',
      category: 'Snacks & Bakery',
      type: ItemType.PRODUCT,
      unit: 'pcs',
      buyPrice: 40,
      sellPrice: 110,
      taxRate: 5,
      currentStock: 25,
      minStock: 8,
      supplierId: suppliers[0]?.id ?? null,
    },
    {
      sku: 'ACME-ELC-001',
      name: 'USB-C Fast Charger 65W',
      category: 'Electronics & Accessories',
      type: ItemType.PRODUCT,
      unit: 'pcs',
      buyPrice: 680,
      sellPrice: 1299,
      taxRate: 18,
      currentStock: 3, // Low stock!
      minStock: 6,
      supplierId: suppliers[1]?.id ?? null,
    },
    {
      sku: 'ACME-SRV-001',
      name: 'Express Device Diagnostics',
      category: 'Repair & Services',
      type: ItemType.SERVICE,
      unit: 'service',
      buyPrice: 0,
      sellPrice: 499,
      taxRate: 18,
      currentStock: 0,
      minStock: 0,
      supplierId: null,
    },
    {
      sku: 'ACME-SRV-002',
      name: 'Local Same-Day Delivery',
      category: 'Repair & Services',
      type: ItemType.SERVICE,
      unit: 'service',
      buyPrice: 0,
      sellPrice: 99,
      taxRate: 18,
      currentStock: 0,
      minStock: 0,
      supplierId: null,
    },
  ];

  let createdCount = 0;
  for (const item of sampleItems) {
    const existing = await prisma.product.findFirst({
      where: { tenantId: tenant.id, sku: item.sku },
    });
    if (existing) continue;

    const product = await prisma.product.create({
      data: {
        tenantId: tenant.id,
        categoryId: categoryMap.get(item.category) ?? null,
        type: item.type,
        name: item.name,
        sku: item.sku,
        unit: item.unit,
        buyPrice: item.buyPrice,
        sellPrice: item.sellPrice,
        taxRate: item.taxRate,
        currentStock: item.currentStock,
        minStock: item.minStock,
      },
    });

    if (item.type === ItemType.PRODUCT && item.currentStock > 0) {
      await prisma.stockMovement.create({
        data: {
          tenantId: tenant.id,
          productId: product.id,
          supplierId: item.supplierId,
          type: MovementType.INBOUND,
          quantity: item.currentStock,
          balanceAfter: item.currentStock,
          unitCost: item.buyPrice,
          referenceNo: 'SEED-OPENING',
          notes: 'Initial seeded stock for acme-corp',
          createdById: ownerId,
        },
      });
    }
    createdCount += 1;
  }

  console.log(
    `Seeded acme-corp (${tenant.id}): ${categoryNames.length} categories, ${suppliers.length} suppliers, ${createdCount} new catalog items.`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
