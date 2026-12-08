'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MovementType, type StockMovementDto } from '@vyaparflow/shared-types';
import { TenantAppShell } from '@/components/TenantAppShell';
import { useAuth } from '@/lib/auth-context';
import { useTenant } from '@/lib/tenant-context';
import { tenantKeys } from '@/lib/query-keys';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ALL_TYPES_VALUE = '__all__';

function badgeClass(type: MovementType): string {
  switch (type) {
    case MovementType.INBOUND:
    case MovementType.RETURN:
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
    case MovementType.OUTBOUND:
    case MovementType.DAMAGED:
      return 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300';
    case MovementType.ADJUSTMENT:
      return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
  }
}

function LedgerContent() {
  const { apiClient, tenantSlug, isLoading: authLoading } = useAuth();
  const tenant = useTenant();
  const tenantKey = tenant.id || tenantSlug;
  const [typeFilter, setTypeFilter] = useState<string>('');

  const { data, isLoading: loading } = useQuery({
    queryKey: tenantKeys.ledger(tenantKey, { type: typeFilter || undefined }),
    enabled: !authLoading,
    staleTime: 15_000,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (typeFilter) params.set('type', typeFilter);
      return apiClient.get<{ items: StockMovementDto[] }>(
        `/inventory/movements?${params.toString()}`
      );
    },
  });

  const movements = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Immutable Stock Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chronological audit history of all inbound, outbound, damaged, and adjustment movements
          </p>
        </div>

        <Select
          value={typeFilter || ALL_TYPES_VALUE}
          onValueChange={(value) =>
            setTypeFilter(value === ALL_TYPES_VALUE ? '' : value)
          }
        >
          <SelectTrigger className="h-9 w-48 text-xs">
            <SelectValue placeholder="All Movement Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_TYPES_VALUE}>All Movement Types</SelectItem>
            {Object.values(MovementType).map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800/80 dark:bg-[#0D1512]">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading ledger...</div>
        ) : movements.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">No stock movements recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
              <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Movement</th>
                  <th className="px-4 py-3">Delta</th>
                  <th className="px-4 py-3">Balance After</th>
                  <th className="px-4 py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {m.product?.name ?? m.productId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 font-semibold ${badgeClass(m.type)}`}
                      >
                        {m.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      {m.balanceAfter}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {m.referenceNo || m.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LedgerPage() {
  return (
    <TenantAppShell>
      <LedgerContent />
    </TenantAppShell>
  );
}
