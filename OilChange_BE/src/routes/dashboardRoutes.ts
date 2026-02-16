/**
 * Dashboard routes.
 */
import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';

export function createDashboardRoutes(controller: DashboardController): Router {
  const router = Router();

  router.get('/', authenticate, asyncHandler(controller.getDashboard));

  return router;
}
