/**
 * Global error handling middleware.
 * Catches all errors thrown in route handlers and formats a consistent JSON response.
 */
import { Request, Response, NextFunction } from 'express';
import { AppError } from './AppError';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  // Known application error with explicit status code
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Mongoose duplicate key error
  if (err.name === 'MongoServerError' && (err as unknown as Record<string, unknown>).code === 11000) {
    res.status(409).json({
      success: false,
      message: 'A record with that value already exists.',
    });
    return;
  }

  // Unexpected server error – log full stack in development
  console.error('[ERROR]', err);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
  });
}
