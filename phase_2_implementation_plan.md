# Phase 2 Implementation Plan: Catalog, Services & Immutable Stock Ledger

**Architecture Stack:** Monorepo (`apps/web` Next.js TypeScript + `apps/api` Express TypeScript + `packages/shared` Zod/DTOs) | PostgreSQL + Prisma ORM | Path-Based Multi-Tenancy (`/b/[businessSlug]` & `/api/businesses/:businessId`).

**Phase 2 Objective:** Enable shop owners (Food stalls, Electronics stores, General retail, Repair/Service counters) to manage physical products, non-stock services, suppliers, and an atomic, audit-proof Inbound/Outbound stock ledger.

---

## 1. Phase 2 Directory Additions (Monorepo)

```text
shop-platform/
├── packages/
│   └── shared/
│       └── src/
│           └── schemas/
│               ├── catalog.schema.ts       # Shared Zod validation for products & services
│               └── inventory.schema.ts     # Shared Zod validation for inbound/outbound movements
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   └── schema.prisma               # Phase 2 models: Category, Supplier, Product, StockMovement
│   │   └── src/
│   │       └── modules/
│   │           ├── catalog/
│   │           │   ├── catalog.controller.ts
│   │           │   ├── catalog.service.ts
│   │           │   └── catalog.routes.ts
│   │           └── inventory/
│   │               ├── inventory.controller.ts
│   │               ├── inventory.service.ts # Atomic ledger & weighted-average cost logic
│   │               └── inventory.routes.ts
│   └── web/
│       └── src/
│           ├── app/b/[businessSlug]/
│           │   ├── catalog/
│           │   │   └── page.tsx            # Products & Services list + Create/Edit drawer
│           │   └── inventory/
│           │       ├── page.tsx            # Stock overview & Low-stock alerts
│           │       ├── inbound/page.tsx    # Multi-item Supplier Stock-In intake form
│           │       └── ledger/page.tsx     # Full Inbound/Outbound audit history
│           └── components/
│               ├── catalog/
│               │   ├── ItemFormModal.tsx   # Dynamic fields based on business.type
│               │   └── DynamicMetadataFields.tsx
│               └── inventory/
│                   ├── InboundBatchForm.tsx
│                   └── StockAdjustmentModal.tsx
```

---

## 2. Core Engineering Rules for Phase 2

1. **Tenant Isolation on Every Query:** Every Express route under `/api/businesses/:businessId/*` executes after `authJwt` and `requireBusinessMember`. All Prisma `where` clauses explicitly include `businessId`.
2. **Product vs. Service Separation:**
   * `ItemType.PRODUCT`: Tracks physical inventory (`currentStock`, `minStock`, `buyPrice`). Can receive `INBOUND` and `OUTBOUND` movements.
   * `ItemType.SERVICE`: Represents labor, repairs, delivery, or consultations. `currentStock` stays `0`, and inventory movements are blocked at the service layer.
3. **Immutable Stock Ledger Pattern:** Direct edits to `Product.currentStock` via `PATCH /catalog/:id` are prohibited. Every quantity change must create a `StockMovement` record inside a `prisma.$transaction` alongside updating `Product.currentStock`.
4. **Industry-Specific Dynamic Metadata:** Stored in `Product.metadata` (`JSONB`) and validated per `BusinessType`:
   * `ELECTRONICS`: `{ brand, model, serialOrImei, warrantyMonths }`
   * `FOOD_BEVERAGE`: `{ batchNumber, expiryDate, isVeg, prepTimeMins }`
   * `SERVICE_CENTER`: `{ estimatedDurationMins, includesParts }`

---

## 3. Phase 2 Sub-Phases (Agile Execution Plan)

### Sub-Phase 2.1: Database Schema & Shared Validation Contracts
**Goal:** Define relational tables for catalog and stock movements and share strict TypeScript/Zod schemas between Express and Next.js.

#### Tasks:
1. Update `apps/api/prisma/schema.prisma` with `Category`, `Supplier`, `Product`, and `StockMovement` models (see Section 4).
2. Run migration: `npx prisma migrate dev --name add_catalog_and_stock_ledger`.
3. Create `packages/shared/src/schemas/catalog.schema.ts`:
   * `createItemSchema`: Validates `name`, `type` (`PRODUCT` | `SERVICE`), `sellPrice`, `buyPrice`, `taxRate`, `unit`, `minStock`, optional `openingStock`, and `metadata`.
   * `updateItemSchema`: Partial update schema stripping `currentStock` and `openingStock`.
4. Create `packages/shared/src/schemas/inventory.schema.ts`:
   * `singleMovementSchema`: `productId`, `type` (`INBOUND`, `OUTBOUND`, `ADJUSTMENT`, `DAMAGED`, `RETURN`), `quantity`, `unitCost`, `supplierId`, `referenceNo`, `notes`.
   * `batchInboundSchema`: `supplierId`, `referenceNo`, `notes`, and `items: Array<{ productId, quantity, unitCost }>`.

#### Deliverable:
Migrated PostgreSQL tables and compiled `@shop-platform/shared` types ready for both frontend and backend.

---

### Sub-Phase 2.2: Express Catalog, Categories & Suppliers API
**Goal:** Build REST endpoints for managing products, services, categories, and vendors.

#### Endpoints (`/api/businesses/:businessId/...`):
| Method | Endpoint | Roles Allowed | Behavior |
| :--- | :--- | :--- | :--- |
| `GET` | `/catalog` | `OWNER`, `MANAGER`, `CASHIER` | Paginated search by `q` (name/SKU/barcode), `type`, `categoryId`, `lowStock=true`. |
| `POST` | `/catalog` | `OWNER`, `MANAGER` | Creates `Product`. If `type === 'PRODUCT'` and `openingStock > 0`, atomically logs an `INBOUND` `StockMovement`. |
| `PATCH` | `/catalog/:productId` | `OWNER`, `MANAGER` | Updates item details, pricing, tax slab, or `metadata`. |
| `DELETE` | `/catalog/:productId` | `OWNER` | Soft-deletes (`isActive: false`) to preserve historical stock ledger integrity. |
| `GET / POST` | `/categories` | `OWNER`, `MANAGER` | List and create shop categories. |
| `GET / POST` | `/suppliers` | `OWNER`, `MANAGER` | List and create vendor profiles for inbound tracking. |

#### Deliverable:
Tested Express REST endpoints supporting multi-shop catalogs and custom item metadata.

---

### Sub-Phase 2.3: Express Atomic Stock Ledger Engine
**Goal:** Implement transactional inbound, bulk purchase intake, manual outbound/damage write-offs, and audit history.

#### Transactional Workflow (`InventoryService.recordMovements`):
1. Start `prisma.$transaction(async (tx) => { ... })`.
2. Fetch target product(s) scoped by `{ id: productId, businessId, isActive: true }`. Throw `400 Bad Request` if `product.type === 'SERVICE'`.
3. Calculate signed `delta`:
   * `INBOUND` / `RETURN` $\rightarrow$ `delta = +Math.abs(quantity)`
   * `OUTBOUND` / `DAMAGED` $\rightarrow$ `delta = -Math.abs(quantity)`
   * `ADJUSTMENT` $\rightarrow$ `delta = quantity` (positive or negative correction)
4. Verify stock floor: If `product.currentStock + delta < 0` and shop `allowNegativeStock` is false, abort transaction with `409 Conflict` (`Insufficient stock`).
5. **Weighted Average Buy Price (on `INBOUND` with `unitCost`):**
   $$\text{New Buy Price} = \frac{(\text{Current Stock} \times \text{Old Buy Price}) + (\text{Inbound Qty} \times \text{Unit Cost})}{\text{Current Stock} + \text{Inbound Qty}}$$
6. Create `StockMovement` row recording `balanceAfter = product.currentStock + delta` and `createdById = req.user.userId`.
7. Update `Product.currentStock` (and `buyPrice` if applicable).

#### Endpoints (`/api/businesses/:businessId/inventory/...`):
* `POST /movements` — Record single manual outbound, damaged write-off, return, or stocktake adjustment (`OWNER`, `MANAGER`).
* `POST /inbound-batch` — Process a full supplier purchase invoice containing multiple products in a single atomic transaction (`OWNER`, `MANAGER`).
* `GET /movements` — Filterable ledger log (`productId`, `type`, `supplierId`, `fromDate`, `toDate`, pagination).
* `GET /low-stock` — Returns active `PRODUCT` items where `currentStock <= minStock`.

#### Deliverable:
Zero-drift inventory ledger engine capable of single and bulk stock operations.

---

### Sub-Phase 2.4: Next.js Catalog & Inventory Management UI
**Goal:** Build fast, keyboard-friendly screens in `apps/web` for daily shop operations.

#### Screens & Components:
1. **Catalog Screen (`/b/[businessSlug]/catalog`):**
   * Filter bar: Search input (supports barcode scanner input), Type tabs (`All`, `Products`, `Services`), Category dropdown, and `Low Stock Only` toggle.
   * **Add/Edit Item Modal (`ItemFormModal.tsx`):**
     * Switch between **Physical Product** and **Service** (automatically hides stock/unit fields when **Service** is selected).
     * Renders `DynamicMetadataFields.tsx` based on active `business.type` (e.g., IMEI/Warranty inputs for Electronics; Batch/Expiry inputs for Food).
2. **Inbound Stock Intake (`/b/[businessSlug]/inventory/inbound`):**
   * Header fields: Supplier selector (with quick "+ New Supplier" modal), Supplier Bill/Reference No., and Notes.
   * Line-item table: Search/scan product $\rightarrow$ enter `Qty` and `Purchase Unit Cost` $\rightarrow$ live subtotal preview $\rightarrow$ **Save Inbound Stock** button calling `POST /inbound-batch`.
3. **Stock Out / Adjustment Modal (`StockAdjustmentModal.tsx`):**
   * Accessible directly from any product row in `/catalog` or `/inventory`.
   * Allows logging `DAMAGED`, `OUTBOUND` (non-POS usage), `RETURN`, or `ADJUSTMENT` with mandatory reason notes.
4. **Stock Ledger Audit View (`/b/[businessSlug]/inventory/ledger`):**
   * Clean chronological table displaying `Timestamp`, `Product`, `Movement Badge` (green for Inbound/Return, red for Outbound/Damaged, amber for Adjustment), `Qty Delta`, `Balance After`, `Reference`, and `Recorded By`.

#### Deliverable:
Complete end-to-end frontend workflow for adding products/services, receiving supplier stock, logging damages/adjustments, and inspecting stock history.

---

## 4. Phase 2 Prisma Schema Reference

```prisma
enum ItemType {
  PRODUCT
  SERVICE
}

enum MovementType {
  INBOUND
  OUTBOUND
  ADJUSTMENT
  DAMAGED
  RETURN
}

model Category {
  id         String    @id @default(uuid())
  businessId String
  name       String
  business   Business  @relation(fields: [businessId], references: [id], onDelete: Cascade)
  products   Product[]
  createdAt  DateTime  @default(now())

  @@unique([businessId, name])
  @@index([businessId])
}

model Supplier {
  id         String          @id @default(uuid())
  businessId String
  name       String
  phone      String?
  email      String?
  taxId      String?
  business   Business        @relation(fields: [businessId], references: [id], onDelete: Cascade)
  movements  StockMovement[]
  createdAt  DateTime        @default(now())

  @@index([businessId])
}

model Product {
  id           String          @id @default(uuid())
  businessId   String
  categoryId   String?
  type         ItemType        @default(PRODUCT)
  name         String
  sku          String?
  barcode      String?
  unit         String          @default("pcs")
  buyPrice     Decimal         @default(0) @db.Decimal(12, 2)
  sellPrice    Decimal         @default(0) @db.Decimal(12, 2)
  taxRate      Decimal         @default(0) @db.Decimal(5, 2)
  currentStock Int             @default(0)
  minStock     Int             @default(5)
  metadata     Json?
  isActive     Boolean         @default(true)
  business     Business        @relation(fields: [businessId], references: [id], onDelete: Cascade)
  category     Category?       @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  movements    StockMovement[]
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt

  @@unique([businessId, sku])
  @@index([businessId, name])
  @@index([businessId, barcode])
}

model StockMovement {
  id           String       @id @default(uuid())
  businessId   String
  productId    String
  supplierId   String?
  type         MovementType
  quantity     Int
  balanceAfter Int
  unitCost     Decimal?     @db.Decimal(12, 2)
  referenceNo  String?
  notes        String?
  createdById  String
  business     Business     @relation(fields: [businessId], references: [id], onDelete: Cascade)
  product      Product      @relation(fields: [productId], references: [id])
  supplier     Supplier?    @relation(fields: [supplierId], references: [id], onDelete: SetNull)
  createdAt    DateTime     @default(now())

  @@index([businessId, productId, createdAt])
  @@index([businessId, type, createdAt])
}
```

---

## 5. Phase 2 Completion Checklist (Definition of Done)

- [ ] Shop owner can create both **Products** (with stock) and **Services** (without stock) under the active shop slug.
- [ ] Creating a product with `openingStock > 0` automatically creates an initial `INBOUND` record in `StockMovement`.
- [ ] Industry-specific metadata fields save and render properly per business type (`FOOD_BEVERAGE`, `ELECTRONICS`, `SERVICE_CENTER`, `RETAIL_GENERAL`).
- [ ] Bulk Inbound intake updates multiple product stock counts and weighted average `buyPrice` inside a single database transaction.
- [ ] Outbound/Damaged entries cannot drop stock below zero (unless explicitly enabled in shop settings).
- [ ] Stock Ledger audit log accurately shows every movement's `+ / -` change and `balanceAfter` snapshot.