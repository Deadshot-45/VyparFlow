'use client';

import { FormEvent, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  MovementType,
  SingleMovementSchema,
  type ProductDto,
  type StockMovementDto,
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

interface StockAdjustmentModalProps {
  product: ProductDto;
  onClose: () => void;
  onRecorded: (movement: StockMovementDto) => void;
}

const MANUAL_TYPES: MovementType[] = [
  MovementType.ADJUSTMENT,
  MovementType.DAMAGED,
  MovementType.OUTBOUND,
  MovementType.RETURN,
];

export function StockAdjustmentModal({
  product,
  onClose,
  onRecorded,
}: StockAdjustmentModalProps) {
  const { apiClient, tenantSlug } = useAuth();
  const tenant = useTenant();
  const toast = useToast();
  const queryClient = useQueryClient();
  const tenantKey = tenant.id || tenantSlug;

  const [type, setType] = useState<MovementType>(MovementType.ADJUSTMENT);
  const [quantity, setQuantity] = useState('1');
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = SingleMovementSchema.safeParse({
      productId: product.id,
      type,
      quantity,
      referenceNo: referenceNo || null,
      notes,
    });

    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message || 'Check movement details');
      return;
    }

    setSubmitting(true);
    try {
      const movement = await apiClient.post<StockMovementDto>(
        '/inventory/movements',
        parsed.data
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tenantKeys.catalog(tenantKey) }),
        queryClient.invalidateQueries({ queryKey: tenantKeys.ledger(tenantKey) }),
        queryClient.invalidateQueries({ queryKey: tenantKeys.lowStock(tenantKey) }),
      ]);
      toast.success(
        `Recorded ${movement.type} (${movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity})`
      );
      onRecorded(movement);
      onClose();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Failed to record movement'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Stock · {product.name}</DialogTitle>
          <DialogDescription>
            Current balance: {product.currentStock} {product.unit}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Movement Type
            </label>
            <div className="mt-1">
              <Select
                value={type}
                onValueChange={(value) => setType(value as MovementType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MANUAL_TYPES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Quantity {type === 'ADJUSTMENT' ? '(use negative to subtract)' : ''}
            </label>
            <input
              type="number"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Reference No. (optional)
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Reason Notes
            </label>
            <textarea
              required
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain stocktake correction, damage, or return"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
              {submitting ? 'Recording...' : 'Record Movement'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
