/**
 * Appointment routes – CRUD + stats.
 */
import { Router } from 'express';
import { AppointmentController } from '../controllers/AppointmentController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createAppointmentRoutes(controller: AppointmentController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/stats', asyncHandler(controller.getStats));
  router.get('/', asyncHandler(controller.list));
  router.post('/', validateRequired('customer', 'vehicle', 'serviceType', 'date', 'time'), asyncHandler(controller.create));
  router.get('/:id', asyncHandler(controller.getById));
  router.put('/:id', asyncHandler(controller.update));
  router.delete('/:id', asyncHandler(controller.delete));

  return router;
}
