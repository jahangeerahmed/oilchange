/**
 * Analytics routes – KPIs, trends, peak hours, and segmentation.
 */
import { Router } from 'express';
import { AnalyticsController } from '../controllers/AnalyticsController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';

export function createAnalyticsRoutes(controller: AnalyticsController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/kpis', asyncHandler(controller.getKpis));
  router.get('/monthly-trends', asyncHandler(controller.getMonthlyTrends));
  router.get('/peak-hours', asyncHandler(controller.getPeakHours));
  router.get('/service-popularity', asyncHandler(controller.getServicePopularity));
  router.get('/customer-segments', asyncHandler(controller.getCustomerSegments));

  return router;
}
