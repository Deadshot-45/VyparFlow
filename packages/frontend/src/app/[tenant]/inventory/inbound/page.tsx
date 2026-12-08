'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BatchInboundSchema,
  type CategoryDto,
  type ProductDto,
  type SupplierDto,
} from '@vyaparflow/shared-types';
import { Plus, Trash2 } from 'lucide-react';
import { TenantAppShell } from '@/components/TenantAppShell';
import { ItemFormModal } from '@/components/catalog/ItemFormModal';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { useToast } from '@/lib/toast-context';
import { ApiClientError } from '@/lib/api-client';
import { tenantKeys } from '@/lib/query-keys';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DIRECT_SUPPLIER_VALUE = '__direct__';
const PICK_PRODUCT_VALUE = '__pick__';

interface InboundRow {
  productId: string;
  quantity: string;
  unitCost: string;
}

function InboundContent() {
  const router = useRouter();
  const { apiClient, tenantSlug, isLoading: authLoading } = useAuth();
  const tenant = useTenant();
  const toast = useToast();
  const queryClient = useQueryClient();
  const tenantKey = tenant.id || tenantSlug;

  const [supplierId, setSupplierId] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState<InboundRow[]>([
    { productId: '', quantity: '1', unitCost: '0' },
  ]);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [newProductRowIdx, setNewProductRowIdx] = useState<number | null>(null);

  const { data: catalogData } = useQuery({
    queryKey: tenantKeys.catalog(tenantKey, { type: 'PRODUCT' }),
    enabled: !authLoading,
    staleTime: 45_000,
    queryFn: () => apiClient.get<{ items: ProductDto[] }>('/catalog?type=PRODUCT&limit=100'),
  });

  const { data: categories = [] } = useQuery({
    queryKey: tenantKeys.categories(tenantKey),
    enabled: !authLoading,
    staleTime: 5 * 60_000,
    queryFn: () => apiClient.get<CategoryDto[]>('/categories'),
  });

  const { data: suppliers = [] } = useQuery({
    queryKey: tenantKeys.suppliers(tenantKey),
    enabled: !authLoading,
    staleTime: 5 * 60_000,
    queryFn: () => apiClient.get<SupplierDto[]>('/suppliers'),
  });

  const products = catalogData?.items ?? [];

  const handleCreateSupplier = async () => {
    if (!newSupplierName.trim()) return;
    try {
      const created = await apiClient.post<SupplierDto>('/suppliers', {
        name: newSupplierName.trim(),
      });
      await queryClient.invalidateQueries({
        queryKey: tenantKeys.suppliers(tenantKey),
      });
      setSupplierId(created.id);
      setNewSupplierName('');
      toast.success(`Supplier "${created.name}" added`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to add supplier'
      );
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = BatchInboundSchema.safeParse({
      supplierId: supplierId || null,
      referenceNo: referenceNo || null,
      notes: notes || null,
      items: rows,
    });

    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message || 'Check inbound line items');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/inventory/inbound-batch', parsed.data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tenantKeys.catalog(tenantKey) }),
        queryClient.invalidateQueries({ queryKey: tenantKeys.ledger(tenantKey) }),
        queryClient.invalidateQueries({ queryKey: tenantKeys.lowStock(tenantKey) }),
      ]);
      toast.success('Inbound stock batch recorded');
      router.push(`/${tenantSlug}/inventory/ledger`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to save inbound batch'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const totalCost = rows.reduce(
    (sum, r) => sum + (Number(r.quantity) || 0) * (Number(r.unitCost) || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Receive Supplier Stock (Inbound)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Atomically update stock counts and weighted-average buy prices
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800/80 dark:bg-[#0D1512]"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Supplier
            </label>
            <div className="mt-1">
              <Select
                value={supplierId || DIRECT_SUPPLIER_VALUE}
                onValueChange={(value) =>
                  setSupplierId(value === DIRECT_SUPPLIER_VALUE ? '' : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Direct / Walk-in" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={DIRECT_SUPPLIER_VALUE}>
                    Direct / Walk-in
                  </SelectItem>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={newSupplierName}
                onChange={(e) => setNewSupplierName(e.target.value)}
                placeholder="Quick add supplier..."
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleCreateSupplier}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                + Add
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Invoice / Reference No.
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="INV-2026-001"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Batch delivery notes"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          {rows.map((row, idx) => (
            <div key={idx} className="grid items-end gap-3 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <div className="flex items-center justify-between">
                  <label className="block text-xs text-slate-500">Product</label>
                  <button
                    type="button"
                    onClick={() => setNewProductRowIdx(idx)}
                    className="text-[11px] font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    + Not in catalog? Add product
                  </button>
                </div>
                <div className="mt-1">
                  <Select
                    value={row.productId || PICK_PRODUCT_VALUE}
                    onValueChange={(value) => {
                      const next = [...rows];
                      next[idx] = {
                        ...next[idx],
                        productId: value === PICK_PRODUCT_VALUE ? '' : value,
                      };
                      setRows(next);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select product..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PICK_PRODUCT_VALUE}>
                        Select product...
                      </SelectItem>
                      {products.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} (Stock: {p.currentStock})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500">Qty</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={row.quantity}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...next[idx], quantity: e.target.value };
                    setRows(next);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs text-slate-500">Unit Cost</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={row.unitCost}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx] = { ...next[idx], unitCost: e.target.value };
                    setRows(next);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-1">
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRows(rows.filter((_, i) => i !== idx))}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                    aria-label="Remove line"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setRows([...rows, { productId: '', quantity: '1', unitCost: '0' }])
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Line Item
            </button>
            <button
              type="button"
              onClick={() => {
                const emptyIdx = rows.findIndex((r) => !r.productId);
                setNewProductRowIdx(emptyIdx >= 0 ? emptyIdx : 0);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New Product to Catalog
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
          <p className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
            Total Batch Value: {totalCost.toFixed(2)}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save Inbound Stock'}
          </button>
        </div>
      </form>

      {newProductRowIdx !== null && (
        <ItemFormModal
          categories={categories}
          onClose={() => setNewProductRowIdx(null)}
          onSaved={(created) => {
            if (created.type !== 'PRODUCT') {
              toast.info('Services do not track inbound stock');
              return;
            }
            const next = [...rows];
            next[newProductRowIdx] = {
              ...next[newProductRowIdx],
              productId: created.id,
              unitCost: String(created.buyPrice),
            };
            setRows(next);
          }}
        />
      )}
    </div>
  );
}

export default function InboundPage() {
  return (
    <TenantAppShell>
      <InboundContent />
    </TenantAppShell>
  );
}
