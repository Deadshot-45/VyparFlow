import { NextFunction, Request, Response } from 'express';
import {
  BatchInboundSchema,
  BatchStockMovementSchema,
  MovementListQuerySchema,
  SingleMovementSchema,
} from '@vyaparflow/shared-types';
import {
  listLowStock,
  listMovements,
  recordBatchMovements,
  recordInboundBatch,
  recordMovement,
} from './inventory.service';

export async function recordMovementController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = SingleMovementSchema.parse(req.body);
    const result = await recordMovement(req.tenantId!, req.user!.id, input);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function recordBatchMovementsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = BatchStockMovementSchema.parse(req.body);
    const result = await recordBatchMovements(req.tenantId!, req.user!.id, input);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function recordInboundBatchController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = BatchInboundSchema.parse(req.body);
    const result = await recordInboundBatch(req.tenantId!, req.user!.id, input);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function listMovementsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = MovementListQuerySchema.parse(req.query);
    const result = await listMovements(req.tenantId!, query);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function listLowStockController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listLowStock(req.tenantId!);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
