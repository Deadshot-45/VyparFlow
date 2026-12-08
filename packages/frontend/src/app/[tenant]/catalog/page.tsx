'use client';

import { FormEvent, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ItemType,
  type CategoryDto,
  type ProductDto,
} from '@vyaparflow/shared-types';
import { Plus, Search } from 'lucide-react';
import { TenantAppShell } from '@/components/TenantAppShell';
import { ItemFormModal } from '@/components/catalog/ItemFormModal';
import { StockAdjustmentModal } from '@/components/inventory/StockAdjustmentModal';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { useToast } from '@/lib/toast-context';
import { ApiClientError } from '@/lib/api-client';
import { tenantKeys } from '@/lib/query-keys';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL_CATEGORIES_VALUE = '__all__';

interface PaginatedCatalog {
  items: ProductDto[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

function CatalogContent() {
  const { user, isLoading: authLoading, apiClient, tenantSlug } = useAuth();
  const tenant = useTenant();
  const toast = useToast();
  const queryClient = useQueryClient();
  const tenantKey = tenant.id || tenantSlug;

  const [q, setQ] = useState('');
  const debouncedQ = useDebouncedValue(q, 200);
  const [typeFilter, setTypeFilter] = useState<'ALL' | ItemType>('ALL');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ProductDto | null>(null);
  const [adjustingItem, setAdjustingItem] = useState<ProductDto | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);

  const canWrite = user?.role === 'OWNER' || user?.role === 'ADMIN';

  const catalogFilters = {
    q: debouncedQ.trim() || undefined,
    type: typeFilter === 'ALL' ? undefined : typeFilter,
    categoryId: categoryFilter || undefined,
    lowStock: lowStockOnly || undefined,
  };

  const { data: catalogData, isLoading: loading } = useQuery({
    queryKey: tenantKeys.catalog(tenantKey, catalogFilters),
    enabled: !authLoading,
    staleTime: 45_000,
    gcTime: 15 * 60_000,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (catalogFilters.q) params.set('q', catalogFilters.q);
      if (catalogFilters.type) params.set('type', catalogFilters.type);
      if (catalogFilters.categoryId) params.set('categoryId', catalogFilters.categoryId);
      if (catalogFilters.lowStock) params.set('lowStock', 'true');
      return apiClient.get<PaginatedCatalog>(`/catalog?${params.toString()}`);
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: tenantKeys.categories(tenantKey),
    enabled: !authLoading,
    staleTime: 5 * 60_000,
    queryFn: () => apiClient.get<CategoryDto[]>('/categories'),
  });

  const items = catalogData?.items ?? [];

  const handleCreateCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      toast.error('Please enter a category name');
      return;
    }

    setCreatingCategory(true);
    try {
      const created = await apiClient.post<CategoryDto>('/categories', {
        name: trimmed,
      });
      await queryClient.invalidateQueries({
        queryKey: tenantKeys.categories(tenantKey),
      });
      setNewCategoryName('');
      toast.success(`Category "${created.name}" created`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to create category'
      );
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleDelete = async (item: ProductDto) => {
    try {
      await apiClient.delete(`/catalog/${item.id}`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tenantKeys.catalog(tenantKey) }),
        queryClient.invalidateQueries({ queryKey: tenantKeys.lowStock(tenantKey) }),
      ]);
      toast.success(`Archived "${item.name}"`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to archive item'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Catalog & Services
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage physical inventory items, non-stock services, and categories
          </p>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setShowItemModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
        )}
      </div>

      {/* Filters & Quick Category */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800/80 dark:bg-[#0D1512]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, SKU, barcode..."
              className="bg-transparent text-xs text-slate-900 focus:outline-none dark:text-white"
            />
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
            {(['ALL', ItemType.PRODUCT, ItemType.SERVICE] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  typeFilter === t
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t === 'ALL' ? 'All' : t === 'PRODUCT' ? 'Products' : 'Services'}
              </button>
            ))}
          </div>

          <Select
            value={categoryFilter || ALL_CATEGORIES_VALUE}
            onValueChange={(value) =>
              setCategoryFilter(value === ALL_CATEGORIES_VALUE ? '' : value)
            }
          >
            <SelectTrigger className="h-8 w-44 text-xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES_VALUE}>All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300"
            />
            Low stock only
          </label>
        </div>

        {canWrite && (
          <form onSubmit={handleCreateCategory} className="flex items-center gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category..."
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={creatingCategory}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {creatingCategory ? 'Adding...' : 'Add Category'}
            </button>
          </form>
        )}
      </div>

      {/* Catalog Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#0D1512]">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading catalog...</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No catalog items found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
              <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">SKU / Barcode</th>
                  <th className="px-4 py-3">Sell Price</th>
                  <th className="px-4 py-3">Stock</th>
                  {canWrite && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((item) => {
                  const isLow =
                    item.type === 'PRODUCT' && item.currentStock <= item.minStock;
                  return (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.category?.name ?? 'Uncategorized'}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {item.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400">
                        {item.sku || '—'} {item.barcode ? `/ ${item.barcode}` : ''}
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        {item.sellPrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        {item.type === 'SERVICE' ? (
                          <span className="text-slate-400">N/A</span>
                        ) : (
                          <span
                            className={`font-semibold tabular-nums ${
                              isLow
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {item.currentStock} {item.unit}
                          </span>
                        )}
                      </td>
                      {canWrite && (
                        <td className="space-x-3 px-4 py-3 text-right">
                          {item.type === 'PRODUCT' && (
                            <button
                              type="button"
                              onClick={() => setAdjustingItem(item)}
                              className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
                            >
                              Adjust
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setShowItemModal(true);
                            }}
                            className="font-medium text-slate-700 hover:underline dark:text-slate-300"
                          >
                            Edit
                          </button>
                          {user?.role === 'OWNER' && (
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="font-medium text-red-600 hover:underline"
                            >
                              Archive
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showItemModal && (
        <ItemFormModal
          categories={categories}
          initialItem={editingItem}
          onClose={() => setShowItemModal(false)}
          onSaved={() => {}}
        />
      )}

      {adjustingItem && (
        <StockAdjustmentModal
          product={adjustingItem}
          onClose={() => setAdjustingItem(null)}
          onRecorded={() => {}}
        />
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <TenantAppShell>
      <CatalogContent />
    </TenantAppShell>
  );
}
