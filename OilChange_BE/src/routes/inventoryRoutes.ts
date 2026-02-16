/**
 * Inventory routes – CRUD + stats + reorder.
 */
import { Router } from 'express';
import { InventoryController } from '../controllers/InventoryController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createInventoryRoutes(controller: InventoryController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/stats', asyncHandler(controller.getStats));
  router.get('/', asyncHandler(controller.list));
  router.post('/', validateRequired('name', 'category', 'unit', 'stock', 'minStock', 'price'), asyncHandler(controller.create));
  router.get('/:id', asyncHandler(controller.getById));
  router.put('/:id', asyncHandler(controller.update));
  router.delete('/:id', asyncHandler(controller.delete));
  router.post('/:id/reorder', asyncHandler(controller.reorder));

  return router;
}
