import { ErrorCode, HttpStatus, MovementType } from '@vyaparflow/shared-types';
import { AppError } from '../../utils/errors';

/**
 * Compute signed quantity delta for a stock movement.
 */
export function computeSignedDelta(type: MovementType, quantity: number): number {
  const absQty = Math.abs(quantity);
  switch (type) {
    case MovementType.INBOUND:
    case MovementType.RETURN:
      return absQty;
    case MovementType.OUTBOUND:
    case MovementType.DAMAGED:
      return -absQty;
    case MovementType.ADJUSTMENT:
      return quantity;
  }
}

/**
 * Compute weighted-average buy price on inbound stock.
 * Guards against zero or negative existing stock so unitCost becomes the new baseline.
 */
export function computeWeightedAverageBuyPrice(
  currentStock: number,
  oldBuyPrice: number,
  inboundQty: number,
  unitCost: number
): number {
  if (inboundQty <= 0) {
    return Number(oldBuyPrice.toFixed(2));
  }
  if (currentStock <= 0) {
    return Number(unitCost.toFixed(2));
  }
  const totalQty = currentStock + inboundQty;
  const weighted = (currentStock * oldBuyPrice + inboundQty * unitCost) / totalQty;
  return Number(weighted.toFixed(2));
}

/**
 * Validate resulting stock balance against the tenant's negative-stock policy.
 */
export function assertStockFloor(
  currentStock: number,
  delta: number,
  allowNegativeStock: boolean
): number {
  const balanceAfter = currentStock + delta;
  if (balanceAfter < 0 && !allowNegativeStock) {
    throw new AppError(
      `Insufficient stock: available ${currentStock}, requested delta ${delta}`,
      HttpStatus.CONFLICT,
      ErrorCode.INVALID_INPUT
    );
  }
  return balanceAfter;
}
