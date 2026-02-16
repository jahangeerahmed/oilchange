/**
 * Wraps async route handlers so thrown errors are automatically
 * passed to Express error-handling middleware.
 * Eliminates repetitive try/catch in every controller method.
 */
import { Request, Response, NextFunction, RequestHandler } from 'express';

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
