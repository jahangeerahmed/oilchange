/**
 * Auth routes – login, register, current user, logout.
 */
import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { asyncHandler } from '../middleware/asyncHandler';
import { authenticate } from '../middleware/auth';
import { validateRequired } from '../middleware/validate';

export function createAuthRoutes(controller: AuthController): Router {
  const router = Router();

  router.post('/register', validateRequired('fullName', 'username', 'password', 'role'), asyncHandler(controller.register));
  router.post('/login', validateRequired('username', 'password'), asyncHandler(controller.login));
  router.get('/me', authenticate, asyncHandler(controller.getCurrentUser));
  router.post('/logout', authenticate, asyncHandler(controller.logout));

  return router;
}
