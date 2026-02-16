/**
 * Invoice routes – CRUD + stats.
 */
import { Router } from 'express';
import { InvoiceController } from '../controllers/InvoiceController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createInvoiceRoutes(controller: InvoiceController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/stats', asyncHandler(controller.getStats));
  router.get('/', asyncHandler(controller.list));
  router.post('/', validateRequired('customer', 'vehicle', 'service'), asyncHandler(controller.create));
  router.get('/:id', asyncHandler(controller.getById));
  router.put('/:id', asyncHandler(controller.update));
  router.delete('/:id', asyncHandler(controller.delete));

  return router;
}
