/**
 * Report routes – types, generation, and scheduling.
 */
import { Router } from 'express';
import { ReportController } from '../controllers/ReportController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createReportRoutes(controller: ReportController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/types', asyncHandler(controller.getTypes));
  router.post('/generate', validateRequired('reportTypeId', 'startDate', 'endDate', 'format'), asyncHandler(controller.generate));
  router.get('/recent', asyncHandler(controller.getRecent));
  router.get('/scheduled', asyncHandler(controller.getScheduled));
  router.post('/scheduled', validateRequired('report', 'frequency', 'time', 'recipients'), asyncHandler(controller.createScheduled));
  router.put('/scheduled/:id', asyncHandler(controller.updateScheduled));

  return router;
}
