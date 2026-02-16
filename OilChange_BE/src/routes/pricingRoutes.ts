/**
 * Pricing routes – service packages, add-ons, and discounts.
 */
import { Router } from 'express';
import { PricingController } from '../controllers/PricingController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createPricingRoutes(controller: PricingController): Router {
  const router = Router();

  router.use(authenticate);

  // Service packages
  router.get('/services', asyncHandler(controller.listServices));
  router.post('/services', validateRequired('name', 'category', 'price', 'duration'), asyncHandler(controller.createService));
  router.put('/services/:id', asyncHandler(controller.updateService));
  router.delete('/services/:id', asyncHandler(controller.deleteService));

  // Add-ons
  router.get('/addons', asyncHandler(controller.listAddons));
  router.post('/addons', validateRequired('name', 'price'), asyncHandler(controller.createAddon));
  router.put('/addons/:id', asyncHandler(controller.updateAddon));

  // Discounts
  router.get('/discounts', asyncHandler(controller.listDiscounts));
  router.post('/discounts', validateRequired('name', 'code', 'discount', 'type'), asyncHandler(controller.createDiscount));
  router.put('/discounts/:id', asyncHandler(controller.updateDiscount));
  router.delete('/discounts/:id', asyncHandler(controller.deleteDiscount));

  return router;
}
