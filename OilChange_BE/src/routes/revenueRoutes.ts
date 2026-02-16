/**
 * Revenue routes – financial analytics endpoints.
 */
import { Router } from 'express';
import { RevenueController } from '../controllers/RevenueController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';

export function createRevenueRoutes(controller: RevenueController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/stats', asyncHandler(controller.getStats));
  router.get('/monthly-trend', asyncHandler(controller.getMonthlyTrend));
  router.get('/by-service', asyncHandler(controller.getByService));
  router.get('/daily', asyncHandler(controller.getDailyRevenue));
  router.get('/payment-methods', asyncHandler(controller.getPaymentMethods));
  router.get('/top-services', asyncHandler(controller.getTopServices));

  return router;
}
