import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validateBody, validateQuery } from '../../middleware/validation';
import {
  BatchInboundSchema,
  BatchStockMovementSchema,
  MovementListQuerySchema,
  SingleMovementSchema,
} from '@vyaparflow/shared-types';
import {
  listLowStockController,
  listMovementsController,
  recordBatchMovementsController,
  recordInboundBatchController,
  recordMovementController,
} from './inventory.controller';

const router: Router = Router();

router.use(authenticate);

router.post(
  '/movements',
  authorize('OWNER', 'ADMIN'),
  validateBody(SingleMovementSchema),
  recordMovementController
);

router.post(
  '/movements/batch',
  authorize('OWNER', 'ADMIN'),
  validateBody(BatchStockMovementSchema),
  recordBatchMovementsController
);

router.post(
  '/inbound-batch',
  authorize('OWNER', 'ADMIN'),
  validateBody(BatchInboundSchema),
  recordInboundBatchController
);

router.get(
  '/movements',
  validateQuery(MovementListQuerySchema),
  listMovementsController
);

router.get('/low-stock', listLowStockController);

export default router;
