'use client';

import { FormEvent, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  CreateItemSchema,
  ItemType,
  UpdateItemSchema,
  type CategoryDto,
  type ProductDto,
} from '@vyaparflow/shared-types';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { useToast } from '@/lib/toast-context';
import { ApiClientError } from '@/lib/api-client';
import { tenantKeys } from '@/lib/query-keys';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DynamicMetadataFields } from './DynamicMetadataFields';

const UNCATEGORIZED_VALUE = '__none__';

interface ItemFormModalProps {
  categories: CategoryDto[];
  initialItem?: ProductDto | null;
  onClose: () => void;
  onSaved: (item: ProductDto, isEdit: boolean) => void;
}

export function ItemFormModal({
  categories,
  initialItem,
  onClose,
  onSaved,
}: ItemFormModalProps) {
  const { apiClient, tenantSlug } = useAuth();
  const tenant = useTenant();
  const toast = useToast();
  const queryClient = useQueryClient();
  const tenantKey = tenant.id || tenantSlug;
  const isEdit = Boolean(initialItem);

  const [type, setType] = useState<ItemType>(
    initialItem?.type ?? ItemType.PRODUCT
  );
  const [name, setName] = useState(initialItem?.name ?? '');
  const [categoryId, setCategoryId] = useState(initialItem?.categoryId ?? '');
  const [sku, setSku] = useState(initialItem?.sku ?? '');
  const [barcode, setBarcode] = useState(initialItem?.barcode ?? '');
  const [unit, setUnit] = useState(initialItem?.unit ?? 'pcs');
  const [buyPrice, setBuyPrice] = useState(String(initialItem?.buyPrice ?? 0));
  const [sellPrice, setSellPrice] = useState(String(initialItem?.sellPrice ?? 0));
  const [taxRate, setTaxRate] = useState(String(initialItem?.taxRate ?? 0));
  const [minStock, setMinStock] = useState(String(initialItem?.minStock ?? 5));
  const [openingStock, setOpeningStock] = useState('0');
  const [metadata, setMetadata] = useState<Record<string, string>>(() => {
    const raw = initialItem?.metadata ?? {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v !== undefined && v !== null) out[k] = String(v);
    }
    return out;
  });
  const [submitting, setSubmitting] = useState(false);

  const isService = type === ItemType.SERVICE;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isEdit && initialItem) {
        const parsed = UpdateItemSchema.safeParse({
          name,
          categoryId: categoryId || null,
          sku: sku || null,
          barcode: barcode || null,
          unit: isService ? 'service' : unit,
          buyPrice: isService ? 0 : buyPrice,
          sellPrice,
          taxRate,
          minStock: isService ? 0 : minStock,
          metadata,
        });
        if (!parsed.success) {
          toast.error(parsed.error.errors[0]?.message || 'Invalid item details');
          return;
        }
        const updated = await apiClient.patch<ProductDto>(
          `/catalog/${initialItem.id}`,
          parsed.data
        );
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: tenantKeys.catalog(tenantKey) }),
          queryClient.invalidateQueries({ queryKey: tenantKeys.lowStock(tenantKey) }),
        ]);
        toast.success(`Updated ${updated.name}`);
        onSaved(updated, true);
      } else {
        const parsed = CreateItemSchema.safeParse({
          type,
          name,
          categoryId: categoryId || null,
          sku: sku || null,
          barcode: barcode || null,
          unit: isService ? 'service' : unit,
          buyPrice: isService ? 0 : buyPrice,
          sellPrice,
          taxRate,
          minStock: isService ? 0 : minStock,
          openingStock: isService ? 0 : openingStock,
          metadata,
        });
        if (!parsed.success) {
          toast.error(parsed.error.errors[0]?.message || 'Invalid item details');
          return;
        }
        const created = await apiClient.post<ProductDto>('/catalog', parsed.data);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: tenantKeys.catalog(tenantKey) }),
          queryClient.invalidateQueries({ queryKey: tenantKeys.lowStock(tenantKey) }),
          queryClient.invalidateQueries({ queryKey: tenantKeys.ledger(tenantKey) }),
        ]);
        toast.success(`Created ${created.name}`);
        onSaved(created, false);
      }
      onClose();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to save item'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Edit Catalog Item' : 'Add Catalog Item'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update item details, pricing, tax slab, or industry metadata.'
              : 'Create a physical product or non-stock service in your catalog.'}
          </DialogDescription>
        </DialogHeader>

        {!isEdit && (
          <div className="inline-flex w-fit rounded-lg border border-slate-200 p-1 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setType(ItemType.PRODUCT)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                !isService
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Physical Product
            </button>
            <button
              type="button"
              onClick={() => setType(ItemType.SERVICE)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                isService
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Service
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Category
              </label>
              <div className="mt-1">
                <Select
                  value={categoryId || UNCATEGORIZED_VALUE}
                  onValueChange={(value) =>
                    setCategoryId(value === UNCATEGORIZED_VALUE ? '' : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Uncategorized" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UNCATEGORIZED_VALUE}>
                      Uncategorized
                    </SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                SKU (optional)
              </label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Auto-generated if left blank"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Barcode
              </label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Sell Price
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            {!isService && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Buy Price
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {!isService && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Unit
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Min Stock Alert
                </label>
                <input
                  type="number"
                  min="0"
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              {!isEdit && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Opening Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={openingStock}
                    onChange={(e) => setOpeningStock(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              Industry Metadata ({tenant.businessType ?? 'RETAIL_GENERAL'})
            </p>
            <DynamicMetadataFields
              businessType={tenant.businessType ?? 'RETAIL_GENERAL'}
              metadata={metadata}
              onChange={setMetadata}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Item'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
