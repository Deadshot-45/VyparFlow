'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowDownToLine, History } from 'lucide-react';
import { TenantAppShell } from '@/components/TenantAppShell';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { ApiClientError } from '@/lib/api-client';

interface LowStockItem {
  id: string;
  name: string;
  sku: string | null;
  unit: string;
  currentStock: number;
  minStock: number;
  sellPrice: number;
}

function InventoryOverviewContent() {
  const { apiClient, tenantSlug } = useAuth();
  const toast = useToast();
  const [lowStock, setLowStock] = useState<LowStockItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get<LowStockItem[]>('/inventory/low-stock')
      .then((data) => {
        if (active) setLowStock(data ?? []);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof ApiClientError
              ? err.message
              : 'Failed to load low-stock alerts'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiClient, toast]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Inventory & Stock Alerts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor low-stock products, receive supplier stock, and audit ledger movements
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${tenantSlug}/inventory/inbound`}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            Receive Stock (Inbound)
          </Link>
          <Link
            href={`/${tenantSlug}/inventory/ledger`}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0D1512] dark:text-slate-200"
          >
            <History className="h-3.5 w-3.5" />
            View Ledger
          </Link>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#0D1512]">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Low-Stock Products ({loading ? '—' : lowStock.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Checking stock levels...</div>
        ) : lowStock.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">
            All active products are above their minimum stock threshold.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
              <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">Current Stock</th>
                  <th className="px-5 py-3">Min Threshold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {lowStock.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-500">
                      {item.sku || '—'}
                    </td>
                    <td className="px-5 py-3 font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                      {item.currentStock} {item.unit}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-slate-600 dark:text-slate-400">
                      {item.minStock} {item.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function InventoryPage() {
  return (
    <TenantAppShell>
      <InventoryOverviewContent />
    </TenantAppShell>
  );
}
