/**
 * Settings routes – business info, appearance, notifications, users, support.
 */
import { Router } from 'express';
import { SettingsController } from '../controllers/SettingsController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createSettingsRoutes(controller: SettingsController): Router {
  const router = Router();

  router.use(authenticate);

  // Business info
  router.get('/business', asyncHandler(controller.getBusinessInfo));
  router.put('/business', asyncHandler(controller.updateBusinessInfo));

  // Appearance
  router.get('/appearance', asyncHandler(controller.getAppearance));
  router.put('/appearance', asyncHandler(controller.updateAppearance));

  // Notifications
  router.get('/notifications', asyncHandler(controller.getNotifications));
  router.put('/notifications', asyncHandler(controller.updateNotifications));

  // System users
  router.get('/users', asyncHandler(controller.listUsers));
  router.put('/users/:id', asyncHandler(controller.updateUser));

  return router;
}

/** Support ticket route (separate base path) */
export function createSupportRoutes(controller: SettingsController): Router {
  const router = Router();

  router.use(authenticate);

  router.post('/ticket', validateRequired('subject', 'message'), asyncHandler(controller.createSupportTicket));

  return router;
}
